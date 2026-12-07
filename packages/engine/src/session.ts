/**
 * Canonical typing session + measurement reducer (TS-ENGINE-001).
 *
 * Pure and deterministic: no DOM, no React, no network, no wall-clock.
 * The browser adapter (browser.ts) translates textarea mutations into
 * committed transactions via buffer reconciliation; this reducer scores them.
 *
 * Timing (TS-ENGINE-001 §8.3, v1 policy):
 * - a session becomes active on the first committed insertion;
 * - active time accrues between committed buffer-changing transactions;
 * - gaps up to 5,000 ms count in full, excess is idle-excluded;
 * - no trailing time after the last committed transaction is added;
 * - explicit pause (or focus/visibility loss) stops active time immediately;
 *   resume restarts timing at the next committed transaction.
 *
 * Speeds (TS-ENGINE-001 §5):
 * - raw_wpm = insertedKeyboardGraphemes / 5 / activeMinutes
 * - net_wpm = correctFinalTargetGraphemes / 5 / activeMinutes
 * Undefined values are `null`, never 0-as-stand-in and never Infinity.
 */
import { alignSequences } from './alignment.js';
import {
  bundledSegmenter,
  COMPARISON_NORMALISATION,
  diffGraphemes,
  prepareForComparison,
  type GraphemeSegmenter,
} from './graphemes.js';
import {
  ACTIVE_GAP_CAP_MS,
  MEASUREMENT_POLICY_VERSION,
  WORD_UNIT_GRAPHEMES,
  type ApplyOutcome,
  type CommittedTransaction,
  type ErrorSummary,
  type LiveSnapshot,
  type MeasurementResult,
  type PauseReason,
  type SessionState,
  type TimingSummary,
  type TypingSessionSnapshot,
  type TypingTaskConfig,
} from './types.js';

/** Speeds from counts + active duration. Exported for golden-vector tests. */
export function computeSpeedMetrics(input: {
  insertedGraphemes: number;
  correctFinalGraphemes: number;
  activeDurationMs: number;
}): {
  rawWpm: number | null;
  netWpm: number | null;
  rawCpm: number | null;
  netCpm: number | null;
} {
  const activeMinutes = input.activeDurationMs / 60_000;
  if (!(activeMinutes > 0)) {
    return { rawWpm: null, netWpm: null, rawCpm: null, netCpm: null };
  }
  return {
    rawWpm: input.insertedGraphemes / (WORD_UNIT_GRAPHEMES * activeMinutes),
    netWpm: input.correctFinalGraphemes / (WORD_UNIT_GRAPHEMES * activeMinutes),
    rawCpm: input.insertedGraphemes / activeMinutes,
    netCpm: input.correctFinalGraphemes / activeMinutes,
  };
}

export function percent(numerator: number, denominator: number): number | null {
  if (denominator <= 0) return null;
  return (numerator / denominator) * 100;
}

function median(values: number[]): number | null {
  if (values.length === 0) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 1
    ? sorted[mid]!
    : (sorted[mid - 1]! + sorted[mid]!) / 2;
}

export interface BufferDiffInput {
  beforeText: string;
  afterText: string;
  timeMs: number;
  kind?: CommittedTransaction['kind'];
  /** Pasted grapheme count attributable to this diff (paste event/clipboard). */
  pasteGraphemeCount?: number;
  metadataDegraded?: boolean;
}

export class TypingSession {
  readonly config: Required<
    Pick<
      TypingTaskConfig,
      | 'comparisonMode'
      | 'pastePolicy'
      | 'editingMode'
      | 'measurementPolicyVersion'
      | 'minRhythmSamples'
    >
  > &
    TypingTaskConfig;
  private readonly segmenter: GraphemeSegmenter;
  private readonly targetGraphemes: string[];
  private buffer: string[] = [];

  private state: SessionState = 'created';

  // Counts
  private insertedKeyboard = 0;
  private pasteInserted = 0;
  private pasteAttempts = 0;
  private editedOutGraphemes = 0;
  private replacementCount = 0;

