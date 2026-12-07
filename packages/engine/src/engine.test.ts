/**
 * Golden-vector suite: implements TYPING_ENGINE_TEST_VECTORS.md
 * (TV-001…TV-410) plus TS-ENGINE-001 §19 acceptance items that are
 * expressible in the pure core. Browser/IME/device items are covered by
 * the adapter tests (browser.test.ts) and the Phase 0 manual matrix.
 */
import { describe, expect, it } from 'vitest';
import {
  bundledSegmenter,
  computeSpeedMetrics,
  diffGraphemes,
  TypingSession,
  type MeasurementResult,
  type TypingTaskConfig,
} from './index.js';

function makeSession(overrides: Partial<TypingTaskConfig> = {}): TypingSession {
  return new TypingSession({
    sessionId: 'test-session',
    taskId: 'test-task',
    taskVersion: '1',
    targetText: 'cat',
    comparisonMode: 'exact',
    createdAtMs: 0,
    ...overrides,
  });
}

/**
 * Type a sequence of buffer states: each step is the full buffer after the
 * step, at the given monotonic time. Steps go through applyBufferDiff,
 * exactly like the browser adapter — the diff is the truth.
 */
function typeSteps(
  session: TypingSession,
  steps: Array<{ timeMs: number; buffer: string; pasteGraphemes?: number; kind?: 'paste_insert' }>,
): void {
  let before = '';
  for (const step of steps) {
    session.applyBufferDiff({
      beforeText: before,
      afterText: step.buffer,
      timeMs: step.timeMs,
      kind: step.kind,
      pasteGraphemeCount: step.pasteGraphemes,
    });
    before = step.buffer;
  }
}

describe('TV-001…TV-006 — formula fixtures (60s active unless stated)', () => {
  const cases = [
    { id: 'TV-001', i: 300, c: 300, secs: 60, raw: 60.0, net: 60.0, rawCpm: 300, netCpm: 300 },
    { id: 'TV-002', i: 301, c: 300, secs: 60, raw: 60.2, net: 60.0, rawCpm: 301, netCpm: 300 },
    { id: 'TV-003', i: 300, c: 299, secs: 60, raw: 60.0, net: 59.8, rawCpm: 300, netCpm: 299 },
    { id: 'TV-004', i: 150, c: 150, secs: 30, raw: 60.0, net: 60.0, rawCpm: 300, netCpm: 300 },
    { id: 'TV-006', i: 100, c: 80, secs: 60, raw: 20.0, net: 16.0, rawCpm: 100, netCpm: 80 },
  ];
  for (const tc of cases) {
    it(tc.id, () => {
      const m = computeSpeedMetrics({
        insertedGraphemes: tc.i,
        correctFinalGraphemes: tc.c,
        activeDurationMs: tc.secs * 1000,
      });
      expect(m.rawWpm).toBeCloseTo(tc.raw, 10);
      expect(m.netWpm).toBeCloseTo(tc.net, 10);
      expect(m.rawCpm).toBeCloseTo(tc.rawCpm, 10);
      expect(m.netCpm).toBeCloseTo(tc.netCpm, 10);
    });
  }

  it('TV-005 — empty session: null speeds, no division by zero', () => {
    const m = computeSpeedMetrics({ insertedGraphemes: 0, correctFinalGraphemes: 0, activeDurationMs: 0 });
    expect(m.rawWpm).toBeNull();
    expect(m.netWpm).toBeNull();
    expect(m.rawCpm).toBeNull();
    expect(m.netCpm).toBeNull();

    const session = makeSession();
    const result = session.finish(0);
    expect(result.rawWpm).toBeNull();
    expect(result.finalAccuracy).toBeNull();
    expect(result.firstAttemptAccuracy).toBeNull();
    expect(result.completion).toBe(0);
    expect(result.validity).toBe('insufficient_sample');
  });
});

