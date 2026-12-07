/**
 * PV-001/PV-002: diagnostic exports contain no raw typed text, even if a
 * record object somehow carries text-bearing fields (whitelist redaction).
 */
import { describe, expect, it } from 'vitest';
import type { MeasurementResult } from '@typeshii/engine';
import {
  buildDiagnosticExport,
  redactRecord,
  serializeDiagnosticExport,
  type HarnessTimelineRecord,
} from './diagnostics';

const SECRET = 'SECRET-TYPED-TEXT-XYZ';

function fakeResult(): MeasurementResult {
  return {
    sessionId: 'harness-test',
    taskId: 'FIXTURE-BASIC',
    taskVersion: '1',
    passageId: 'FIXTURE-BASIC',
    passageVersion: '1',
    measurementPolicyVersion: 'typeshii-measure-v1.0.0',
    segmentationVersion: 'unicode-17.0.0+uax29-rev47+unicode-segmenter@0.17.3',
    comparisonNormalisation: 'nfc-per-grapheme-v1',
    comparisonMode: 'prose',
    pastePolicy: 'paste_excluded',
    editingMode: 'sequential',
    state: 'completed',
    wallDurationMs: 1000,
    activeDurationMs: 1000,
    pausedDurationMs: 0,
    idleExcludedDurationMs: 0,
    activeGapCapMs: 5000,
    targetGraphemes: 3,
    insertedGraphemes: 3,
    totalCommittedInsertedGraphemes: 3,
    pasteInsertedGraphemes: 0,
    pasteAttempts: 0,
    correctFinalGraphemes: 3,
    finalEnteredGraphemes: 3,
    rawWpm: 36,
    netWpm: 36,
    rawCpm: 180,
    netCpm: 180,
    firstAttemptAccuracy: 100,
    finalAccuracy: 100,
    completion: 100,
    firstAttempt: { available: true, attemptedPositions: 3, correctPositions: 3 },
    errors: {
      substitutions: 0,
      insertions: 0,
      deletions: 0,
      correctedErrors: 0,
      editedOutGraphemes: 0,
      replacementCount: 0,
      overrunGraphemes: 0,
    },
    timing: {
      wallDurationMs: 1000,
      activeDurationMs: 1000,
      pausedDurationMs: 0,
      idleExcludedDurationMs: 0,
      rhythmIntervalCount: 2,
      medianIntervalMs: 500,
      coefficientOfVariation: 0,
      pauseCount: 0,
    },
    validity: 'valid',
    comparability: 'comparable',
    flags: [],
  } as MeasurementResult;
}