  // First-attempt evidence (targetIndex -> first committed grapheme there)
  private firstAttemptByIndex = new Map<number, string>();
  private firstAttemptAvailableFlag: boolean;

  // Timing (createdAtMs is re-based by restoreState onto a new page clock)
  private createdAtMs: number;
  private readyAtMs: number | null = null;
  private activeMs = 0;
  private idleExcludedMs = 0;
  private pausedMs = 0;
  private pauseCount = 0;
  private pauseStartedAtMs: number | null = null;
  private lastAnchorMs: number | null = null;
  private lastInsertionMs: number | null = null;
  private rhythmIntervals: number[] = [];
  private activatedAtMs: number | null = null;

  private flags = new Set<string>();
  private result: MeasurementResult | null = null;

  constructor(config: TypingTaskConfig, segmenter: GraphemeSegmenter = bundledSegmenter) {
    if (config.comparisonMode === 'locale-aware') {
      // Throws with a clear message; locale-aware needs per-language validation.
      prepareForComparison(config.targetText, 'locale-aware');
    }
    const activeGapCapMs = config.activeGapCapMs ?? ACTIVE_GAP_CAP_MS;
    if (!Number.isFinite(activeGapCapMs) || activeGapCapMs < 0) {
      throw new RangeError(`activeGapCapMs must be a finite number >= 0, got ${activeGapCapMs}`);
    }
    this.segmenter = segmenter;
    this.config = {
      ...config,
      comparisonMode: config.comparisonMode ?? 'prose',
      pastePolicy: config.pastePolicy ?? 'paste_excluded',
      editingMode: config.editingMode ?? 'sequential',
      measurementPolicyVersion:
        config.measurementPolicyVersion ?? MEASUREMENT_POLICY_VERSION,
      minRhythmSamples: config.minRhythmSamples ?? 10,
      activeGapCapMs,
      createdAtMs: config.createdAtMs ?? 0,
    };
    this.createdAtMs = this.config.createdAtMs ?? 0;
    this.targetGraphemes = segmenter.segment(
      prepareForComparison(config.targetText, this.config.comparisonMode),
    );
    this.firstAttemptAvailableFlag = this.config.editingMode === 'sequential';
    if (!this.firstAttemptAvailableFlag) {
      this.flags.add('first_attempt_unavailable_free_edit');
    }
    this.state = 'created';
  }

  /**
   * Transition created → ready (instructions/configuration complete).
   * Wall duration is measured from here when a time is supplied (the
   * learner pressing Start), so reading the passage beforehand is not
   * charged as session wall time. Active time is unaffected either way.
   */
  markReady(timeMs?: number): void {
    if (this.state === 'created') {
      this.state = 'ready';
      if (timeMs !== undefined) this.readyAtMs = timeMs;
    }
  }

  getState(): SessionState {
    return this.state;
  }

  getBufferGraphemes(): string[] {
    return [...this.buffer];
  }

  getBufferText(): string {
    return this.buffer.join('');
  }

  getTargetGraphemes(): string[] {
    return [...this.targetGraphemes];
  }

  getFlags(): string[] {
    return [...this.flags].sort();
  }

