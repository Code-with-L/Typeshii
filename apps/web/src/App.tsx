/**
 * TypeShii web client — guest experience (Phases 2–4).
 *
 * Guest-first and local-first: no account, no network calls for typing.
 * History, lesson progress and session checkpoints live in IndexedDB on
 * this device (localStorage fallback; Phase-2 history is migrated).
 * The five product environments (Discover · Learn · Improve · Apply · Verify)
 * organise content; navigation stays simple.
 */
import { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import type { MeasurementResult } from '@typeshii/engine';
import {
  ALL_TASKS,
  DIAGNOSTIC_TASKS,
  FOUNDATION_LESSONS,
  PRACTICE_TASKS,
  taskById,
  type ContentTask,
  type FoundationLesson,
} from './content';
import { fmtDuration, fmtPercent, fmtWpm } from './format';
import { recommendNext } from './recommend';
import {
  addHistoryEntry,
  clearHistory,
  deleteCheckpoint,
  loadHistory,
  loadLessonProgress,
  loadPrefs,
  saveLessonProgress,
  savePrefs,
  type LessonProgressRecord,
  type Prefs,
  type StoredSession,
} from './storage';
import { LessonRunner } from './components/LessonRunner';
import { Results } from './components/Results';
import { TypingWorkspace } from './components/TypingWorkspace';

// TS-BUILD-001 validation harness: dev-only, lazy so learner builds stay lean.
// Reached via the header link (dev) or directly at #harness in dev.
const HarnessLazy = import.meta.env.DEV
  ? lazy(() =>
      import('./harness/ValidationHarness').then((m) => ({ default: m.ValidationHarness })),
    )
  : null;

type View =
  | { name: 'home' }
  | { name: 'diagnostic' }
  | { name: 'practice' }
  | { name: 'history' }
  | { name: 'workspace'; task: ContentTask; attempt: number }
  | { name: 'lesson'; lesson: FoundationLesson }
  | { name: 'results'; task: ContentTask; result: MeasurementResult }
  | { name: 'harness' };

export default function App() {
  const [prefs, setPrefs] = useState<Prefs>(() => loadPrefs());
  const [view, setView] = useState<View>(() =>
    import.meta.env.DEV && window.location.hash === '#harness'
      ? { name: 'harness' }
      : { name: 'home' },
  );
  const [history, setHistory] = useState<StoredSession[]>([]);
  const [lessonProgress, setLessonProgress] = useState<Record<string, LessonProgressRecord>>({});
  const [confirmClear, setConfirmClear] = useState(false);

  useEffect(() => {
    let alive = true;
    void loadHistory().then((entries) => {
      if (alive) setHistory(entries);
    });
    void loadLessonProgress().then((progress) => {
      if (alive) setLessonProgress(progress);
    });
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    document.documentElement.dataset.theme = prefs.theme;
    savePrefs(prefs);
  }, [prefs]);

  const latest = history[0];
  const homeRecommendation = useMemo(
    () => (latest ? recommendNext(latest.result, ALL_TASKS) : null),
    [latest],
  );

  function openTask(task: ContentTask) {
    setView({ name: 'workspace', task, attempt: Date.now() });
    window.scrollTo({ top: 0 });
  }

  function handleComplete(task: ContentTask, result: MeasurementResult) {
    const stored: StoredSession = {
      id: result.sessionId,
      savedAtIso: new Date().toISOString(),
      result,
      taskTitle: task.title,
      taskKind: task.kind,
    };
    setHistory((prev) => [stored, ...prev.filter((s) => s.id !== stored.id)].slice(0, 200));
    void addHistoryEntry(stored);
    void deleteCheckpoint(task.id);
    setView({ name: 'results', task, result });
    window.scrollTo({ top: 0 });
  }

  function openLesson(lesson: FoundationLesson) {
    setView({ name: 'lesson', lesson });
    window.scrollTo({ top: 0 });
  }

  function handleMarkLessonComplete(lessonId: string, evidence: string) {
    const record: LessonProgressRecord = {
      id: lessonId,
      completedAtIso: new Date().toISOString(),
      evidence,
    };
    setLessonProgress((prev) => ({ ...prev, [lessonId]: record }));
    void saveLessonProgress(record);
  }

  function updatePrefs(patch: Partial<Prefs>) {
    setPrefs((prev) => ({ ...prev, ...patch }));
  }

  const navItems: Array<{
    view: Exclude<View['name'], 'workspace' | 'results' | 'lesson' | 'harness'>;
    label: string;
  }> = [
    { view: 'home', label: 'Home' },
    { view: 'diagnostic', label: 'Diagnostic' },
    { view: 'practice', label: 'Practice' },
    { view: 'history', label: 'History' },
  ];

  return (
    <div className="app">
      <a className="skip-link" href="#main">
        Skip to main content
      </a>
      <header className="site-header">
        <button
          type="button"
          className="brand"
          onClick={() => setView({ name: 'home' })}
          aria-label="TypeShii home"
        >
          <span className="brand-mark" aria-hidden="true">
            T<span className="brand-caret">▍</span>
          </span>
          <span className="brand-name">TypeShii</span>
        </button>

        <nav className="site-nav" aria-label="Main">
          {navItems.map((item) => (
            <button
              key={item.view}
              type="button"
              className={view.name === item.view ? 'nav-link is-active' : 'nav-link'}
              aria-current={view.name === item.view ? 'page' : undefined}
              onClick={() => setView({ name: item.view } as View)}
            >
              {item.label}
            </button>
          ))}
          {import.meta.env.DEV && (
            <button
              type="button"
              className={view.name === 'harness' ? 'nav-link is-active' : 'nav-link'}
              aria-current={view.name === 'harness' ? 'page' : undefined}
              onClick={() => setView({ name: 'harness' })}
            >
              Engine harness
            </button>
          )}
        </nav>

        <div className="header-tools">
          <details className="settings-menu">
            <summary className="btn btn-ghost btn-small">Display &amp; feedback</summary>
            <div className="settings-panel">
              <label>
                Theme
                <select
                  value={prefs.theme}
                  onChange={(e) => updatePrefs({ theme: e.target.value as Prefs['theme'] })}
                >
                  <option value="obsidian">Obsidian (dark)</option>
                  <option value="chalk">Chalk (light)</option>
                </select>
              </label>
              <label>
                Passage text size
                <select
                  value={prefs.textSize}
                  onChange={(e) => updatePrefs({ textSize: e.target.value as Prefs['textSize'] })}
                >
                  <option value="s">Smaller</option>
                  <option value="m">Medium</option>
                  <option value="l">Larger</option>
                </select>
              </label>
              <label className="check-row">
                <input
                  type="checkbox"
                  checked={prefs.liveMetrics}
                  onChange={(e) => updatePrefs({ liveMetrics: e.target.checked })}
                />
                Show live metrics while typing
              </label>
              <label className="check-row">
                <input
                  type="checkbox"
                  checked={prefs.showKeyboard}
                  onChange={(e) => updatePrefs({ showKeyboard: e.target.checked })}
                />
                Show guidance keyboard in practice
              </label>
            </div>
          </details>
        </div>
      </header>

      <main id="main" className="main">
        {view.name === 'home' && (
          <>
            <section className="hero">
              <p className="eyebrow">Typing mastery for adults &amp; professionals</p>
              <h1>Measure it. Learn it. Prove it transfers.</h1>
              <p className="hero-lede">
                TypeShii connects a short diagnostic, structured lessons,
                targeted practice and real text — all scored by one honest
                engine. Speed, accuracy and consistency are always reported
                separately. No single opaque score, no punitive streaks, no
                ads. Essential learning is free.
              </p>
              <div className="button-row">
                <button
                  type="button"
                  className="btn btn-primary btn-large"
                  onClick={() => setView({ name: 'diagnostic' })}
                >
                  Start with a baseline diagnostic
                </button>
                <button
                  type="button"
                  className="btn btn-ghost btn-large"
                  onClick={() => setView({ name: 'practice' })}
                >
                  Browse practice
                </button>
              </div>
              <p className="muted small">
                Guest mode: nothing leaves this browser. Your history is
                stored locally on this device (export it any time from
                History), and keystrokes are processed locally — there is no
                network request per keystroke.
              </p>
            </section>

            {latest && homeRecommendation && (
              <section className="panel latest-panel" aria-label="Your latest session">
                <h2>Latest session</h2>
                <p>
                  <strong>{latest.taskTitle}</strong> · net {fmtWpm(latest.result.netWpm)} wpm
                  · first-attempt {fmtPercent(latest.result.firstAttemptAccuracy)} · completion{' '}
                  {fmtPercent(latest.result.completion)}
                </p>
                <p>
                  <strong>Suggested next:</strong> {homeRecommendation.title} —{' '}
                  {homeRecommendation.rationale}
                </p>
                <div className="button-row">
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() => openTask(homeRecommendation.task)}
                  >
                    Start: {homeRecommendation.task.title}
                  </button>
                  <button
                    type="button"
                    className="btn btn-ghost"
                    onClick={() => setView({ name: 'history' })}
                  >
                    See history
                  </button>
                </div>
              </section>
            )}

            <section aria-labelledby="env-heading">
              <h2 id="env-heading">Five connected environments</h2>
              <div className="card-grid">
                {[
                  ['Discover', 'Establish a baseline with a short diagnostic and honest evidence limits.'],
                  ['Learn', 'Structured Foundations lessons, one small skill at a time.'],
                  ['Improve', 'Targeted practice from what your typing actually shows.'],
                  ['Apply', 'Natural, academic, business and code text — exact where it matters.'],
                  ['Verify', 'Unfamiliar passages and delayed checks, so progress is durable, not memorised.'],
                ].map(([title, text]) => (
                  <article className="info-card" key={title}>
                    <h3>{title}</h3>
                    <p>{text}</p>
                  </article>
                ))}
              </div>
            </section>

            <section className="panel" aria-labelledby="scoring-heading">
              <h2 id="scoring-heading">How scoring works (no mysteries)</h2>
              <ul className="plain-list">
                <li>
                  <strong>Raw speed</strong> counts every character you commit,
                  including ones you later delete. <strong>Net speed</strong>{' '}
                  counts only correct final text. The gap between them is your
                  correction effort — shown, not hidden.
                </li>
                <li>
                  <strong>First-attempt accuracy</strong> never forgets a
                  corrected mistake; <strong>final accuracy</strong> judges the
                  text you left. Correcting errors is good typing, and both
                  numbers say so.
                </li>
                <li>
                  Time counts only while you type: gaps over five seconds stop
                  the clock, pauses are excluded, and unfinished-leaving-the-tab-open
                  time is never charged to you.
                </li>
                <li>
                  Characters are counted as grapheme clusters (user-perceived
                  characters), so international text is measured correctly.
                  The browser can never observe which finger pressed a key —
                  guidance keyboards are teaching aids, never measurements.
                </li>
              </ul>
            </section>
          </>
        )}

        {view.name === 'diagnostic' && (
          <section aria-labelledby="diag-heading">
            <p className="eyebrow">Discover</p>
            <h1 id="diag-heading">Baseline diagnostic</h1>
            <p className="lede">
              Short, modular samples. Start with the general prose baseline —
              domain samples are optional and goal-driven. A diagnostic result
              is a starting point with stated confidence limits, never a
              permanent label, and experienced typists can use strong evidence
              to skip ahead later.
            </p>
            <TaskGrid tasks={DIAGNOSTIC_TASKS} onOpen={openTask} />
          </section>
        )}

        {view.name === 'practice' && (
          <>
            <section aria-labelledby="practice-heading">
              <p className="eyebrow">Learn · Improve · Apply</p>
              <h1 id="practice-heading">Practice &amp; Apply</h1>
              <p className="lede">
                Foundations exercises build coverage; Apply passages check
                transfer in realistic text. Each task shows its target skills.
                Paste never counts toward keyboard speed.
              </p>
              <TaskGrid
                tasks={PRACTICE_TASKS.filter((t) => !t.id.endsWith('B'))}
                onOpen={openTask}
              />
            </section>

            <section aria-labelledby="lessons-heading">
              <h2 id="lessons-heading">
                Foundations lessons (12) ·{' '}
                {Object.keys(lessonProgress).length} completed
              </h2>
              <p className="muted">
                The guided lesson sequence: instruction → guided practice →
                independent check. Open a lesson any time — experienced
                typists can also jump straight to its practice exercise.
                Lesson completion is recorded separately from skill
                proficiency.
              </p>
              <ol className="lesson-list">
                {FOUNDATION_LESSONS.map((lesson) => {
                  const exerciseId = lesson.guidedExerciseId ?? lesson.checkExerciseId;
                  const exercise = exerciseId ? taskById(exerciseId) : undefined;
                  const done = lessonProgress[lesson.id] !== undefined;
                  return (
                    <li key={lesson.id} className="lesson-row">
                      <div>
                        <strong>
                          {lesson.id} — {lesson.title}{' '}
                          {done && <span className="status-chip">Completed ✓</span>}
                        </strong>
                        <p className="muted">{lesson.objective}</p>
                      </div>
                      <div className="lesson-actions">
                        <button
                          type="button"
                          className="btn btn-primary btn-small"
                          onClick={() => openLesson(lesson)}
                        >
                          {done ? 'Reopen lesson' : 'Open lesson'}
                        </button>
                        {exercise && (
                          <button
                            type="button"
                            className="btn btn-ghost btn-small"
                            onClick={() => openTask(exercise)}
                          >
                            Practise
                          </button>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ol>
            </section>
          </>
        )}

        {view.name === 'history' && (
          <section aria-labelledby="history-heading">
            <p className="eyebrow">Your progress (this device)</p>
            <h1 id="history-heading">History</h1>
            <p className="lede">
              Sessions are stored only in this browser on this device — no
              account yet. Browser storage can be cleared by you or the
              browser, so export anything you want to keep. Compare only
              sessions with the same task conditions; unlike tasks are flagged
              rather than silently ranked.
            </p>
            {history.length === 0 ? (
              <p className="panel">
                No sessions yet.{' '}
                <button type="button" className="linklike" onClick={() => setView({ name: 'diagnostic' })}>
                  Take the baseline diagnostic
                </button>{' '}
                to create your first record.
              </p>
            ) : (
              <>
                <div className="button-row">
                  <button
                    type="button"
                    className="btn btn-ghost"
                    onClick={() => {
                      const blob = new Blob([JSON.stringify(history, null, 2)], {
                        type: 'application/json',
                      });
                      const url = URL.createObjectURL(blob);
                      const a = document.createElement('a');
                      a.href = url;
                      a.download = 'typeshii-history.json';
                      a.click();
                      URL.revokeObjectURL(url);
                    }}
                  >
                    Export history (JSON)
                  </button>
                  {confirmClear ? (
                    <button
                      type="button"
                      className="btn btn-danger"
                      onClick={() => {
                        void clearHistory();
                        setHistory([]);
                        setConfirmClear(false);
                      }}
                    >
                      Confirm: erase all local history
                    </button>
                  ) : (
                    <button
                      type="button"
                      className="btn btn-ghost"
                      onClick={() => setConfirmClear(true)}
                    >
                      Erase local history
                    </button>
                  )}
                </div>
                <div className="history-table-wrap">
                  <table className="history-table">
                    <thead>
                      <tr>
                        <th scope="col">Task</th>
                        <th scope="col">Net wpm</th>
                        <th scope="col">Raw wpm</th>
                        <th scope="col">First-try acc.</th>
                        <th scope="col">Final acc.</th>
                        <th scope="col">Completion</th>
                        <th scope="col">Active</th>
                        <th scope="col">Flags</th>
                      </tr>
                    </thead>
                    <tbody>
                      {history.map((s, i) => (
                        <tr key={`${s.id}-${i}`}>
                          <th scope="row">
                            {s.taskTitle}
                            <span className="muted small block">
                              {new Date(s.savedAtIso).toLocaleString()} · {s.result.taskId} v
                              {s.result.taskVersion ?? '—'}
                            </span>
                          </th>
                          <td>{fmtWpm(s.result.netWpm)}</td>
                          <td>{fmtWpm(s.result.rawWpm)}</td>
                          <td>{fmtPercent(s.result.firstAttemptAccuracy)}</td>
                          <td>{fmtPercent(s.result.finalAccuracy)}</td>
                          <td>{fmtPercent(s.result.completion)}</td>
                          <td>{fmtDuration(s.result.activeDurationMs)}</td>
                          <td>
                            {s.result.validity !== 'valid' ? s.result.validity : ''}
                            {s.result.comparability !== 'comparable'
                              ? ` ${s.result.comparability}`
                              : ''}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </section>
        )}

        {view.name === 'lesson' && (
          <LessonRunner
            key={view.lesson.id}
            lesson={view.lesson}
            prefs={prefs}
            progress={lessonProgress}
            latestResult={latest?.result ?? null}
            onExitToPractice={() => setView({ name: 'practice' })}
            onOpenLesson={openLesson}
            onOpenTask={openTask}
            onMarkComplete={handleMarkLessonComplete}
          />
        )}

        {view.name === 'workspace' && (
          <TypingWorkspace
            key={`${view.task.id}-${view.attempt}`}
            task={view.task}
            prefs={prefs}
            onExit={() => setView({ name: 'practice' })}
            onComplete={(result) => handleComplete(view.task, result)}
          />
        )}

        {view.name === 'results' && (
          <Results
            result={view.result}
            task={view.task}
            allTasks={ALL_TASKS}
            onRetry={(t) => openTask(t)}
            onOpenTask={(t) => openTask(t)}
            onHome={() => setView({ name: 'home' })}
          />
        )}

        {view.name === 'harness' && import.meta.env.DEV && HarnessLazy && (
          <Suspense fallback={<p className="muted">Loading validation harness…</p>}>
            <HarnessLazy />
          </Suspense>
        )}
      </main>

      <footer className="site-footer">
        <p>
          TypeShii · measurement policy <code>typeshii-measure-v1.0.0</code> ·
          Unicode 17 segmentation · essential learning free, ad-free, private
          by default.
        </p>
        <p className="muted small">
          Local-first guest build: history lives in this browser only.
          Accounts and sync arrive in a later phase.
        </p>
      </footer>
    </div>
  );
}

function TaskGrid({
  tasks,
  onOpen,
}: {
  tasks: ContentTask[];
  onOpen: (task: ContentTask) => void;
}) {
  return (
    <div className="card-grid">
      {tasks.map((task) => (
        <article className="info-card task-card" key={task.id}>
          <p className="eyebrow">
            {task.id} · {task.domain}
          </p>
          <h3>{task.title}</h3>
          <p>{task.summary}</p>
          <p className="muted small">
            Skills: {task.skillTargets.join(', ')} · ~{task.estimatedSeconds}s
          </p>
          <button type="button" className="btn btn-primary" onClick={() => onOpen(task)}>
            Start task
          </button>
        </article>
      ))}
    </div>
  );
}
