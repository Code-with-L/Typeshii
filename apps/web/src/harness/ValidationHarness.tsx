/**
 * TS-BUILD-001 — Typing Engine Validation Harness (developer tool).
 *
 * Proves the canonical engine against real browser editing:
 * native uncontrolled <textarea> (React never rewrites its value),
 * adapter telemetry timeline (counts/metadata only), fixture/scenario
 * controls, pause/finish, quality flags and a redacted diagnostic export.
 * Synthetic fixtures only; nothing is uploaded; no network per keystroke.
 *
 * This is intentionally NOT learner-facing polish (FIRST_BUILD_MILESTONE §2).
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  attachTextareaAdapter,
  MEASUREMENT_POLICY_VERSION,
  SEGMENTATION_VERSION,
  TypingSession,
  type EditingMode,
  type LiveSnapshot,
  type MeasurementResult,
  type PastePolicy,
} from '@typeshii/engine';
import { fmtDuration, fmtPercent, fmtWpm } from '../format';
import {
  serializeDiagnosticExport,
  type HarnessTimelineRecord,
} from './diagnostics';
import { HARNESS_FIXTURES } from './fixtures';

type Phase = 'ready' | 'active' | 'paused' | 'done';

interface RunConfig {
  fixtureId: string;
  pastePolicy: PastePolicy;
  editingMode: EditingMode;
  activeGapCapMs: number;
}

const MAX_RETAINED_RECORDS = 2000;
const MAX_RENDERED_RECORDS = 200;

function summariseRecord(record: HarnessTimelineRecord): string {
  if (record.recordKind === 'transaction') {
    const sel = (s?: { start: number; end: number }) => (s ? `${s.start}–${s.end}` : '—');
    return [
      `#${record.seq} txn ${record.kind}`,
      record.inputType ?? 'no-input-type',
      `ins ${record.insertedGraphemeCount} del ${record.deletedGraphemeCount} paste ${record.pasteGraphemeCount}`,
      `${record.beforeGraphemeCount}→${record.afterGraphemeCount} graphemes`,
      `sel ${sel(record.selectionBefore)}→${sel(record.selectionAfter)}`,
      record.metadataDegraded ? 'DEGRADED' : '',
      record.applied ? '' : `REJECTED(${record.rejectReason ?? '?'})`,
    ]
      .filter(Boolean)
      .join(' · ');
  }
  const parts = [
    `#${record.seq} ${record.type}`,
    record.inputType ?? '',
    record.code ? `code=${record.code}` : '',
    record.keyCategory ?? '',
    record.dataGraphemeCount !== undefined ? `data=${record.dataGraphemeCount}g` : '',
    record.pasteBlockedByPolicy ? 'PASTE-BLOCKED' : '',
    record.visibilityState ?? '',
  ].filter(Boolean);
  return parts.join(' · ');
}

export function ValidationHarness() {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const recordsRef = useRef<HarnessTimelineRecord[]>([]);
  const totalRecordsRef = useRef(0);
  const phaseRef = useRef<Phase>('ready');

  const [runConfig, setRunConfig] = useState<RunConfig>({
    fixtureId: HARNESS_FIXTURES[0]!.id,
    pastePolicy: 'paste_excluded',
    editingMode: 'sequential',
    activeGapCapMs: 5000,
  });
  const [attempt, setAttempt] = useState(0);
  const [phase, setPhaseState] = useState<Phase>('ready');
  const [result, setResult] = useState<MeasurementResult | null>(null);
  const [timeline, setTimeline] = useState<HarnessTimelineRecord[]>([]);
  const [selection, setSelection] = useState<{ start: number; end: number } | null>(null);

  const fixture = useMemo(
    () => HARNESS_FIXTURES.find((f) => f.id === runConfig.fixtureId) ?? HARNESS_FIXTURES[0]!,
    [runConfig.fixtureId],
  );

  // (Re)created only at explicit run boundaries (attempt/config change while
  // ready). The textarea is never rewritten per keystroke — sessions are
  // recreated on Reset, not during typing.
  const activeSession = useMemo<TypingSession>(
    () =>
      new TypingSession({
        sessionId: `harness-${attempt}`,
        taskId: fixture.id,
        taskVersion: '1',
        passageId: fixture.id,
        passageVersion: '1',
        targetText: fixture.targetText,
        comparisonMode: fixture.comparisonMode,
        pastePolicy: runConfig.pastePolicy,
        editingMode: runConfig.editingMode,
        activeGapCapMs: runConfig.activeGapCapMs,
        createdAtMs: performance.now(),
      }),
    // fixture identity is stable (array element); primitives guard re-creation.
    [attempt, fixture, runConfig.pastePolicy, runConfig.editingMode, runConfig.activeGapCapMs],
  );
  const sessionRef = useRef(activeSession);
  useEffect(() => {
    sessionRef.current = activeSession;
  }, [activeSession]);
  const [snapshot, setSnapshot] = useState<LiveSnapshot>(() => activeSession.snapshotLive());

  const setPhase = useCallback((next: Phase) => {
    phaseRef.current = next;
    setPhaseState(next);
  }, []);

  const flushTimeline = useCallback(() => {
    setTimeline(recordsRef.current.slice(-MAX_RENDERED_RECORDS));
    setSnapshot(sessionRef.current.snapshotLive());
    const el = textareaRef.current;
    if (el && el.selectionStart !== null && el.selectionEnd !== null) {
      setSelection({ start: el.selectionStart, end: el.selectionEnd });
    }
  }, []);

  useEffect(() => {
    const textarea = textareaRef.current;
    if (!textarea) return;
    const current = activeSession;
    const handle = attachTextareaAdapter(textarea, current, {
      now: () => performance.now(),
      sequential: runConfig.editingMode === 'sequential',
      onTransaction: () => setSnapshot(current.snapshotLive()),
      onTransactionDiagnostic: (e) => {
        recordsRef.current.push(e);
        totalRecordsRef.current++;
        if (recordsRef.current.length > MAX_RETAINED_RECORDS) {
          recordsRef.current.splice(0, recordsRef.current.length - MAX_RETAINED_RECORDS);
        }
      },
      onRawDiagnosticEvent: (e) => {
        recordsRef.current.push(e);
        totalRecordsRef.current++;
        if (recordsRef.current.length > MAX_RETAINED_RECORDS) {
          recordsRef.current.splice(0, recordsRef.current.length - MAX_RETAINED_RECORDS);
        }
      },
      onAutoPause: () => {
        if (phaseRef.current === 'active') {
          setPhase('paused');
          flushTimeline();
        }
      },
    });
    setSnapshot(current.snapshotLive());
    return () => handle.detach();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeSession]);

  useEffect(() => {
    if (phase !== 'active' && phase !== 'paused') return;
    const id = window.setInterval(flushTimeline, 250);
    return () => window.clearInterval(id);
  }, [phase, flushTimeline]);

  function resetRun(next?: Partial<RunConfig>) {
    if (textareaRef.current) textareaRef.current.value = ''; // explicit boundary only
    recordsRef.current = [];
    totalRecordsRef.current = 0;
    setTimeline([]);
    setResult(null);
    setSnapshot(activeSession.snapshotLive());
    setPhase('ready');
    if (next) setRunConfig((prev) => ({ ...prev, ...next }));
    setAttempt((a) => a + 1);
  }

  function start() {
    activeSession.markReady(performance.now());
    setPhase('active');
    requestAnimationFrame(() => textareaRef.current?.focus());
  }

  function pause() {
    activeSession.pause('explicit', performance.now());
    setPhase('paused');
    flushTimeline();
  }

  function resume() {
    activeSession.resume(performance.now());
    setPhase('active');
    flushTimeline();
    requestAnimationFrame(() => {
      const el = textareaRef.current;
      if (el) {
        el.focus();
        if (runConfig.editingMode === 'sequential') {
          const end = el.value.length;
          el.setSelectionRange(end, end);
        }
      }
    });
  }

  function finish() {
    const r = activeSession.finish(performance.now());
    setResult(r);
    setPhase('done');
    setSnapshot(activeSession.snapshotLive());
    flushTimeline();
  }

  function exportDiagnostics() {
    flushTimeline();
    const json = serializeDiagnosticExport({
      generatedAtIso: new Date().toISOString(),
      environment: {
        userAgent: typeof navigator !== 'undefined' ? navigator.userAgent : 'unknown',
        language: typeof navigator !== 'undefined' ? navigator.language : 'unknown',
        platform: typeof navigator !== 'undefined' ? navigator.platform : undefined,
        viewport: { width: window.innerWidth, height: window.innerHeight },
      },
      config: {
        fixtureId: fixture.id,
        taskId: fixture.id,
        comparisonMode: fixture.comparisonMode,
        pastePolicy: runConfig.pastePolicy,
        editingMode: runConfig.editingMode,
        activeGapCapMs: runConfig.activeGapCapMs,
        measurementPolicyVersion: MEASUREMENT_POLICY_VERSION,
        segmentationVersion: SEGMENTATION_VERSION,
      },
      sessionState: result?.state ?? phase,
      records: recordsRef.current,
      result,
      truncatedRecordCount: Math.max(
        0,
        totalRecordsRef.current - recordsRef.current.length,
      ),
    });
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'typeshii-harness-diagnostics.json';
    a.click();
    URL.revokeObjectURL(url);
  }

  const controlsDisabled = phase !== 'ready';
  const truncated = Math.max(0, totalRecordsRef.current - timeline.length);

  return (
    <section className="harness" aria-label="Typing engine validation harness" data-testid="harness">
      <p className="eyebrow">TS-BUILD-001 · Developer validation harness</p>
      <h1>Typing engine validation harness</h1>
      <p className="lede">
        Synthetic fixtures only. The textarea is native and uncontrolled —
        React never rewrites its value. The timeline shows counts and
        metadata only; exports are redacted and nothing is uploaded.
      </p>

      <div className="panel harness-controls">
        <label>
          Fixture
          <select
            aria-label="Test fixture"
            value={runConfig.fixtureId}
            disabled={controlsDisabled}
            onChange={(e) => resetRun({ fixtureId: e.target.value })}
          >
            {HARNESS_FIXTURES.map((f) => (
              <option key={f.id} value={f.id}>
                {f.label} ({f.id})
              </option>
            ))}
          </select>
        </label>
        <label>
          Paste policy
          <select
            aria-label="Paste policy"
            value={runConfig.pastePolicy}
            disabled={controlsDisabled}
            onChange={(e) => resetRun({ pastePolicy: e.target.value as PastePolicy })}
          >
            <option value="paste_excluded">paste_excluded</option>
            <option value="paste_blocked">paste_blocked</option>
            <option value="paste_allowed">paste_allowed</option>
          </select>
        </label>
        <label>
          Editing mode
          <select
            aria-label="Editing mode"
            value={runConfig.editingMode}
            disabled={controlsDisabled}
            onChange={(e) => resetRun({ editingMode: e.target.value as EditingMode })}
          >
            <option value="sequential">sequential (scored)</option>
            <option value="free">free</option>
          </select>
        </label>
        <label>
          Idle-gap cap (test control)
          <select
            aria-label="Idle gap cap milliseconds"
            value={String(runConfig.activeGapCapMs)}
            disabled={controlsDisabled}
            onChange={(e) => resetRun({ activeGapCapMs: Number(e.target.value) })}
          >
            <option value="5000">5000 ms (spec policy)</option>
            <option value="1000">1000 ms (override)</option>
            <option value="500">500 ms (override)</option>
          </select>
        </label>
      </div>
      {runConfig.activeGapCapMs !== 5000 && (
        <p className="notice notice-warn" role="status">
          Idle-cap override (<strong>{runConfig.activeGapCapMs} ms</strong>) is a
          test-only deviation from the 5,000 ms policy. It is recorded on the
          result; such results are not comparable with policy sessions.
        </p>
      )}

      <div className="button-row harness-actions">
        {phase === 'ready' && (
          <button type="button" className="btn btn-primary" onClick={start}>
            Start session
          </button>
        )}
        {phase === 'active' && (
          <button type="button" className="btn" onClick={pause}>
            Pause
          </button>
        )}
        {phase === 'paused' && (
          <button type="button" className="btn btn-primary" onClick={resume}>
            Resume
          </button>
        )}
        {(phase === 'active' || phase === 'paused') && (
          <button type="button" className="btn" onClick={finish}>
            Finish &amp; score
          </button>
        )}
        <button type="button" className="btn btn-ghost" onClick={() => resetRun()}>
          Reset run
        </button>
        <button type="button" className="btn btn-ghost" onClick={exportDiagnostics}>
          Export redacted diagnostics (JSON)
        </button>
      </div>

      <p className="harness-status" role="status">
        State: <strong>{snapshot.state}</strong> · phase {phase} · active{' '}
        {fmtDuration(snapshot.activeDurationMs)} · buffer{' '}
        {snapshot.bufferGraphemes.length} graphemes · inserted{' '}
        {snapshot.insertedGraphemes} · selection{' '}
        {selection ? `${selection.start}–${selection.end}` : '—'}
      </p>

      <div className="panel">
        <h3>
          Target — {fixture.id} <span className="muted">({fixture.matrixRef})</span>
        </h3>
        <p className="muted">{fixture.description}</p>
        <p className="harness-target">{fixture.targetText}</p>
        <label className="harness-textarea-label" htmlFor="harness-textarea">
          Textarea (native, uncontrolled)
        </label>
        <textarea
          id="harness-textarea"
          data-testid="harness-textarea"
          ref={textareaRef}
          className="harness-textarea"
          rows={5}
          disabled={phase !== 'active'}
          autoCapitalize="none"
          autoCorrect="off"
          autoComplete="off"
          spellCheck={false}
          aria-label="Harness typing area"
        />
      </div>

      {result && (
        <div className="panel" aria-label="Measurement result">
          <h3>Measurement (policy {result.measurementPolicyVersion})</h3>
          <dl className="metric-strip">
            <div><dt>Raw wpm</dt><dd>{fmtWpm(result.rawWpm)}</dd></div>
            <div><dt>Net wpm</dt><dd>{fmtWpm(result.netWpm)}</dd></div>
            <div><dt>Raw cpm</dt><dd>{fmtWpm(result.rawCpm)}</dd></div>
            <div><dt>Net cpm</dt><dd>{fmtWpm(result.netCpm)}</dd></div>
            <div><dt>First-try acc.</dt><dd>{fmtPercent(result.firstAttemptAccuracy)}</dd></div>
            <div><dt>Final acc.</dt><dd>{fmtPercent(result.finalAccuracy)}</dd></div>
            <div><dt>Completion</dt><dd>{fmtPercent(result.completion)}</dd></div>
            <div><dt>Active</dt><dd>{fmtDuration(result.activeDurationMs)}</dd></div>
          </dl>
          <p className="muted">
            validity {result.validity} · comparability {result.comparability} · idle cap{' '}
            {result.activeGapCapMs} ms · segmentation {result.segmentationVersion}
          </p>
          {result.flags.length > 0 && (
            <p>
              Flags: <code>{result.flags.join(', ')}</code>
            </p>
          )}
        </div>
      )}

      <div className="panel">
        <h3>Timeline (latest {MAX_RENDERED_RECORDS} of {totalRecordsRef.current} records)</h3>
        {truncated > 0 && (
          <p className="muted">
            Showing the most recent {timeline.length} records; {truncated} earlier
            records are retained only up to the export cap and counted as truncated.
          </p>
        )}
        {timeline.length === 0 ? (
          <p className="muted">No events yet — start a session and type.</p>
        ) : (
          <ol className="harness-timeline" aria-label="Redacted event timeline">
            {timeline.map((record, i) => (
              <li key={`${record.recordKind}-${record.seq}-${i}`}>
                <code>{summariseRecord(record)}</code>
              </li>
            ))}
          </ol>
        )}
      </div>
    </section>
  );
}