  /**
   * Apply one committed transaction. Indices are grapheme-based and are
   * validated against the current buffer; invalid input is rejected without
   * mutating state (outcome reason `invalid_range`).
   */
  applyTransaction(txn: CommittedTransaction): ApplyOutcome {
    if (this.state === 'completed' || this.state === 'abandoned') {
      return { applied: false, reason: 'completed' };
    }
    if (this.state === 'paused' || this.state === 'interrupted') {
      return { applied: false, reason: 'paused' };
    }
    // Comparison-normalise inserted graphemes (NFC per grapheme) so direct
    // transaction callers and the buffer-diff path behave identically.
    const normalizedInserted = txn.insertedGraphemes.map((g) => g.normalize('NFC'));
    const inserted = normalizedInserted.length;
    const deleted = txn.deletedGraphemeCount;
    if (deleted === 0 && inserted === 0) {
      return { applied: false, reason: 'no_change' };
    }
    const start = txn.startGraphemeIndex;
    if (
      start < 0 ||
      start > this.buffer.length ||
      deleted < 0 ||
      start + deleted > this.buffer.length
    ) {
      this.flags.add('transaction_out_of_range');
      return { applied: false, reason: 'invalid_range' };
    }
    if (txn.timeMs < this.createdAtMs) {
      this.flags.add('transaction_before_creation');
      return { applied: false, reason: 'invalid_range' };
    }

    const pasteCount = Math.min(
      Math.max(txn.pasteGraphemeCount ?? 0, 0),
      inserted,
    );
    const isPaste = pasteCount > 0 || txn.kind === 'paste_insert';

    // Sequential-mode guard: suffix edits only (append / backspace-from-end /
    // replace-selection-at-end). A mid-buffer edit makes reliable
    // first-attempt attribution impossible (TS-ENGINE-001 §6.1).
    const isSuffixEdit = start + deleted === this.buffer.length;
    if (this.config.editingMode === 'sequential' && !isSuffixEdit) {
      if (this.firstAttemptAvailableFlag) {
        this.firstAttemptAvailableFlag = false;
        this.flags.add('first_attempt_unavailable_nonsequential_edit');
      }
    }

    // --- timing -----------------------------------------------------------
    const changesBuffer = inserted > 0 || deleted > 0;
    if (changesBuffer) {
      if (this.activatedAtMs === null && inserted > 0) {
        this.activatedAtMs = txn.timeMs;
        this.state = 'active';
        // First committed input starts the clock; no interval is added.
        this.lastAnchorMs = txn.timeMs;
      } else if (this.lastAnchorMs !== null) {
        const gap = Math.max(0, txn.timeMs - this.lastAnchorMs);
        const counted = Math.min(gap, this.config.activeGapCapMs!);
        this.activeMs += counted;
        this.idleExcludedMs += gap - counted;
        this.lastAnchorMs = txn.timeMs;
      } else {
        // First committed transaction after a resume starts timing there.
        this.lastAnchorMs = txn.timeMs;
      }

      // Rhythm: intervals between committed keyboard insertions only.
      const keyboardInserted = isPaste && pasteCount === inserted ? 0 : inserted - pasteCount;
      if (keyboardInserted > 0) {
        if (this.lastInsertionMs !== null) {
          const gap = txn.timeMs - this.lastInsertionMs;
          if (gap > 0 && gap <= this.config.activeGapCapMs!) {
            this.rhythmIntervals.push(gap);
          }
        }
        this.lastInsertionMs = txn.timeMs;
      }
    }

    // --- first-attempt evidence ------------------------------------------
    // Pasted graphemes (the leading `pasteCount` of a paste diff) are not
    // keyboard attempts and never establish first-attempt evidence.
    if (this.firstAttemptAvailableFlag) {
      for (let i = pasteCount; i < inserted; i++) {
        const position = start + i;
        if (position < this.targetGraphemes.length && !this.firstAttemptByIndex.has(position)) {
          this.firstAttemptByIndex.set(position, normalizedInserted[i]!);
        }
      }
    }

    // --- counts -------------------------------------------------------------
    const keyboardInserted = inserted - pasteCount;
    this.insertedKeyboard += keyboardInserted;
    this.pasteInserted += pasteCount;
    if (isPaste) {
      this.flags.add(
        this.config.pastePolicy === 'paste_blocked'
          ? 'paste_attempted_blocked_policy'
          : 'paste_excluded_from_keyboard_speed',
      );
      if (txn.kind === 'paste_insert' && pasteCount === 0) {
        this.pasteAttempts++;
      }
    }
    this.editedOutGraphemes += deleted;
    if (deleted > 0 && inserted > 0) this.replacementCount++;
    if (txn.metadataDegraded) this.flags.add('metadata_degraded');

    // --- buffer ---------------------------------------------------------------
    this.buffer = [
      ...this.buffer.slice(0, start),
      ...normalizedInserted,
      ...this.buffer.slice(start + deleted),
    ];
    if (this.state === 'created' || this.state === 'ready') {
      // Deletion-only first transaction cannot activate timing; stay ready.
      this.state = inserted > 0 ? 'active' : this.state;
    }
    return { applied: true };
  }