describe('TV-101…TV-105 — accuracy fixtures', () => {
  it('TV-101 — clean passage', () => {
    const s = makeSession();
    typeSteps(s, [
      { timeMs: 0, buffer: 'c' },
      { timeMs: 100, buffer: 'ca' },
      { timeMs: 200, buffer: 'cat' },
    ]);
    const r = s.finish(200);
    expect(r.firstAttemptAccuracy).toBe(100);
    expect(r.finalAccuracy).toBe(100);
    expect(r.completion).toBe(100);
    expect(r.insertedGraphemes).toBe(3);
  });

  it('TV-102 — corrected substitution keeps first-attempt error', () => {
    const s = makeSession();
    typeSteps(s, [
      { timeMs: 0, buffer: 'c' },
      { timeMs: 100, buffer: 'cx' },
      { timeMs: 200, buffer: 'c' }, // backspace
      { timeMs: 300, buffer: 'ca' },
      { timeMs: 400, buffer: 'cat' },
    ]);
    const r = s.finish(400);
    expect(r.insertedGraphemes).toBe(4);
    expect(r.firstAttemptAccuracy).toBeCloseTo((2 / 3) * 100, 10);
    expect(r.finalAccuracy).toBe(100);
    expect(r.completion).toBe(100);
    expect(r.errors.correctedErrors).toBe(1);
  });

  it('TV-103 — uncorrected substitution', () => {
    const s = makeSession();
    typeSteps(s, [
      { timeMs: 0, buffer: 'c' },
      { timeMs: 100, buffer: 'cx' },
      { timeMs: 200, buffer: 'cxt' },
    ]);
    const r = s.finish(200);
    expect(r.firstAttemptAccuracy).toBeCloseTo((2 / 3) * 100, 10);
    expect(r.finalAccuracy).toBeCloseTo((2 / 3) * 100, 10);
    expect(r.completion).toBeCloseTo((2 / 3) * 100, 10);
    expect(r.errors.correctedErrors).toBe(0);
    expect(r.errors.substitutions).toBe(1);
  });

  it('TV-104 — incomplete but accurate prefix: accuracy ≠ completion', () => {
    const s = makeSession({ targetText: 'typing' });
    typeSteps(s, [
      { timeMs: 0, buffer: 't' },
      { timeMs: 100, buffer: 'ty' },
      { timeMs: 200, buffer: 'typ' },
    ]);
    const r = s.finish(200);
    expect(r.firstAttemptAccuracy).toBe(100);
    expect(r.finalAccuracy).toBe(100);
    expect(r.completion).toBe(50);
  });

  it('TV-105 — extra insertion beyond target', () => {
    const s = makeSession();
    typeSteps(s, [
      { timeMs: 0, buffer: 'c' },
      { timeMs: 100, buffer: 'ca' },
      { timeMs: 200, buffer: 'cat' },
      { timeMs: 300, buffer: 'cats' },
    ]);
    const r = s.finish(300);
    expect(r.firstAttemptAccuracy).toBe(100);
    expect(r.finalAccuracy).toBe(75);
    expect(r.completion).toBe(100);
    expect(r.errors.overrunGraphemes).toBe(1);
    expect(r.errors.insertions).toBe(1);
  });
});

