/**
 * TypeShii canonical typing engine — shared types.
 * Specification: TS-ENGINE-001 (measurement) + TS-ENGINE-002 (browser input).
 *
 * This package is framework-free and deterministic: the same ordered event
 * stream, task configuration, Unicode segmentation version and measurement
 * policy version always produce the same metrics.
 */

/** Immutable measurement policy identifier (TS-ENGINE-001 §2). Bump = new version. */
export const MEASUREMENT_POLICY_VERSION = 'typeshii-measure-v1.0.0';

/** Active-gap cap: gaps between committed input transactions up to this many
 *  milliseconds count as active time; excess is idle-excluded (TS-ENGINE-001 §8.3). */
export const ACTIVE_GAP_CAP_MS = 5_000;

/** Standard word unit: 5 grapheme clusters (TS-ENGINE-001 §5). */
export const WORD_UNIT_GRAPHEMES = 5;

/**
 * How learner text is compared with target text (TS-ENGINE-001 §4.5).
 * - `exact`: case and whitespace matter (code, drills, assessments).
 * - `prose`: exact visible characters; only declared line-ending
 *   normalisation (CRLF/CR → LF) is applied, for comparison only.
 * - `locale-aware`: reserved; requires a validated per-language policy.
 *   Not implemented in v1 — constructing a session with it throws.
 */
export type ComparisonMode = 'exact' | 'prose' | 'locale-aware';

/** How pasted text is treated (TS-ENGINE-001 §10.3). */
export type PastePolicy =
  /** Prevent where technically possible; flag attempts. */
  | 'paste_blocked'
  /** Allow, but pasted graphemes never enter keyboard-entry speed; result is
   *  labelled non-comparable and paste volume is reported separately. */
  | 'paste_excluded'
  /** Included only in separately-labelled text-entry reporting. In the v1
   *  canonical metrics, pasted graphemes are excluded from keyboard-entry
   *  speed exactly as in `paste_excluded`, and reported separately. */
  | 'paste_allowed';

/**
 * Editing model for the task (TS-ENGINE-001 §6.1).
 * - `sequential`: the v1 scored mode. The caret stays at the end of the
 *   buffer; backspace corrections are allowed. First-attempt attribution is
 *   reliable. A non-suffix edit marks first-attempt accuracy unavailable.
 * - `free`: arbitrary caret movement. Final-text metrics still apply;
 *   first-attempt accuracy is reported as unavailable.
 */
export type EditingMode = 'sequential' | 'free';

/** Canonical internal transaction kinds (TS-ENGINE-001 §9.5). */
export type TransactionKind =
  | 'text_insert'
  | 'text_delete_backward'
  | 'text_delete_forward'
  | 'text_replace_selection'
  | 'text_replace_range'
  | 'composition_commit'
  | 'paste_insert'
  | 'undo'
  | 'redo'
  | 'inferred';

/**
 * One committed buffer-changing transaction, already reconciled against the
 * actual post-input buffer (TS-ENGINE-001 §9.4). Provisional IME composition
 * updates must never be submitted as committed transactions.
 */
export interface CommittedTransaction {
  /** Monotonic timestamp in ms (e.g. `performance.now()`), never wall-clock. */
  timeMs: number;
  /** Grapheme index at which deletion/insertion starts. */
  startGraphemeIndex: number;
  /** Number of graphemes deleted at `startGraphemeIndex`. */
  deletedGraphemeCount: number;
  /** Graphemes inserted at `startGraphemeIndex` (after deletion). */
  insertedGraphemes: string[];
  /** Of the inserted graphemes, how many arrived via paste (0 when none). */
  pasteGraphemeCount?: number;
  kind?: TransactionKind;
  /** True when event metadata was missing/inconsistent and the buffer diff won. */
  metadataDegraded?: boolean;
}

export type SessionState =
  | 'created'
  | 'ready'
  | 'active'
  | 'paused'
  | 'interrupted'
  | 'completed'
  | 'abandoned';

export type PauseReason =
  | 'explicit'
  | 'focus_lost'
  | 'visibility_hidden'
  | 'interrupted';

export interface TypingTaskConfig {
  /** Caller-supplied stable ID (web supplies a UUID; tests supply fixtures). */
  sessionId: string;
  taskId: string;
  taskVersion?: string;
  /** Passage identity, when the task wraps a passage. */
  passageId?: string;
  passageVersion?: string;
  targetText: string;
  comparisonMode?: ComparisonMode;
  pastePolicy?: PastePolicy;
  editingMode?: EditingMode;
  measurementPolicyVersion?: string;
  /** Monotonic session creation time (same clock as transaction times). */
  createdAtMs?: number;
  /** Below this active duration a result is `insufficient_sample`. */
  minActiveDurationMs?: number;
  /** Minimum attempted target positions for a comparable result. */
  minAttemptedPositions?: number;
  /** Minimum rhythm intervals before variability is reported. Default 10. */
  minRhythmSamples?: number;
  /**
   * Active-time gap cap in ms (spec default 5,000 — `ACTIVE_GAP_CAP_MS`).
   * Configurable **for controlled validation tests only** (TS-BUILD-001
   * Slice E); any non-default value is recorded on the result. Changing it
   * without a new measurement policy version would silently alter scoring
   * semantics, so product tasks must leave the default.
   */
  activeGapCapMs?: number;
}