  /**
   * Reconcile a before/after buffer pair into a committed transaction
   * (TS-ENGINE-001 §9.4). The buffer diff wins over event metadata.
   * `beforeText`/`afterText` are the raw textarea values; grapheme diffing
   * is done on comparison-prepared sequences for prose line endings, while
   * the stored buffer keeps the learner's actual graphemes for `exact`.
   * For v1 prose tasks the prepared and raw sequences coincide except for
   * CRLF handling, which prepared comparison handles identically.
   */
  applyBufferDiff(input: BufferDiffInput): ApplyOutcome {
    const before = this.segmenter.segment(
      prepareForComparison(input.beforeText, this.config.comparisonMode),
    );
    const after = this.segmenter.segment(
      prepareForComparison(input.afterText, this.config.comparisonMode),
    );
    const diff = diffGraphemes(before, after);
    if (diff.deletedGraphemes.length === 0 && diff.insertedGraphemes.length === 0) {
      return { applied: false, reason: 'no_change' };
    }
    return this.applyTransaction({
      timeMs: input.timeMs,
      startGraphemeIndex: diff.startGraphemeIndex,
      deletedGraphemeCount: diff.deletedGraphemes.length,
      insertedGraphemes: diff.insertedGraphemes,
      pasteGraphemeCount: input.pasteGraphemeCount,
      kind: input.kind ?? 'inferred',
      metadataDegraded: input.metadataDegraded,
    });
  }

  /** Record a paste attempt blocked by policy (adapter prevented the edit). */
  recordPasteAttempt(): void {
    this.pasteAttempts++;
    this.flags.add('paste_attempt_blocked');
  }

  /** Pause timing immediately. No trailing time is added after the last
   *  committed transaction (TS-ENGINE-001 §8.3). */
  pause(reason: PauseReason, timeMs: number): void {
    if (this.state === 'completed' || this.state === 'abandoned') return;
    if (this.state === 'paused' || this.state === 'interrupted') return;
    this.state = reason === 'interrupted' ? 'interrupted' : 'paused';
    this.pauseCount++;
    this.pauseStartedAtMs = timeMs;
    this.lastAnchorMs = null;
    this.lastInsertionMs = null;
    this.flags.add(
      reason === 'explicit'
        ? 'paused_explicit'
        : reason === 'focus_lost'
          ? 'paused_focus_lost'
          : reason === 'visibility_hidden'
            ? 'paused_visibility_hidden'
            : 'interrupted',
    );
  }

  /** Explicit resume only. Timing restarts at the next committed input. */
  resume(timeMs: number): void {
    if (this.state !== 'paused' && this.state !== 'interrupted') return;
    if (this.pauseStartedAtMs !== null) {
      this.pausedMs += Math.max(0, timeMs - this.pauseStartedAtMs);
      this.pauseStartedAtMs = null;
    }
    this.state = this.activatedAtMs !== null ? 'active' : 'ready';
    this.lastAnchorMs = null;
    this.lastInsertionMs = null;
  }

  /** Provisional live metrics for UI feedback (positional, not aligned). */
  snapshotLive(): LiveSnapshot {
    let positionalCorrect = 0;
    const shared = Math.min(this.buffer.length, this.targetGraphemes.length);
    for (let i = 0; i < shared; i++) {
      if (this.buffer[i] === this.targetGraphemes[i]) positionalCorrect++;
    }
    let firstCorrect = 0;
    for (const [idx, grapheme] of this.firstAttemptByIndex) {
      if (grapheme === this.targetGraphemes[idx]) firstCorrect++;
    }
    return {
      state: this.state,
      bufferGraphemes: [...this.buffer],
      bufferText: this.getBufferText(),
      targetGraphemes: [...this.targetGraphemes],
      positionalCorrect,
      insertedGraphemes: this.insertedKeyboard,
      activeDurationMs: this.activeMs,
      firstAttempt: {
        available: this.firstAttemptAvailableFlag,
        attemptedPositions: this.firstAttemptByIndex.size,
        correctPositions: firstCorrect,
      },
      flags: this.getFlags(),
    };
  }