describe('TV-201…TV-206 — timing fixtures (5,000 ms cap)', () => {
  function sessionWithTimes(times: number[]): TypingSession {
    const s = makeSession({ targetText: 'abcdefghij' });
    let buffer = '';
    const alphabet = 'abcdefghij';
    times.forEach((timeMs, idx) => {
      buffer += alphabet[idx];
      s.applyBufferDiff({ beforeText: buffer.slice(0, -1), afterText: buffer, timeMs });
    });
    return s;
  }

  it('TV-201 — 0,500,1000 → 1000ms', () => {
    const r = sessionWithTimes([0, 500, 1000]).finish(1000);
    expect(r.activeDurationMs).toBe(1000);
    expect(r.idleExcludedDurationMs).toBe(0);
  });

  it('TV-202 — 0,4000,8000 → 8000ms', () => {
    const r = sessionWithTimes([0, 4000, 8000]).finish(8000);
    expect(r.activeDurationMs).toBe(8000);
  });

  it('TV-203 — 0,8000 → 5000ms (cap), 3000 idle-excluded', () => {
    const r = sessionWithTimes([0, 8000]).finish(8000);
    expect(r.activeDurationMs).toBe(5000);
    expect(r.idleExcludedDurationMs).toBe(3000);
  });

  it('TV-204 — 0,30000 → 5000ms', () => {
    const r = sessionWithTimes([0, 30_000]).finish(30_000);
    expect(r.activeDurationMs).toBe(5000);
    expect(r.idleExcludedDurationMs).toBe(25_000);
  });

  it('TV-205 — pause/resume: time after resume starts at next committed input', () => {
    const s = makeSession({ targetText: 'abcd' });
    typeSteps(s, [
      { timeMs: 0, buffer: 'a' },
      { timeMs: 2000, buffer: 'ab' },
    ]);
    s.pause('explicit', 2000);
    // Committed input while paused is rejected.
    const rejected = s.applyBufferDiff({ beforeText: 'ab', afterText: 'abc', timeMs: 5000 });
    expect(rejected.applied).toBe(false);
    s.resume(10_000);
    typeSteps(s, [{ timeMs: 10_000, buffer: 'abc' }]);
    // (typeSteps starts from '' — use direct diff for the rest)
    const r = s.finish(10_000);
    expect(r.activeDurationMs).toBe(2000);
    expect(r.pausedDurationMs).toBe(8000);
    expect(r.timing.pauseCount).toBe(1);
  });

  it('TV-206 — hidden page: no time counted after hidden transition', () => {
    const s = makeSession({ targetText: 'abcd' });
    typeSteps(s, [
      { timeMs: 0, buffer: 'a' },
      { timeMs: 500, buffer: 'ab' },
    ]);
    s.pause('visibility_hidden', 500);
    const r = s.finish(60_000);
    expect(r.activeDurationMs).toBe(500);
    expect(r.pausedDurationMs).toBe(59_500);
  });

  it('no trailing idle after last committed input', () => {
    const r = sessionWithTimes([0, 1000]).finish(120_000);
    expect(r.activeDurationMs).toBe(1000);
    expect(r.wallDurationMs).toBe(120_000);
  });
});

describe('TV-301…TV-308 — Unicode fixtures', () => {
  const cases: Array<[string, string, number | null]> = [
    ['TV-301', 'a', 1],
    ['TV-302', 'é', 1], // precomposed
    ['TV-303', 'e\u0301', 1], // decomposed
    ['TV-304', '👨‍👩‍👧‍👦', 1],
    ['TV-305', '👍🏽', 1],
    ['TV-307', 'A B', 3],
    ['TV-308', 'a\nb', 3],
  ];
  for (const [id, text, expected] of cases) {
    it(id, () => {
      expect(bundledSegmenter.segment(text)).toHaveLength(expected!);
      expect(bundledSegmenter.count(text)).toBe(expected!);
    });
  }

  it('TV-306 — complex Indic sequence matches the pinned segmenter (conformance-driven)', () => {
    const text = 'क्ष';
    const segments = bundledSegmenter.segment(text);
    // Expected output is defined by the pinned Unicode 17 conformance data,
    // not hard-coded here (see TYPING_ENGINE_TEST_VECTORS.md TV-306 note).
    expect(segments.join('')).toBe(text);
    expect(segments.length).toBeGreaterThanOrEqual(1);
    expect(bundledSegmenter.count(text)).toBe(segments.length);
  });

  it('never uses UTF-16 .length: emoji ZWJ sequence is 1 grapheme, 11 code units', () => {
    const text = '👨‍👩‍👧‍👦';
    expect(text.length).toBeGreaterThan(1);
    expect(bundledSegmenter.count(text)).toBe(1);
  });
});

