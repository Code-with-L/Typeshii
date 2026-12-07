/**
 * The typing workspace (SCREEN_SPECIFICATIONS / UX_DESIGN_SYSTEM).
 *
 * The passage is rendered per grapheme; a transparent native <textarea>
 * overlays it with identical font metrics and owns the caret. The textarea
 * buffer is the source of truth; the canonical engine (packages/engine)
 * reconciles every committed transaction and computes all metrics.
 * Nothing is sent over a network per keystroke — nothing is sent at all.
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  attachTextareaAdapter,
  bundledSegmenter,
  computeSpeedMetrics,
  percent,
  prepareForComparison,
  TypingSession,
  type LiveSnapshot,
  type MeasurementResult,
} from '@typeshii/engine';
import type { ContentTask } from '../content';
import { fmtDuration, fmtPercent, fmtWpm } from '../format';
import {
  deleteCheckpoint,
  loadCheckpoint,
  saveCheckpoint,
  type Prefs,
  type StoredCheckpoint,
} from '../storage';
import { VirtualKeyboard } from './VirtualKeyboard';

type Phase = 'ready' | 'typing' | 'paused';

interface Props {
  task: ContentTask;
  prefs: Prefs;
  onComplete: (result: MeasurementResult) => void;
  onExit: () => void;
  /**
   * Dashboard quick-test: begin typing immediately once any recoverable
   * checkpoint question is resolved (never bypasses a restore prompt).
   */
  autoStart?: boolean;
}