  /**
   * Complete the session at `timeMs` and compute the authoritative result.
   * Idempotent: repeated calls return the same result. Historical results
   * are immutable — recalculation under a new policy creates a new session.
   */
  finish(timeMs: number): MeasurementResult {
    if (this.result) return this.result;
    if (this.pauseStartedAtMs !== null) {
      this.pausedMs += Math.max(0, timeMs - this.pauseStartedAtMs);
      this.pauseStartedAtMs = null;
    }
    this.state = 'completed';

    const alignment = alignSequences(this.targetGraphemes, this.buffer);
    if (alignment.degraded) this.flags.add('alignment_degraded_positional');

    const speeds = computeSpeedMetrics({
      insertedGraphemes: this.insertedKeyboard,
      correctFinalGraphemes: alignment.correctFinalGraphemes,
      activeDurationMs: this.activeMs,
    });

    // First-attempt summary
    let firstCorrect = 0;
    let correctedErrors: number | null = null;
    if (this.firstAttemptAvailableFlag) {
      for (const [idx, grapheme] of this.firstAttemptByIndex) {
        if (grapheme === this.targetGraphemes[idx]) firstCorrect++;
      }
      correctedErrors = 0;
      for (let t = 0; t < this.targetGraphemes.length; t++) {
        const first = this.firstAttemptByIndex.get(t);
        if (first === undefined) continue;
        const final = alignment.finalByTargetIndex.get(t);
        if (first !== this.targetGraphemes[t] && final === this.targetGraphemes[t]) {
          correctedErrors++;
        }
      }
    }

    const flags = this.getFlags();
    const nonComparable =
      this.pasteInserted > 0 ||
      flags.includes('paste_attempted_blocked_policy');

    let validity: MeasurementResult['validity'] = 'valid';
    const minActive = this.config.minActiveDurationMs ?? 0;
    const minAttempted = this.config.minAttemptedPositions ?? 0;
    if (
      this.activeMs < minActive ||
      this.firstAttemptByIndex.size < minAttempted ||
      (this.activeMs === 0 && this.targetGraphemes.length > 0 && this.insertedKeyboard === 0 && this.pasteInserted === 0)
    ) {
      validity = 'insufficient_sample';
    }
    if (alignment.degraded) validity = 'measurement_degraded';

    // Rhythm summary (descriptive only; minimum sample required)
    let medianIntervalMs: number | null = null;
    let coefficientOfVariation: number | null = null;
    if (this.rhythmIntervals.length >= this.config.minRhythmSamples) {
      medianIntervalMs = median(this.rhythmIntervals);
      if (medianIntervalMs !== null) {
        const mean =
          this.rhythmIntervals.reduce((a, b) => a + b, 0) / this.rhythmIntervals.length;
        const variance =
          this.rhythmIntervals.reduce((a, v) => a + (v - mean) ** 2, 0) /
          this.rhythmIntervals.length;
        coefficientOfVariation = mean > 0 ? Math.sqrt(variance) / mean : null;
      }
    }

    const errors: ErrorSummary = {
      substitutions: alignment.substitutions,
      insertions: alignment.insertions,
      deletions: alignment.deletions,
      correctedErrors,
      editedOutGraphemes: this.editedOutGraphemes,
      replacementCount: this.replacementCount,
      overrunGraphemes: alignment.insertions,
    };

    const timing: TimingSummary = {
      wallDurationMs: Math.max(0, timeMs - (this.readyAtMs ?? this.createdAtMs)),
      activeDurationMs: this.activeMs,
      pausedDurationMs: this.pausedMs,
      idleExcludedDurationMs: this.idleExcludedMs,
      rhythmIntervalCount: this.rhythmIntervals.length,
      medianIntervalMs,
      coefficientOfVariation,
      pauseCount: this.pauseCount,
    };

    this.result = {
      sessionId: this.config.sessionId,
      taskId: this.config.taskId,
      taskVersion: this.config.taskVersion ?? null,
      passageId: this.config.passageId ?? null,
      passageVersion: this.config.passageVersion ?? null,
      measurementPolicyVersion: this.config.measurementPolicyVersion!,
      segmentationVersion: this.segmenter.version,
      comparisonNormalisation: COMPARISON_NORMALISATION,
      comparisonMode: this.config.comparisonMode,
      pastePolicy: this.config.pastePolicy,
      editingMode: this.config.editingMode,
      state: this.state,
      wallDurationMs: timing.wallDurationMs,
      activeDurationMs: this.activeMs,
      pausedDurationMs: this.pausedMs,
      idleExcludedDurationMs: this.idleExcludedMs,
      activeGapCapMs: this.config.activeGapCapMs!,
      targetGraphemes: this.targetGraphemes.length,
      insertedGraphemes: this.insertedKeyboard,
      totalCommittedInsertedGraphemes: this.insertedKeyboard + this.pasteInserted,
      pasteInsertedGraphemes: this.pasteInserted,
      pasteAttempts: this.pasteAttempts,
      correctFinalGraphemes: alignment.correctFinalGraphemes,
      finalEnteredGraphemes: this.buffer.length,
      rawWpm: speeds.rawWpm,
      netWpm: speeds.netWpm,
      rawCpm: speeds.rawCpm,
      netCpm: speeds.netCpm,
      firstAttemptAccuracy: this.firstAttemptAvailableFlag
        ? percent(firstCorrect, this.firstAttemptByIndex.size)
        : null,
      finalAccuracy: percent(alignment.correctFinalGraphemes, this.buffer.length),
      completion: percent(alignment.correctFinalGraphemes, this.targetGraphemes.length),
      firstAttempt: {
        available: this.firstAttemptAvailableFlag,
        attemptedPositions: this.firstAttemptByIndex.size,
        correctPositions: firstCorrect,
      },
      errors,
      timing,
      validity,
      comparability: nonComparable ? 'non_comparable' : 'comparable',
      flags,
    };
    return this.result;
  }