describe('TV-401…TV-410 — input operation fixtures', () => {
  it('TV-401 + TV-402 — insert counts, backspace does not', () => {
    const s = makeSession();
    typeSteps(s, [
      { timeMs: 0, buffer: 'c' },
      { timeMs: 100, buffer: 'ca' },
      { timeMs: 200, buffer: 'c' },
    ]);
    const r = s.finish(200);
    expect(r.insertedGraphemes).toBe(2);
    expect(r.finalEnteredGraphemes).toBe(1);
    expect(r.errors.editedOutGraphemes).toBe(1);
  });

  it('TV-403 — forward delete +0 inserted', () => {
    const s = makeSession({ editingMode: 'free' });
    const applied = s.applyTransaction({
      timeMs: 0,
      startGraphemeIndex: 0,
      deletedGraphemeCount: 0,
      insertedGraphemes: ['c', 'a', 't'],
    });
    expect(applied.applied).toBe(true);
    s.applyTransaction({
      timeMs: 100,
      startGraphemeIndex: 1,
      deletedGraphemeCount: 1,
      insertedGraphemes: [],
      kind: 'text_delete_forward',
    });
    const r = s.finish(100);
    expect(r.insertedGraphemes).toBe(3);
    expect(r.finalAccuracy).not.toBeNull();
    expect(r.firstAttemptAccuracy).toBeNull(); // free edit: unavailable by design
  });

  it('TV-404 — replace selection with two graphemes: +2 inserted, 1 replacement', () => {
    const s = makeSession({ editingMode: 'free' });
    s.applyTransaction({ timeMs: 0, startGraphemeIndex: 0, deletedGraphemeCount: 0, insertedGraphemes: ['c', 'x', 't'] });
    s.applyTransaction({
      timeMs: 100,
      startGraphemeIndex: 1,
      deletedGraphemeCount: 1,
      insertedGraphemes: ['a', 'y'],
      kind: 'text_replace_selection',
    });
    const r = s.finish(100);
    expect(r.insertedGraphemes).toBe(5);
    expect(r.errors.replacementCount).toBe(1);
    expect(s.getBufferText()).toBe('cayt');
  });

  it('TV-405 — paste in paste_excluded mode: +0 keyboard, reported separately, non-comparable', () => {
    const s = makeSession({ pastePolicy: 'paste_excluded' });
    typeSteps(s, [{ timeMs: 0, buffer: 'cat', pasteGraphemes: 3, kind: 'paste_insert' }]);
    const r = s.finish(0);
    expect(r.insertedGraphemes).toBe(0);
    expect(r.totalCommittedInsertedGraphemes).toBe(3);
    expect(r.pasteInsertedGraphemes).toBe(3);
    expect(r.comparability).toBe('non_comparable');
    expect(r.flags).toContain('paste_excluded_from_keyboard_speed');
    expect(r.finalAccuracy).toBe(100); // final buffer still evaluated
  });

  it('paste_blocked attempt is flagged (adapter prevents the edit; engine flags arrivals)', () => {
    const s = makeSession({ pastePolicy: 'paste_blocked' });
    s.recordPasteAttempt();
    typeSteps(s, [{ timeMs: 0, buffer: 'cat', pasteGraphemes: 3, kind: 'paste_insert' }]);
    const r = s.finish(0);
    expect(r.pasteAttempts).toBe(1);
    expect(r.comparability).toBe('non_comparable');
    expect(r.flags).toContain('paste_attempt_blocked');
  });

  it('TV-406…TV-408 — composition: provisional never submitted; commit counted once; cancel counts 0', () => {
    // The pure core only ever receives committed transactions. A cancelled
    // composition produces no transaction (no_change), a commit produces
    // exactly one diff counted once.
    const s = makeSession({ targetText: 'aé' });
    s.applyBufferDiff({ beforeText: '', afterText: '', timeMs: 0 });
    s.applyBufferDiff({ beforeText: '', afterText: 'a', timeMs: 100 });
    // commit of decomposed é (e + combining acute) as one grapheme:
    s.applyBufferDiff({ beforeText: 'a', afterText: 'ae\u0301', timeMs: 200, kind: 'composition_commit' });
    const r = s.finish(200);
    expect(r.insertedGraphemes).toBe(2);
    expect(r.finalAccuracy).toBe(100);
  });

  it('TV-409 + TV-410 — undo a typing insertion (+0), redo restores (+2, never double-counted)', () => {
    const s = makeSession({ targetText: 'cat!' });
    typeSteps(s, [
      { timeMs: 0, buffer: 'c' },
      { timeMs: 100, buffer: 'ca' },
    ]);
    // undo insert of 'a'
    s.applyBufferDiff({ beforeText: 'ca', afterText: 'c', timeMs: 200, kind: 'undo' });
    // redo restores 'at' (two graphemes in one committed diff)
    s.applyBufferDiff({ beforeText: 'c', afterText: 'cat', timeMs: 300, kind: 'redo' });
    const r = s.finish(300);
    // inserts: c(1) + a(1) + redo at(2) = 4 keyboard insertions; undo adds 0
    expect(r.insertedGraphemes).toBe(4);
    expect(r.finalEnteredGraphemes).toBe(3);
  });
});