export type ResultValidity =
  | 'valid'
  | 'insufficient_sample'
  | 'measurement_degraded';

export type Comparability = 'comparable' | 'non_comparable';

export interface ErrorSummary {
  /** Final-text substitutions under the deterministic alignment. */
  substitutions: number;
  /** Final-text insertions (extra graphemes) under the alignment. */
  insertions: number;
  /** Final-text deletions (omitted target graphemes) under the alignment. */
  deletions: number;
  /** First-attempt errors whose target position ended up correct.
   *  `null` when first-attempt attribution is unavailable. */
  correctedErrors: number | null;
  /** Graphemes removed through editing operations (backspace/delete/replace). */
  editedOutGraphemes: number;
  /** Transactions that both deleted and inserted (selection replacement etc.). */
  replacementCount: number;
  /** Final graphemes beyond the aligned target positions. */
  overrunGraphemes: number;
}

export interface TimingSummary {
  wallDurationMs: number;
  activeDurationMs: number;
  pausedDurationMs: number;
  idleExcludedDurationMs: number;
  /** Intervals between committed keyboard insertions, idle gaps excluded. */
  rhythmIntervalCount: number;
  medianIntervalMs: number | null;
  coefficientOfVariation: number | null;
  pauseCount: number;
}

export interface FirstAttemptSummary {
  available: boolean;
  attemptedPositions: number;
  correctPositions: number;
}

/** Authoritative result of a completed session (TS-ENGINE-001 §16). */
export interface MeasurementResult {
  sessionId: string;
  taskId: string;
  taskVersion: string | null;
  passageId: string | null;
  passageVersion: string | null;
  measurementPolicyVersion: string;
  segmentationVersion: string;
  /** Comparison normalisation policy applied to scoring sequences. */
  comparisonNormalisation: string;
  comparisonMode: ComparisonMode;
  pastePolicy: PastePolicy;
  editingMode: EditingMode;
  state: SessionState;
  // Timing
  wallDurationMs: number;
  activeDurationMs: number;
  pausedDurationMs: number;
  idleExcludedDurationMs: number;
  /** Gap cap actually applied (5,000 unless a validation override was used). */
  activeGapCapMs: number;
  // Counts (grapheme clusters)
  targetGraphemes: number;
  /** Keyboard-entry committed insertions `I` (excludes paste). */
  insertedGraphemes: number;
  /** All committed insertions including paste. */
  totalCommittedInsertedGraphemes: number;
  pasteInsertedGraphemes: number;
  pasteAttempts: number;
  correctFinalGraphemes: number;
  finalEnteredGraphemes: number;
  // Speeds (full precision; null when undefined — never 0/Infinity as a stand-in)
  rawWpm: number | null;
  netWpm: number | null;
  rawCpm: number | null;
  netCpm: number | null;
  // Accuracies (percent, full precision; null when undefined)
  firstAttemptAccuracy: number | null;
  finalAccuracy: number | null;
  completion: number | null;
  firstAttempt: FirstAttemptSummary;
  errors: ErrorSummary;
  timing: TimingSummary;
  validity: ResultValidity;
  comparability: Comparability;
  flags: string[];
}

/** Provisional, positional (non-alignment) metrics for live UI feedback. */
export interface LiveSnapshot {
  state: SessionState;
  bufferGraphemes: string[];
  bufferText: string;
  targetGraphemes: string[];
  /** Per-target-index positional state: what the buffer shows at that index. */
  positionalCorrect: number;
  insertedGraphemes: number;
  activeDurationMs: number;
  firstAttempt: FirstAttemptSummary;
  flags: string[];
}

export type ApplyOutcome =
  | { applied: true }
  | { applied: false; reason: 'not_active' | 'paused' | 'completed' | 'invalid_range' | 'no_change' };

/**
 * Serializable mid-session checkpoint (Phase 4 recovery).
 * Captures the full scoring state — buffer, counts, first-attempt evidence,
 * timing accumulators — so a restored session continues with identical
 * metrics instead of re-typing the buffer as new input. Absolute monotonic
 * times are stored as recorded; `restoreState` re-bases them onto the new
 * page-load clock by a uniform shift, preserving every duration/interval.
 */
export interface TypingSessionSnapshot {
  snapshotVersion: 1;
  taskId: string;
  taskVersion: string | null;
  targetText: string;
  comparisonMode: ComparisonMode;
  pastePolicy: PastePolicy;
  editingMode: EditingMode;
  measurementPolicyVersion: string;
  /** Gap cap in force (optional for pre-TS-BUILD-001 checkpoints = default). */
  activeGapCapMs?: number;
  createdAtMs: number;
  readyAtMs: number | null;
  state: 'ready' | 'active' | 'paused' | 'interrupted';
  bufferGraphemes: string[];
  insertedKeyboard: number;
  pasteInserted: number;
  pasteAttempts: number;
  editedOutGraphemes: number;
  replacementCount: number;
  firstAttemptEntries: Array<[number, string]>;
  firstAttemptAvailable: boolean;
  activeDurationMs: number;
  idleExcludedDurationMs: number;
  pausedDurationMs: number;
  pauseCount: number;
  pauseStartedAtMs: number | null;
  lastAnchorMs: number | null;
  lastInsertionMs: number | null;
  activatedAtMs: number | null;
  rhythmIntervalsMs: number[];
  flags: string[];
}