  /**
   * Capture a serializable checkpoint of the full scoring state.
   * Throws for completed/abandoned sessions (nothing left to recover).
   */
  snapshotState(): TypingSessionSnapshot {
    if (this.state === 'completed' || this.state === 'abandoned') {
      throw new Error(`cannot snapshot a ${this.state} session`);
    }
    return {
      snapshotVersion: 1,
      taskId: this.config.taskId,
      taskVersion: this.config.taskVersion ?? null,
      targetText: this.config.targetText,
      comparisonMode: this.config.comparisonMode,
      pastePolicy: this.config.pastePolicy,
      editingMode: this.config.editingMode,
      measurementPolicyVersion: this.config.measurementPolicyVersion!,
      activeGapCapMs: this.config.activeGapCapMs!,
      createdAtMs: this.createdAtMs,
      readyAtMs: this.readyAtMs,
      state: this.state as TypingSessionSnapshot['state'],
      bufferGraphemes: [...this.buffer],
      insertedKeyboard: this.insertedKeyboard,
      pasteInserted: this.pasteInserted,
      pasteAttempts: this.pasteAttempts,
      editedOutGraphemes: this.editedOutGraphemes,
      replacementCount: this.replacementCount,
      firstAttemptEntries: [...this.firstAttemptByIndex.entries()],
      firstAttemptAvailable: this.firstAttemptAvailableFlag,
      activeDurationMs: this.activeMs,
      idleExcludedDurationMs: this.idleExcludedMs,
      pausedDurationMs: this.pausedMs,
      pauseCount: this.pauseCount,
      pauseStartedAtMs: this.pauseStartedAtMs,
      lastAnchorMs: this.lastAnchorMs,
      lastInsertionMs: this.lastInsertionMs,
      activatedAtMs: this.activatedAtMs,
      rhythmIntervalsMs: [...this.rhythmIntervals],
      flags: this.getFlags(),
    };
  }