describe('TS-ENGINE-001 §19 — determinism and lifecycle', () => {
  function runSequence(): MeasurementResult {
    const s = makeSession({ targetText: 'typing fast' });
    typeSteps(s, [
      { timeMs: 0, buffer: 't' },
      { timeMs: 120, buffer: 'tyx' },
      { timeMs: 240, buffer: 'ty' },
      { timeMs: 360, buffer: 'typing fast' },
    ]);
    return s.finish(360);
  }

  it('same event stream ⇒ byte-identical metrics', () => {
    expect(runSequence()).toEqual(runSequence());
  });

  it('finish is idempotent', () => {
    const s = makeSession();
    typeSteps(s, [{ timeMs: 0, buffer: 'cat' }]);
    const first = s.finish(100);
    expect(s.finish(999)).toBe(first);
  });

  it('wall duration starts at ready (Start), not session creation', () => {
    const s = makeSession();
    s.markReady(60_000); // learner spent a minute reading before starting
    typeSteps(s, [
      { timeMs: 60_000, buffer: 'c' },
      { timeMs: 61_000, buffer: 'ca' },
      { timeMs: 62_000, buffer: 'cat' },
    ]);
    const r = s.finish(62_000);
    expect(r.wallDurationMs).toBe(2_000);
    expect(r.activeDurationMs).toBe(2_000);
  });

  it('transactions after finish are rejected', () => {
    const s = makeSession();
    typeSteps(s, [{ timeMs: 0, buffer: 'cat' }]);
    s.finish(100);
    expect(s.applyBufferDiff({ beforeText: 'cat', afterText: 'cats', timeMs: 200 }).applied).toBe(false);
  });

  it('non-sequential mid-buffer edit: first-attempt unavailable, final metrics kept', () => {
    const s = makeSession({ targetText: 'cat' });
    typeSteps(s, [
      { timeMs: 0, buffer: 'cat' },
      { timeMs: 100, buffer: 'ct' }, // rewind to suffix delete is still sequential…
      { timeMs: 200, buffer: 'cat' },
    ]);
    // Direct mid-buffer insertion (caret jump) breaks attribution:
    s.applyTransaction({
      timeMs: 300,
      startGraphemeIndex: 1,
      deletedGraphemeCount: 0,
      insertedGraphemes: ['z'],
    });
    const r = s.finish(300);
    expect(r.firstAttemptAccuracy).toBeNull();
    expect(r.firstAttempt.available).toBe(false);
    expect(r.finalAccuracy).not.toBeNull();
    expect(r.flags).toContain('first_attempt_unavailable_nonsequential_edit');
  });

  it('out-of-range transaction rejected without state change', () => {
    const s = makeSession();
    const outcome = s.applyTransaction({
      timeMs: 0,
      startGraphemeIndex: 99,
      deletedGraphemeCount: 0,
      insertedGraphemes: ['x'],
    });
    expect(outcome).toEqual({ applied: false, reason: 'invalid_range' });
    expect(s.getBufferText()).toBe('');
  });

  it('insufficient sample marking (min active duration)', () => {
    const s = makeSession({ minActiveDurationMs: 10_000 });
    typeSteps(s, [
      { timeMs: 0, buffer: 'c' },
      { timeMs: 100, buffer: 'ca' },
      { timeMs: 200, buffer: 'cat' },
    ]);
    expect(s.finish(200).validity).toBe('insufficient_sample');
  });

  it('rhythm: null below minimum sample, computed above it', () => {
    const steps = Array.from({ length: 15 }, (_, i) => ({
      timeMs: i * 200,
      buffer: 'a'.repeat(i + 1),
    }));
    const s = makeSession({ targetText: 'a'.repeat(15) });
    typeSteps(s, steps);
    const r = s.finish(2800);
    expect(r.timing.rhythmIntervalCount).toBe(14);
    expect(r.timing.medianIntervalMs).toBe(200);
    expect(r.timing.coefficientOfVariation).toBe(0);
  });

  it('result carries policy + segmentation versions (§16)', () => {
    const s = makeSession();
    typeSteps(s, [{ timeMs: 0, buffer: 'cat' }]);
    const r = s.finish(0);
    expect(r.measurementPolicyVersion).toBe('typeshii-measure-v1.0.0');
    expect(r.segmentationVersion).toBe(bundledSegmenter.version);
    expect(r.segmentationVersion).toContain('unicode-17.0.0');
    expect(r.segmentationVersion).not.toContain('unicode-18');
  });
});