describe('diagnostic export redaction (PV-002)', () => {
  it('whitelist strips text-bearing fields and key codes from records', () => {
    const poisoned = [
      {
        recordKind: 'transaction',
        seq: 1,
        timeMs: 0,
        kind: 'text_insert',
        inputType: 'insertText',
        beforeGraphemeCount: 0,
        afterGraphemeCount: 1,
        deletedGraphemeCount: 0,
        insertedGraphemeCount: 1,
        pasteGraphemeCount: 0,
        composing: false,
        metadataDegraded: false,
        applied: true,
        // Poison fields a future/foreign record might carry:
        data: SECRET,
        text: SECRET,
        value: SECRET,
      },
      {
        recordKind: 'raw-event',
        seq: 1,
        timeMs: 0,
        type: 'keydown',
        code: 'KeyS',
        keyCategory: 'printable',
        key: SECRET,
        data: SECRET,
      },
    ] as unknown as HarnessTimelineRecord[];

    const exported = buildDiagnosticExport({
      generatedAtIso: '2026-12-07T00:00:00.000Z',
      environment: {
        userAgent: 'test-agent',
        language: 'en',
        viewport: { width: 800, height: 600 },
      },
      config: {
        fixtureId: 'FIXTURE-BASIC',
        taskId: 'FIXTURE-BASIC',
        comparisonMode: 'prose',
        pastePolicy: 'paste_excluded',
        editingMode: 'sequential',
        activeGapCapMs: 5000,
        measurementPolicyVersion: 'typeshii-measure-v1.0.0',
        segmentationVersion: 'unicode-17.0.0+uax29-rev47+unicode-segmenter@0.17.3',
      },
      records: poisoned,
      result: fakeResult(),
    });

    const serialized = JSON.stringify(exported);
    expect(serialized).not.toContain(SECRET);
    expect(serialized).not.toContain('KeyS'); // code dropped in export
    expect(exported.redacted).toBe(true);
    expect(exported.recordCounts).toEqual({ total: 2, transactions: 1, rawEvents: 1 });
    const raw = exported.timeline[1]!;
    expect(raw.recordKind).toBe('raw-event');
    expect(raw).not.toHaveProperty('code');
    expect(raw).not.toHaveProperty('key');
  });

  it('serializeDiagnosticExport produces parseable JSON with the result', () => {
    const json = serializeDiagnosticExport({
      generatedAtIso: '2026-12-07T00:00:00.000Z',
      environment: { userAgent: 'ua', language: 'en', viewport: { width: 1, height: 1 } },
      config: {
        fixtureId: 'F',
        taskId: 'F',
        comparisonMode: 'exact',
        pastePolicy: 'paste_blocked',
        editingMode: 'free',
        activeGapCapMs: 1000,
        measurementPolicyVersion: 'typeshii-measure-v1.0.0',
        segmentationVersion: 's',
      },
      records: [],
      result: fakeResult(),
    });
    const parsed = JSON.parse(json) as { result: MeasurementResult; milestone: string };
    expect(parsed.milestone).toBe('TS-BUILD-001');
    expect(parsed.result.netWpm).toBe(36);
    expect(parsed.result.activeGapCapMs).toBe(5000);
  });

  it('redactRecord keeps counts/selection and drops unknown fields', () => {
    const record = {
      recordKind: 'transaction',
      seq: 7,
      timeMs: 42,
      kind: 'text_delete_backward',
      inputType: 'deleteContentBackward',
      beforeGraphemeCount: 2,
      afterGraphemeCount: 1,
      deletedGraphemeCount: 1,
      insertedGraphemeCount: 0,
      pasteGraphemeCount: 0,
      selectionBefore: { start: 2, end: 2 },
      selectionAfter: { start: 1, end: 1 },
      composing: false,
      metadataDegraded: true,
      applied: true,
      somethingExtra: SECRET,
    } as unknown as HarnessTimelineRecord;
    const redacted = redactRecord(record);
    expect(redacted).toMatchObject({
      recordKind: 'transaction',
      seq: 7,
      deletedGraphemeCount: 1,
      selectionAfter: { start: 1, end: 1 },
    });
    expect(JSON.stringify(redacted)).not.toContain(SECRET);
  });

  it('TS-BUILD-002-E: nested poison inside selection and result cannot survive export', () => {
    const poisonedSelection = {
      recordKind: 'transaction',
      seq: 9,
      timeMs: 99,
      kind: 'text_insert',
      inputType: 'insertText',
      beforeGraphemeCount: 0,
      afterGraphemeCount: 1,
      deletedGraphemeCount: 0,
      insertedGraphemeCount: 1,
      pasteGraphemeCount: 0,
      selectionBefore: { start: 0, end: 0, text: SECRET, nested: { data: SECRET } },
      selectionAfter: { start: 1, end: 1, bufferText: SECRET },
      composing: false,
      metadataDegraded: false,
      applied: true,
    } as unknown as HarnessTimelineRecord;

    const poisonedResult = {
      ...fakeResult(),
      // Foreign fields smuggled into the result slot:
      typedText: SECRET,
      errors: { ...fakeResult().errors, data: SECRET },
      firstAttempt: { ...fakeResult().firstAttempt, value: SECRET },
    } as unknown as MeasurementResult;

    const exported = buildDiagnosticExport({
      generatedAtIso: '2026-12-07T00:00:00.000Z',
      environment: { userAgent: 'ua', language: 'en', viewport: { width: 1, height: 1 } },
      config: {
        fixtureId: 'F',
        taskId: 'F',
        comparisonMode: 'exact',
        pastePolicy: 'paste_excluded',
        editingMode: 'sequential',
        activeGapCapMs: 5000,
        measurementPolicyVersion: 'typeshii-measure-v1.0.0',
        segmentationVersion: 's',
      },
      records: [poisonedSelection],
      result: poisonedResult,
    });

    const serialized = JSON.stringify(exported);
    expect(serialized).not.toContain(SECRET);
    // Legitimate fields survive intact.
    expect(exported.result?.netWpm).toBe(36);
    expect(exported.timeline[0]).toMatchObject({
      selectionBefore: { start: 0, end: 0 },
      selectionAfter: { start: 1, end: 1 },
    });
    expect(exported.timeline[0]).not.toHaveProperty('selectionBefore.text');
  });
});