  /**
   * Restore a checkpoint into this (fresh) session, re-basing every
   * absolute monotonic time by the uniform shift
   * `newCreatedAtMs - snapshot.createdAtMs`. Durations, intervals and
   * counts are preserved exactly; only the clock epoch changes (a new
   * page load has a new `performance.now()` origin). The restored
   * session keeps this session's sessionId.
   */
  restoreState(
    snapshot: TypingSessionSnapshot,
    newCreatedAtMs: number,
    restoreNowMs: number = Number.POSITIVE_INFINITY,
  ): void {
    if (snapshot.snapshotVersion !== 1) {
      throw new Error(`unsupported snapshot version: ${String(snapshot.snapshotVersion)}`);
    }
    if (
      snapshot.taskId !== this.config.taskId ||
      snapshot.taskVersion !== (this.config.taskVersion ?? null) ||
      snapshot.targetText !== this.config.targetText ||
      snapshot.comparisonMode !== this.config.comparisonMode ||
      snapshot.pastePolicy !== this.config.pastePolicy ||
      snapshot.editingMode !== this.config.editingMode ||
      snapshot.measurementPolicyVersion !== this.config.measurementPolicyVersion ||
      // Pre-TS-BUILD-001 checkpoints have no cap recorded (= spec default).
      (snapshot.activeGapCapMs !== undefined &&
        snapshot.activeGapCapMs !== this.config.activeGapCapMs)
    ) {
      throw new Error('checkpoint does not match this session\u2019s task/configuration');
    }
    if (this.state === 'completed' || this.state === 'abandoned') {
      throw new Error(`cannot restore into a ${this.state} session`);
    }
    const delta = newCreatedAtMs - snapshot.createdAtMs;
    const shift = (v: number | null): number | null => (v === null ? null : v + delta);

    this.createdAtMs = newCreatedAtMs;
    this.readyAtMs = shift(snapshot.readyAtMs);
    this.state = snapshot.state;
    this.buffer = [...snapshot.bufferGraphemes];
    this.insertedKeyboard = snapshot.insertedKeyboard;
    this.pasteInserted = snapshot.pasteInserted;
    this.pasteAttempts = snapshot.pasteAttempts;
    this.editedOutGraphemes = snapshot.editedOutGraphemes;
    this.replacementCount = snapshot.replacementCount;
    this.firstAttemptByIndex = new Map(snapshot.firstAttemptEntries);
    this.firstAttemptAvailableFlag = snapshot.firstAttemptAvailable;
    this.activeMs = snapshot.activeDurationMs;
    this.idleExcludedMs = snapshot.idleExcludedDurationMs;
    this.pausedMs = snapshot.pausedDurationMs;
    this.pauseCount = snapshot.pauseCount;
    // A pause that began before the checkpoint may re-base to a moment
    // after the restore instant on the new clock (the two monotonic
    // epochs are unrelated). Clamp to the restore moment: cross-reload
    // paused time then counts from restore, never negative, and active
    // time (the authoritative duration) is unaffected either way.
    this.pauseStartedAtMs =
      snapshot.pauseStartedAtMs === null
        ? null
        : Math.min(shift(snapshot.pauseStartedAtMs)!, restoreNowMs);
    this.lastAnchorMs = shift(snapshot.lastAnchorMs);
    this.lastInsertionMs = shift(snapshot.lastInsertionMs);
    this.activatedAtMs = shift(snapshot.activatedAtMs);
    this.rhythmIntervals = [...snapshot.rhythmIntervalsMs];
    this.flags = new Set(snapshot.flags);
    this.result = null;
  }

  abandon(timeMs: number): void {
    if (this.state === 'completed') return;
    this.state = 'abandoned';
    this.pauseStartedAtMs = null;
    void timeMs;
  }
}