describe('checkpoint snapshot/restore (Phase 4 recovery)', () => {
  const stepsA = [
    { timeMs: 0, buffer: 't' },
    { timeMs: 800, buffer: 'tyx' },
    { timeMs: 1600, buffer: 'ty' },
    { timeMs: 2400, buffer: 'typ' },
  ];
  const stepsB = [
    { timeMs: 3200, buffer: 'typi' },
    { timeMs: 4000, buffer: 'typin' },
    { timeMs: 4800, buffer: 'typing' },
  ];

  it('restored session finishes with metrics identical to the uninterrupted run', () => {
    const reference = makeSession({ targetText: 'typing' });
    typeSteps(reference, [...stepsA, ...stepsB]);
    const expected = reference.finish(4800);

    const crashed = makeSession({ targetText: 'typing' });
    typeSteps(crashed, stepsA);
    crashed.pause('explicit', 2400);
    crashed.resume(4000); // 1600ms paused; timing re-anchors at next input
    // Re-type the post-pause buffer state at the shifted clock:
    // (stepsA already applied at original times; pause/resume recorded)
    const snapshot = JSON.parse(JSON.stringify(crashed.snapshotState())) as ReturnType<TypingSession['snapshotState']>;

    const restored = makeSession({ targetText: 'typing', createdAtMs: 100_000 });
    restored.restoreState(snapshot, 100_000);
    // Continue on the new clock: same 800ms cadence from the pause end.
    restored.applyBufferDiff({ beforeText: 'typ', afterText: 'typi', timeMs: 104_000 });
    restored.applyBufferDiff({ beforeText: 'typi', afterText: 'typin', timeMs: 104_800 });
    restored.applyBufferDiff({ beforeText: 'typin', afterText: 'typing', timeMs: 105_600 });
    const actual = restored.finish(105_600);

    // Reference without the pause differs only in paused/wall time.
    expect(actual.insertedGraphemes).toBe(expected.insertedGraphemes);
    expect(actual.correctFinalGraphemes).toBe(expected.correctFinalGraphemes);
    expect(actual.firstAttemptAccuracy).toBe(expected.firstAttemptAccuracy);
    expect(actual.finalAccuracy).toBe(expected.finalAccuracy);
    expect(actual.completion).toBe(expected.completion);
    expect(actual.errors.correctedErrors).toBe(1);
    expect(actual.pausedDurationMs).toBe(1600);
    expect(actual.activeDurationMs).toBe(4000); // 2400 pre-pause + 1600 after resume
    expect(actual.wallDurationMs).toBe(5600); // 105600 - 100000
    expect(actual.flags).toContain('paused_explicit');
  });

  it('paused checkpoint: pause duration survives restore onto a new clock', () => {
    const s = makeSession({ targetText: 'typing' });
    typeSteps(s, [
      { timeMs: 0, buffer: 't' },
      { timeMs: 1000, buffer: 'ty' },
    ]);
    s.pause('explicit', 1000);
    const snap = s.snapshotState();

    const restored = makeSession({ targetText: 'typing', createdAtMs: 50_000 });
    restored.restoreState(snap, 50_000);
    expect(restored.getState()).toBe('paused');
    restored.resume(53_000); // shifted pause start = 51_000 → 2_000ms paused
    restored.applyBufferDiff({ beforeText: 'ty', afterText: 'typ', timeMs: 54_000 });
    const r = restored.finish(54_000);
    expect(r.pausedDurationMs).toBe(2000);
    expect(r.activeDurationMs).toBe(1000); // only the pre-pause interval counts
    expect(r.wallDurationMs).toBe(4000);

    // Restore instant before the re-based pause start (unrelated epochs):
    // clamps to the restore moment, never negative afterwards.
    const restored2 = makeSession({ targetText: 'typing', createdAtMs: 50_000 });
    restored2.restoreState(snap, 50_000, 50_500);
    restored2.resume(53_000);
    restored2.applyBufferDiff({ beforeText: 'ty', afterText: 'typ', timeMs: 54_000 });
    expect(restored2.finish(54_000).pausedDurationMs).toBe(2500);
  });

  it('snapshot is JSON-serializable and deep-copied', () => {
    const s = makeSession({ targetText: 'typing' });
    typeSteps(s, stepsA.slice(0, 2));
    const snap = s.snapshotState();
    snap.bufferGraphemes.push('ZZZ');
    snap.firstAttemptEntries.push([99, 'q']);
    expect(s.getBufferText()).toBe('tyx');
    expect(s.snapshotLive().firstAttempt.attemptedPositions).toBe(3);
  });

  it('restore rejects a checkpoint for a different task', () => {
    const s = makeSession({ targetText: 'typing' });
    typeSteps(s, stepsA.slice(0, 1));
    const snap = s.snapshotState();
    const other = makeSession({ targetText: 'other!', createdAtMs: 5000 });
    expect(() => other.restoreState(snap, 5000)).toThrow(/does not match/);
  });

  it('completed sessions cannot be snapshotted', () => {
    const s = makeSession();
    typeSteps(s, [{ timeMs: 0, buffer: 'cat' }]);
    s.finish(0);
    expect(() => s.snapshotState()).toThrow(/cannot snapshot/);
  });
});

