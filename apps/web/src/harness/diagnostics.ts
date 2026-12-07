/**
 * TS-BUILD-001 harness diagnostics: redacted export (Slice F, PV-001/PV-002).
 *
 * The adapter telemetry already carries counts/metadata only by
 * construction. This module adds a second, whitelist-based line of defence:
 * export records are rebuilt field-by-field, so even if a future record
 * gains a text-bearing field it cannot reach the export. In particular the
 * raw-event `code` (physical key position, locally useful in the harness)
 * is **dropped** from exports because on a known layout a code sequence can
 * reconstruct typed text.
 */
import type {
  MeasurementResult,
  RawDiagnosticEvent,
  SelectionSnapshot,
  TransactionDiagnostic,
} from '@typeshii/engine';

export type HarnessTimelineRecord = RawDiagnosticEvent | TransactionDiagnostic;

export interface DiagnosticExportConfig {
  fixtureId: string;
  taskId: string;
  comparisonMode: string;
  pastePolicy: string;
  editingMode: string;
  activeGapCapMs: number;
  measurementPolicyVersion: string;
  segmentationVersion: string;
}

export interface DiagnosticExportEnvironment {
  userAgent: string;
  language: string;
  platform?: string;
  viewport: { width: number; height: number };
}

export interface DiagnosticExportInput {
  generatedAtIso: string;
  environment: DiagnosticExportEnvironment;
  config: DiagnosticExportConfig;
  sessionState?: string;
  records: HarnessTimelineRecord[];
  result: MeasurementResult | null;
  /** Records dropped from the in-memory timeline cap (honest truncation). */
  truncatedRecordCount?: number;
}

export interface RedactedTransactionRecord {
  recordKind: 'transaction';
  seq: number;
  timeMs: number;
  kind: string;
  inputType: string | null;
  beforeGraphemeCount: number;
  afterGraphemeCount: number;
  deletedGraphemeCount: number;
  insertedGraphemeCount: number;
  pasteGraphemeCount: number;
  selectionBefore?: SelectionSnapshot;
  selectionAfter?: SelectionSnapshot;
  composing: boolean;
  metadataDegraded: boolean;
  applied: boolean;
  rejectReason?: string;
}

export interface RedactedRawEventRecord {
  recordKind: 'raw-event';
  seq: number;
  timeMs: number;
  type: string;
  inputType?: string | null;
  isComposing?: boolean;
  cancelable?: boolean;
  dataGraphemeCount?: number;
  selectionBefore?: SelectionSnapshot;
  selectionAfter?: SelectionSnapshot;
  keyCategory?: string;
  pasteBlockedByPolicy?: boolean;
  visibilityState?: string;
}

export type RedactedTimelineRecord = RedactedTransactionRecord | RedactedRawEventRecord;

/**
 * Field-level selection whitelisting (TS-BUILD-002-E): selection objects are
 * rebuilt, never passed through — a poisoned nested field (e.g. a stray
 * `text` property) cannot survive into an export.
 */
function sanitizeSelection(
  sel: SelectionSnapshot | undefined,
): SelectionSnapshot | undefined {
  if (!sel || typeof sel !== 'object') return undefined;
  const start = Number.isFinite(sel.start) ? sel.start : -1;
  const end = Number.isFinite(sel.end) ? sel.end : -1;
  return {
    start,
    end,
    direction: typeof sel.direction === 'string' ? sel.direction : undefined,
  };
}

/**
 * Defensive deep-strip for the exported result copy: MeasurementResult has
 * no text-bearing fields by construction, but if a foreign object is cast
 * into that slot its text keys must still not reach the export.
 */
const TEXT_BEARING_KEYS = new Set([
  'data',
  'text',
  'value',
  'buffertext',
  'typedtext',
  'insertedtext',
  'deletedtext',
  'rawtext',
  'pasteText',
  'key',
  'code',
]);

function stripTextKeys(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(stripTextKeys);
  if (value !== null && typeof value === 'object') {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      if (TEXT_BEARING_KEYS.has(k.toLowerCase())) continue;
      out[k] = stripTextKeys(v);
    }
    return out;
  }
  return value;
}

/** Whitelist-redact one record. Unknown/extra fields never survive. */
export function redactRecord(record: HarnessTimelineRecord): RedactedTimelineRecord {
  if (record.recordKind === 'transaction') {
    const r: TransactionDiagnostic = record;
    return {
      recordKind: 'transaction',
      seq: r.seq,
      timeMs: r.timeMs,
      kind: r.kind,
      inputType: r.inputType,
      beforeGraphemeCount: r.beforeGraphemeCount,
      afterGraphemeCount: r.afterGraphemeCount,
      deletedGraphemeCount: r.deletedGraphemeCount,
      insertedGraphemeCount: r.insertedGraphemeCount,
      pasteGraphemeCount: r.pasteGraphemeCount,
      selectionBefore: sanitizeSelection(r.selectionBefore),
      selectionAfter: sanitizeSelection(r.selectionAfter),
      composing: r.composing,
      metadataDegraded: r.metadataDegraded,
      applied: r.applied,
      rejectReason: r.rejectReason,
    };
  }
  const r: RawDiagnosticEvent = record;
  return {
    recordKind: 'raw-event',
    seq: r.seq,
    timeMs: r.timeMs,
    type: r.type,
    inputType: r.inputType,
    isComposing: r.isComposing,
    cancelable: r.cancelable,
    dataGraphemeCount: r.dataGraphemeCount,
    selectionBefore: sanitizeSelection(r.selectionBefore),
    selectionAfter: sanitizeSelection(r.selectionAfter),
    // NOTE: r.code intentionally dropped (reconstructable key positions).
    keyCategory: r.keyCategory,
    pasteBlockedByPolicy: r.pasteBlockedByPolicy,
    visibilityState: r.visibilityState,
  };
}

export interface DiagnosticExport {
  exportVersion: 1;
  milestone: 'TS-BUILD-001';
  redacted: true;
  generatedAtIso: string;
  environment: DiagnosticExportEnvironment;
  config: DiagnosticExportConfig;
  sessionState?: string;
  result: MeasurementResult | null;
  recordCounts: { total: number; transactions: number; rawEvents: number };
  truncatedRecordCount: number;
  timeline: RedactedTimelineRecord[];
}

export function buildDiagnosticExport(input: DiagnosticExportInput): DiagnosticExport {
  const timeline = input.records.map(redactRecord);
  return {
    exportVersion: 1,
    milestone: 'TS-BUILD-001',
    redacted: true,
    generatedAtIso: input.generatedAtIso,
    environment: input.environment,
    config: input.config,
    sessionState: input.sessionState,
    // MeasurementResult contains metrics/counts/versions only by construction
    // (no typed-text field exists on the type). Pass through a deep copy so
    // later mutation of the live result cannot alter an exported snapshot.
    result: input.result
      ? (stripTextKeys(
          JSON.parse(JSON.stringify(input.result)),
        ) as MeasurementResult)
      : null,
    recordCounts: {
      total: timeline.length,
      transactions: timeline.filter((r) => r.recordKind === 'transaction').length,
      rawEvents: timeline.filter((r) => r.recordKind === 'raw-event').length,
    },
    truncatedRecordCount: input.truncatedRecordCount ?? 0,
    timeline,
  };
}

export function serializeDiagnosticExport(input: DiagnosticExportInput): string {
  return JSON.stringify(buildDiagnosticExport(input), null, 2);
}