export function TypingWorkspace({ task, prefs, onComplete, onExit, autoStart }: Props) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const finishedRef = useRef(false);
  const phaseRef = useRef<Phase>('ready');
  const adapterHandleRef = useRef<{ syncValue(v: string): void } | null>(null);
  const lastCheckpointSaveRef = useRef(0);
  const [phase, setPhaseState] = useState<Phase>('ready');
  const [restoreCheckpointData, setRestoreCheckpointData] = useState<StoredCheckpoint | null>(null);
  const [checkpointChecked, setCheckpointChecked] = useState(false);
  const setPhase = (p: Phase) => {
    phaseRef.current = p;
    setPhaseState(p);
  };
  const [confirmExit, setConfirmExit] = useState(false);

  const [session] = useState(
    () =>
      new TypingSession({
        sessionId: `guest-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`,
        taskId: task.id,
        taskVersion: String(task.version),
        passageId: task.id,
        passageVersion: String(task.version),
        targetText: task.targetText,
        comparisonMode: task.comparisonMode,
        pastePolicy: task.pastePolicy,
        editingMode: 'sequential',
        createdAtMs: performance.now(),
        minActiveDurationMs: task.minActiveDurationMs ?? 0,
      }),
  );
  const [snapshot, setSnapshot] = useState<LiveSnapshot>(() => session.snapshotLive());
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  const targetGraphemes = useMemo(
    () =>
      bundledSegmenter.segment(
        prepareForComparison(task.targetText, task.comparisonMode),
      ),
    [task],
  );

  // --- Checkpoint recovery (Phase 4) -------------------------------------
  // Save engine snapshots (throttled) so an interrupted attempt can be
  // restored with counts/timing intact. See TypingSession.restoreState.
  function saveCheckpointNow() {
    if (session.getBufferGraphemes().length === 0) return;
    try {
      const snapshot = session.snapshotState();
      void saveCheckpoint({
        id: task.id,
        taskId: task.id,
        savedAtIso: new Date().toISOString(),
        snapshot,
      });
    } catch {
      /* completed/abandoned sessions have nothing to checkpoint */
    }
  }

  function maybeSaveCheckpoint() {
    const nowMs = Date.now();
    if (nowMs - lastCheckpointSaveRef.current < 750) return;
    lastCheckpointSaveRef.current = nowMs;
    saveCheckpointNow();
  }

  useEffect(() => {
    let alive = true;
    void loadCheckpoint(task.id)
      .then((cp) => {
        if (alive && cp && cp.snapshot.bufferGraphemes.length > 0 && phaseRef.current === 'ready') {
          setRestoreCheckpointData(cp);
        }
      })
      .catch(() => {
        /* storage unavailable: treat as no checkpoint */
      })
      .finally(() => {
        if (alive) setCheckpointChecked(true);
      });
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [task.id]);

  function restoreFromCheckpoint() {
    const textarea = textareaRef.current;
    if (!restoreCheckpointData || !textarea) return;
    try {
      // Re-base onto THIS session's creation time on the new page clock
      // (not "now"): uniform shift then preserves every interval,
      // including time spent paused before the checkpoint was saved.
      session.restoreState(
        restoreCheckpointData.snapshot,
        session.config.createdAtMs ?? performance.now(),
        performance.now(),
      );
    } catch {
      void deleteCheckpoint(task.id);
      setRestoreCheckpointData(null);
      return;
    }
    const text = session.getBufferText();
    textarea.value = text;
    adapterHandleRef.current?.syncValue(text);
    setSnapshot(session.snapshotLive());
    const resumedState = session.getState();
    setPhase(resumedState === 'paused' || resumedState === 'interrupted' ? 'paused' : 'typing');
    setRestoreCheckpointData(null);
    requestAnimationFrame(() => textareaRef.current?.focus());
  }

  function discardCheckpoint() {
    void deleteCheckpoint(task.id);
    setRestoreCheckpointData(null);
  }

  useEffect(() => {
    const textarea = textareaRef.current;
    if (!textarea) return;
    const handle = attachTextareaAdapter(textarea, session, {
      now: () => performance.now(),
      sequential: true,
      onTransaction: () => {
        const snap = session.snapshotLive();
        setSnapshot(snap);
        if (!finishedRef.current && snap.bufferGraphemes.length >= snap.targetGraphemes.length) {
          finishedRef.current = true;
          void deleteCheckpoint(task.id);
          onCompleteRef.current(session.finish(performance.now()));
        } else if (!finishedRef.current) {
          maybeSaveCheckpoint();
        }
      },
      onAutoPause: () => {
        if (!finishedRef.current) {
          setSnapshot(session.snapshotLive());
          setPhase('paused');
          saveCheckpointNow();
        }
      },
    });
    adapterHandleRef.current = handle;
    return () => {
      handle.detach();
      adapterHandleRef.current = null;
    };
  }, [session]);

  // Keep the active-time display honest (it only grows at committed input,
  // and this timer merely re-reads the engine's accumulated active time).
  useEffect(() => {
    if (phase !== 'typing') return;
    const id = window.setInterval(() => setSnapshot(session.snapshotLive()), 250);
    return () => window.clearInterval(id);
  }, [phase, session]);

  function start() {
    session.markReady(performance.now());
    setPhase('typing');
    setSnapshot(session.snapshotLive());
    requestAnimationFrame(() => textareaRef.current?.focus());
  }

  // Dashboard quick-test auto-start: only after the checkpoint question is
  // resolved with nothing to restore (a restore prompt always wins).
  useEffect(() => {
    if (autoStart && checkpointChecked && !restoreCheckpointData && phaseRef.current === 'ready') {
      start();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoStart, checkpointChecked, restoreCheckpointData]);

  function pauseManually() {
    session.pause('explicit', performance.now());
    setSnapshot(session.snapshotLive());
    setPhase('paused');
    saveCheckpointNow();
  }

  function resume() {
    session.resume(performance.now());
    setPhase('typing');
    setSnapshot(session.snapshotLive());
    requestAnimationFrame(() => {
      const el = textareaRef.current;
      if (el) {
        el.focus();
        const end = el.value.length;
        el.setSelectionRange(end, end);
      }
    });
  }

  function finishEarly() {
    if (finishedRef.current) return;
    finishedRef.current = true;
    void deleteCheckpoint(task.id);
    onCompleteRef.current(session.finish(performance.now()));
  }

  const buffer = snapshot.bufferGraphemes;
  const liveSpeeds = computeSpeedMetrics({
    insertedGraphemes: snapshot.insertedGraphemes,
    correctFinalGraphemes: snapshot.positionalCorrect,
    activeDurationMs: snapshot.activeDurationMs,
  });
  const progress = percent(buffer.length, targetGraphemes.length) ?? 0;
  const isCode = task.domain === 'code' || task.domain === 'command-line';
  const nextChar = targetGraphemes[buffer.length];

  return (
    <section className="workspace" aria-label={`${task.title} typing workspace`}>
      <div className="workspace-head">
        <div>
          <p className="eyebrow">
            {task.kind === 'diagnostic' ? 'Diagnostic' : 'Practice'} · {task.id} v{task.version}
          </p>
          <h2>{task.title}</h2>
          <p className="muted">{task.summary}</p>
        </div>
        <div className="workspace-actions">
          {phase === 'typing' && (
            <button type="button" className="btn btn-ghost" onClick={pauseManually}>
              Pause
            </button>
          )}
          <button type="button" className="btn btn-ghost" onClick={finishEarly}>
            Finish now
          </button>
          {confirmExit ? (
            <button
              type="button"
              className="btn btn-danger"
              onClick={() => {
                session.abandon(performance.now());
                void deleteCheckpoint(task.id);
                onExit();
              }}
            >
              Discard &amp; exit?
            </button>
          ) : (
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => setConfirmExit(true)}
            >
              Exit
            </button>
          )}
        </div>
      </div>

      <p className="task-meta">
        {targetGraphemes.length} characters · about {task.estimatedSeconds}s · skills:{' '}
        {task.skillTargets.join(', ')} · {task.domain}
        {task.kind === 'diagnostic' && ' · guidance hidden during assessment'}
      </p>

      {phase === 'ready' && restoreCheckpointData && (
        <div className="checkpoint-banner" role="status">
          <p>
            <strong>Recovered attempt found</strong> for this task (saved{' '}
            {new Date(restoreCheckpointData.savedAtIso).toLocaleString()} on this
            device). Restoring keeps your typed text, counts and timing intact —
            or discard it and start fresh.
          </p>
          <div className="button-row">
            <button type="button" className="btn btn-primary" onClick={restoreFromCheckpoint}>
              Restore attempt
            </button>
            <button type="button" className="btn btn-ghost" onClick={discardCheckpoint}>
              Discard &amp; start fresh
            </button>
          </div>
        </div>
      )}

      {prefs.liveMetrics && (
        <dl className="metric-strip" aria-label="Live metrics (estimates until you finish)">
          <div>
            <dt>Active time</dt>
            <dd>{fmtDuration(snapshot.activeDurationMs)}</dd>
          </div>
          <div>
            <dt>Raw speed (live)</dt>
            <dd>{fmtWpm(liveSpeeds.rawWpm)} wpm</dd>
          </div>
          <div>
            <dt>Net speed (live)</dt>
            <dd>{fmtWpm(liveSpeeds.netWpm)} wpm</dd>
          </div>
          <div>
            <dt>First-attempt acc.</dt>
            <dd>
              {fmtPercent(
                percent(
                  snapshot.firstAttempt.correctPositions,
                  snapshot.firstAttempt.attemptedPositions,
                ),
              )}
            </dd>
          </div>
          <div>
            <dt>Progress</dt>
            <dd>{fmtPercent(progress)}</dd>
          </div>
        </dl>
      )}

      <div
        className={`typing-stage${isCode ? ' is-code' : ''}`}
        data-text-size={prefs.textSize}
      >
        <p id="ws-passage-text" className="sr-only">
          Passage to type: {task.targetText}
        </p>
        <div className="passage-text" aria-hidden="true">
          {targetGraphemes.map((grapheme, i) => {
            const typed = buffer[i];
            const cls =
              typed === undefined
                ? i === buffer.length
                  ? 'g is-current'
                  : 'g'
                : typed === grapheme
                  ? 'g is-correct'
                  : 'g is-incorrect';
            return (
              <span key={i} className={cls}>
                {grapheme === ' ' ? ' ' : grapheme}
              </span>
            );
          })}
          {buffer.length > targetGraphemes.length &&
            buffer.slice(targetGraphemes.length).map((grapheme, i) => (
              <span key={`extra-${i}`} className="g is-incorrect">
                {grapheme}
              </span>
            ))}
        </div>
        <textarea
          ref={textareaRef}
          className="typing-input"
          aria-label="Typing area"
          aria-describedby="ws-passage-text ws-instructions"
          disabled={phase !== 'typing'}
          autoCapitalize="none"
          autoCorrect="off"
          autoComplete="off"
          spellCheck={false}
          rows={1}
        />
        {phase === 'paused' && (
          <div className="stage-overlay" role="status">
            <p>
              <strong>Paused.</strong> Active time is stopped — the gap will not
              count against you.
            </p>
            <button type="button" className="btn btn-primary" onClick={resume}>
              Resume typing
            </button>
          </div>
        )}
      </div>

      <p id="ws-instructions" className="instructions">
        Type the passage exactly as shown. Backspace corrects mistakes — your
        first attempt and your final text are measured separately. In scored
        tasks the caret stays at the end; leaving the page pauses the timer.
        Pasted text never counts toward keyboard speed.
      </p>

      {phase === 'ready' && (
        <div className="start-panel">
          <button type="button" className="btn btn-primary btn-large" onClick={start}>
            Start task
          </button>
          <p className="muted">
            The clock becomes active on your first character, so read the
            passage first if you like. Gaps longer than five seconds stop
            counting as typing time.
          </p>
        </div>
      )}

      {prefs.showKeyboard && task.kind === 'practice' && (
        <VirtualKeyboard nextChar={nextChar} />
      )}
    </section>
  );
}