describe('alignment (TS-ENGINE-001 §15.1)', () => {
  it('omission: target "cat", final "ct" → correct 2, accuracy 100, completion 66.6', () => {
    const s = makeSession();
    typeSteps(s, [
      { timeMs: 0, buffer: 'c' },
      { timeMs: 100, buffer: 'ct' },
    ]);
    const r = s.finish(100);
    expect(r.correctFinalGraphemes).toBe(2);
    expect(r.finalAccuracy).toBe(100);
    expect(r.completion).toBeCloseTo((2 / 3) * 100, 10);
    expect(r.errors.deletions).toBe(1);
  });

  it('insertion in middle aligns as insertion, not a cascade of substitutions', () => {
    const s = makeSession({ targetText: 'typing' });
    typeSteps(s, [{ timeMs: 0, buffer: 'tyxping' }]);
    const r = s.finish(0);
    expect(r.correctFinalGraphemes).toBe(6);
    expect(r.errors.insertions).toBe(1);
    expect(r.errors.substitutions).toBe(0);
  });
});

describe('configurable active-gap cap (TS-BUILD-001 Slice E)', () => {
  it('default cap is the 5,000 ms policy and is recorded on the result', () => {
    const s = makeSession({ targetText: 'ab' });
    typeSteps(s, [
      { timeMs: 0, buffer: 'a' },
      { timeMs: 8000, buffer: 'ab' },
    ]);
    const r = s.finish(8000);
    expect(r.activeGapCapMs).toBe(5000);
    expect(r.activeDurationMs).toBe(5000);
    expect(r.idleExcludedDurationMs).toBe(3000);
  });

  it('custom cap applies to timing and is recorded (validation override)', () => {
    const s = makeSession({ targetText: 'ab', activeGapCapMs: 1000 });
    typeSteps(s, [
      { timeMs: 0, buffer: 'a' },
      { timeMs: 4000, buffer: 'ab' },
    ]);
    const r = s.finish(4000);
    expect(r.activeGapCapMs).toBe(1000);
    expect(r.activeDurationMs).toBe(1000);
    expect(r.idleExcludedDurationMs).toBe(3000);
  });

  it('invalid cap rejected at construction', () => {
    expect(() => makeSession({ activeGapCapMs: -1 })).toThrow(RangeError);
    expect(() => makeSession({ activeGapCapMs: Number.NaN })).toThrow(RangeError);
  });

  it('checkpoint carries the cap and restore rejects a mismatched cap', () => {
    const s = makeSession({ targetText: 'ab', activeGapCapMs: 1000 });
    typeSteps(s, [{ timeMs: 0, buffer: 'a' }]);
    const snap = s.snapshotState();
    expect(snap.activeGapCapMs).toBe(1000);
    const restored = makeSession({ targetText: 'ab', activeGapCapMs: 1000, createdAtMs: 9000 });
    restored.restoreState(snap, 9000);
    expect(restored.getBufferText()).toBe('a');
    const mismatched = makeSession({ targetText: 'ab', activeGapCapMs: 5000, createdAtMs: 9000 });
    expect(() => mismatched.restoreState(snap, 9000)).toThrow(/does not match/);
  });
});

describe('diffGraphemes', () => {
  it('pure insertion at end', () => {
    const d = diffGraphemes(['c', 'a'], ['c', 'a', 't']);
    expect(d).toEqual({ startGraphemeIndex: 2, deletedGraphemes: [], insertedGraphemes: ['t'] });
  });
  it('backspace of a multi-codepoint grapheme removes exactly 1 grapheme', () => {
    const before = bundledSegmenter.segment('a👨‍👩‍👧‍👦');
    const after = bundledSegmenter.segment('a');
    const d = diffGraphemes(before, after);
    expect(d.deletedGraphemes).toHaveLength(1);
    expect(d.insertedGraphemes).toHaveLength(0);
  });
  it('replacement in middle', () => {
    const d = diffGraphemes(['c', 'x', 't'], ['c', 'a', 't']);
    expect(d.startGraphemeIndex).toBe(1);
    expect(d.deletedGraphemes).toEqual(['x']);
    expect(d.insertedGraphemes).toEqual(['a']);
  });
});
