/**
 * TypeShii web client — guest experience (Phases 2–4).
 *
 * Guest-first and local-first: no account, no network calls for typing.
 * History, lesson progress and session checkpoints live in IndexedDB on
 * this device (localStorage fallback; Phase-2 history is migrated).
 * The five product environments (Discover · Learn · Improve · Apply · Verify)
 * organise content; navigation stays simple.
 */
import { lazy, Suspense, useEffect, useMemo, useState, type ReactNode } from 'react';
import { bundledSegmenter, type MeasurementResult } from '@typeshii/engine';
import {
  ALL_TASKS,
  DIAGNOSTIC_TASKS,
  FOUNDATION_LESSONS,
  PRACTICE_TASKS,
  taskById,
  type ContentTask,
  type FoundationLesson,
} from './content';
import { fmtDuration, fmtInt, fmtPercent, fmtWpm } from './format';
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
import { VirtualKeyboard } from './components/VirtualKeyboard';
import { Results } from './components/Results';
import { TypingWorkspace } from './components/TypingWorkspace';

// TS-BUILD-001 validation harness: dev-only, lazy so learner builds stay lean.
// Reached via the header link (dev) or directly at #harness in dev.
const HarnessLazy = import.meta.env.DEV
  ? lazy(() =>
      import('./harness/ValidationHarness').then((m) => ({ default: m.ValidationHarness })),
    )
  : null;

/* ---- inline SVG icon set (one stroke system, no emoji/glyph icons) ---- */
function SvgIcon({ children }: { children: ReactNode }) {
  return (
    <svg
      className="icon"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {children}
    </svg>
  );
}
const IconHome = () => (
  <SvgIcon>
    <path d="M3 10.5 12 3l9 7.5" />
    <path d="M5 9.5V21h14V9.5" />
    <path d="M9.5 21v-6h5v6" />
  </SvgIcon>
);
const IconBolt = () => (
  <SvgIcon>
    <path d="M13 2 4.5 13.5H11L9.5 22 19 10.5h-6.5L13 2z" fill="currentColor" stroke="none" />
  </SvgIcon>
);
const IconTarget = () => (
  <SvgIcon>
    <circle cx="12" cy="12" r="9" />
    <circle cx="12" cy="12" r="5" />
    <circle cx="12" cy="12" r="1" fill="currentColor" stroke="none" />
  </SvgIcon>
);
const IconChart = () => (
  <SvgIcon>
    <path d="M3 3v18h18" />
    <path d="M7 15l4-5 3 3 5-7" />
  </SvgIcon>
);
const IconGauge = () => (
  <SvgIcon>
    <path d="M4 15a8 8 0 1 1 16 0" />
    <path d="M12 15l4.5-4.5" />
    <path d="M3 19h18" />
  </SvgIcon>
);
const IconClock = () => (
  <SvgIcon>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 7v5l3.5 2" />
  </SvgIcon>
);
const IconBars = () => (
  <SvgIcon>
    <path d="M4 20V11" />
    <path d="M10 20V4" />
    <path d="M16 20v-8" />
    <path d="M21 20V8" />
  </SvgIcon>
);
const IconDownload = () => (
  <SvgIcon>
    <path d="M12 3v11" />
    <path d="M7 10l5 5 5-5" />
    <path d="M4 19h16" />
  </SvgIcon>
);
const IconSun = () => (
  <SvgIcon>
    <circle cx="12" cy="12" r="4" />
    <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
  </SvgIcon>
);
const IconMoon = () => (
  <SvgIcon>
    <path d="M20 13.2A8.2 8.2 0 1 1 10.8 4 6.6 6.6 0 0 0 20 13.2z" />
  </SvgIcon>
);
const IconSliders = () => (
  <SvgIcon>
    <path d="M4 7h9M17 7h3" />
    <circle cx="15" cy="7" r="2" />
    <path d="M4 17h3M11 17h9" />
    <circle cx="9" cy="17" r="2" />
  </SvgIcon>
);
const IconFlask = () => (
  <SvgIcon>
    <path d="M9 3h6" />
    <path d="M10 3v5.5L4.8 18a2 2 0 0 0 1.8 3h10.8a2 2 0 0 0 1.8-3L14 8.5V3" />
    <path d="M7.5 14h9" />
  </SvgIcon>
);
const IconCheck = () => (
  <SvgIcon>
    <path d="M4 12.5l5 5L20 6.5" />
  </SvgIcon>
);
const IconKeyboard = () => (
  <SvgIcon>
    <rect x="2.5" y="6" width="19" height="12" rx="2" />
    <path d="M6 10h.01M10 10h.01M14 10h.01M18 10h.01M6 14h.01M18 14h.01M9 14h6" />
  </SvgIcon>
);

function relativeTime(iso: string): string {
  const diffMs = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diffMs / 60_000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return days === 1 ? '1d ago' : `${days}d ago`;
}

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
  const [quickTaskId, setQuickTaskId] = useState(DIAGNOSTIC_TASKS[0]!.id);
  const [quickStarted, setQuickStarted] = useState(false);
  const quickTask = taskById(quickTaskId) ?? DIAGNOSTIC_TASKS[0]!;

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

  function exportHistory() {
    if (history.length === 0) return;
    const blob = new Blob([JSON.stringify(history, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'typeshii-history.json';
    a.click();
    URL.revokeObjectURL(url);
  }

  // Dashboard aggregates — computed only from real stored sessions.
  const dash = useMemo(() => {
    const today = new Date().toDateString();
    const todayActiveMs = history
      .filter((s) => new Date(s.savedAtIso).toDateString() === today)
      .reduce((sum, s) => sum + s.result.activeDurationMs, 0);
    const totalInserted = history.reduce((sum, s) => sum + s.result.insertedGraphemes, 0);
    const prev = history[1];
    const deltaNet =
      latest && prev && latest.result.netWpm !== null && prev.result.netWpm !== null
        ? latest.result.netWpm - prev.result.netWpm
        : null;
    const deltaAcc =
      latest &&
      prev &&
      latest.result.finalAccuracy !== null &&
      prev.result.finalAccuracy !== null
        ? latest.result.finalAccuracy - prev.result.finalAccuracy
        : null;
    const trend = [...history]
      .reverse()
      .slice(-7)
      .filter((s) => s.result.netWpm !== null)
      .map((s) => ({ label: s.taskTitle, value: s.result.netWpm! }));
    const trendCoords = trend.map((point, i) => {
      const values = trend.map((t) => t.value);
      const min = Math.min(...values);
      const max = Math.max(...values);
      const span = max - min || 1;
      const x = trend.length === 1 ? 130 : 8 + (i * 244) / (trend.length - 1);
      const y = 58 - ((point.value - min) / span) * 44;
      return { x, y, ...point };
    });
    const milestones = [
      { label: 'First session', earned: history.length >= 1 },
      {
        label: 'First diagnostic',
        earned: history.some((s) => s.taskKind === 'diagnostic'),
      },
      { label: '5 sessions', earned: history.length >= 5 },
      {
        label: 'First lesson',
        earned: Object.keys(lessonProgress).length >= 1,
      },
    ];
    return { todayActiveMs, totalInserted, deltaNet, deltaAcc, trend, trendCoords, milestones };
  }, [history, latest, lessonProgress]);

  function navIcon(viewName: string) {
    switch (viewName) {
      case 'home':
        return <IconHome />;
      case 'diagnostic':
        return <IconBolt />;
      case 'practice':
        return <IconTarget />;
      case 'history':
        return <IconChart />;
      default:
        return <IconHome />;
    }
  }

  const navItems: Array<{
    view: Exclude<View['name'], 'workspace' | 'results' | 'lesson' | 'harness'>;
    label: string;
  }> = [
    { view: 'home', label: 'Dashboard' },
    { view: 'diagnostic', label: 'Diagnostic' },
    { view: 'practice', label: 'Practice' },
    { view: 'history', label: 'Progress' },
  ];

  return (
    <div className="app">
      <a className="skip-link" href="#main">
        Skip to main content
      </a>
      <div className="app-shell">
      <aside className="sidebar">
        <button
          type="button"
          className="brand sidebar-brand"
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
              {navIcon(item.view)}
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
              <IconFlask />
              Engine harness
            </button>
          )}
        </nav>

        <div className="header-tools">
          <details className="settings-menu">
            <summary className="btn btn-ghost btn-small">
              <IconSliders /> Display &amp; feedback
            </summary>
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

        <div className="sidebar-foot">
          <div className="free-card">
            <p className="free-title">
              <IconBolt /> Free forever
            </p>
            <p className="free-sub">No ads. No traps. Just better typing.</p>
          </div>
          <div className="theme-toggle" role="group" aria-label="Theme">
            <button
              type="button"
              aria-label="Use Chalk light theme"
              aria-pressed={prefs.theme === 'chalk'}
              className={prefs.theme === 'chalk' ? 'is-on' : ''}
              onClick={() => updatePrefs({ theme: 'chalk' })}
            >
              <IconSun />
            </button>
            <button
              type="button"
              aria-label="Use Obsidian dark theme"
              aria-pressed={prefs.theme === 'obsidian'}
              className={prefs.theme === 'obsidian' ? 'is-on' : ''}
              onClick={() => updatePrefs({ theme: 'obsidian' })}
            >
              <IconMoon />
            </button>
          </div>
          <p className="sidebar-version">TypeShii · local-first guest build</p>
        </div>
      </aside>

      <div className="shell-main">
      <header className="topbar">
        <div className="topbar-welcome">
          <p className="topbar-hello">{latest ? 'Welcome back' : 'Welcome to TypeShii'}</p>
          <p className="topbar-sub">Type smarter. Work faster. Unlock your potential.</p>
        </div>
        <div className="topbar-actions">
          <button
            type="button"
            className="btn btn-ghost btn-small"
            onClick={exportHistory}
            disabled={history.length === 0}
          >
            <IconDownload /> Export data
          </button>
          <span className="guest-avatar" role="img" aria-label="Guest local profile">
            G
          </span>
        </div>
      </header>

      <main id="main" className="main">
        {view.name === 'home' && (
          <>
            <section className="dash-hero dash-in">
              <h1>
                Master touch typing.
                <br />
                Like a pro.
              </h1>
              <p className="hero-lede">
                Improve your speed, accuracy and rhythm with honest analytics,
                pro-level training and a clean, distraction-free experience.
                Every number on this page is computed from your sessions on
                this device — no filler, no fake scores.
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
            </section>

            <section className="stat-row dash-in d1" aria-label="Your latest numbers">
              <div className="stat-card">
                <span className="stat-icon" aria-hidden="true">
                  <IconGauge />
                </span>
                <div>
                  <p className="stat-value">
                    {latest ? `${fmtWpm(latest.result.netWpm)}` : '—'}
                    <small> WPM</small>
                  </p>
                  <p className="stat-label">
                    Net speed
                    {dash.deltaNet !== null && (
                      <span className="stat-delta">
                        {' '}
                        {dash.deltaNet >= 0 ? '▲' : '▼'} {Math.abs(dash.deltaNet).toFixed(1)} vs prev
                      </span>
                    )}
                  </p>
                </div>
              </div>
              <div className="stat-card">
                <span className="stat-icon" aria-hidden="true">
                  <IconTarget />
                </span>
                <div>
                  <p className="stat-value">
                    {latest ? fmtPercent(latest.result.finalAccuracy) : '—'}
                  </p>
                  <p className="stat-label">
                    Final accuracy
                    {dash.deltaAcc !== null && (
                      <span className="stat-delta">
                        {' '}
                        {dash.deltaAcc >= 0 ? '▲' : '▼'} {Math.abs(dash.deltaAcc).toFixed(1)}%
                      </span>
                    )}
                  </p>
                </div>
              </div>
              <div className="stat-card">
                <span className="stat-icon" aria-hidden="true">
                  <IconClock />
                </span>
                <div>
                  <p className="stat-value">{fmtDuration(dash.todayActiveMs)}</p>
                  <p className="stat-label">Active typing today</p>
                </div>
              </div>
              <div className="stat-card">
                <span className="stat-icon" aria-hidden="true">
                  <IconBars />
                </span>
                <div>
                  <p className="stat-value">{fmtInt(dash.totalInserted)}</p>
                  <p className="stat-label">Characters typed (all sessions)</p>
                </div>
              </div>
            </section>

            <div className="dash-grid">
              <div className="dash-col">
                <section className="panel quick-panel dash-in d2" aria-label="Quick typing test">
                  <div className="quick-head">
                    <h2>
                      <IconBolt /> Quick typing test
                    </h2>
                    <label>
                      Passage
                      <select
                        aria-label="Quick test passage"
                        value={quickTaskId}
                        disabled={quickStarted}
                        onChange={(e) => {
                          setQuickTaskId(e.target.value);
                          setQuickStarted(false);
                        }}
                      >
                        {DIAGNOSTIC_TASKS.map((t) => (
                          <option key={t.id} value={t.id}>
                            {t.title}
                          </option>
                        ))}
                      </select>
                    </label>
                  </div>
                  {!quickStarted ? (
                    <>
                      <p className="quick-preview">{quickTask.targetText}</p>
                      <p className="muted">
                        {bundledSegmenter.count(quickTask.targetText)} characters · about{' '}
                        {quickTask.estimatedSeconds}s · guidance hidden during the test ·
                        scored by the canonical engine
                      </p>
                      <button
                        type="button"
                        className="btn btn-primary btn-large"
                        onClick={() => setQuickStarted(true)}
                      >
                        Start quick test
                      </button>
                      <p className="muted small">
                        Guest mode: nothing leaves this browser, and there is no network
                        request per keystroke.
                      </p>
                    </>
                  ) : (
                    <TypingWorkspace
                      key={quickTask.id}
                      task={quickTask}
                      prefs={prefs}
                      autoStart
                      onExit={() => setQuickStarted(false)}
                      onComplete={(result) => handleComplete(quickTask, result)}
                    />
                  )}
                </section>

                <div className="dash-bottom-grid">
                  <section className="panel dash-in d3" aria-label="Recent activity">
                    <div className="panel-head">
                      <h3>
                        <IconClock /> Recent activity
                      </h3>
                      <button
                        type="button"
                        className="linklike"
                        onClick={() => setView({ name: 'history' })}
                      >
                        See all
                      </button>
                    </div>
                    {history.length === 0 ? (
                      <p className="muted">
                        No sessions yet. Your completed tests and lessons will appear here.
                      </p>
                    ) : (
                      <ul className="activity-list">
                        {history.slice(0, 3).map((s) => (
                          <li key={s.id}>
                            <span className="activity-check" aria-hidden="true">
                              <IconCheck />
                            </span>
                            <span>
                              {s.taskTitle} — {fmtWpm(s.result.netWpm)} WPM (
                              {fmtPercent(s.result.finalAccuracy)})
                            </span>
                            <time className="muted">{relativeTime(s.savedAtIso)}</time>
                          </li>
                        ))}
                      </ul>
                    )}
                  </section>

                  <section className="panel dash-in d3" aria-label="Milestones">
                    <div className="panel-head">
                      <h3>
                        <IconTarget /> Milestones
                      </h3>
                    </div>
                    <div className="milestone-row">
                      {dash.milestones.map((m) => (
                        <div
                          key={m.label}
                          className={`milestone${m.earned ? ' is-earned' : ''}`}
                        >
                          <span className="milestone-badge" aria-hidden="true">
                            {m.earned ? <IconCheck /> : <span className="milestone-dot" />}
                          </span>
                          <span className="milestone-label">{m.label}</span>
                          <span className="milestone-state">
                            {m.earned ? 'Earned' : 'Locked'}
                          </span>
                        </div>
                      ))}
                    </div>
                    <p className="muted small">
                      Milestones reward real evidence from your sessions — never streaks
                      or time served.
                    </p>
                  </section>
                </div>
              </div>

              <aside className="dash-rail dash-in d2" aria-label="Performance summary">
                <section className="panel perf-panel">
                  <h3>
                    <IconChart /> Your performance
                  </h3>
                  {latest ? (
                    <>
                      <div className="ring-wrap">
                        <svg className="ring" viewBox="0 0 120 120" aria-hidden="true">
                          <circle cx="60" cy="60" r="52" className="ring-track" />
                          <circle
                            cx="60"
                            cy="60"
                            r="52"
                            className="ring-value"
                            strokeDasharray={326.7}
                            strokeDashoffset={
                              326.7 *
                              (1 -
                                Math.min(
                                  100,
                                  Math.max(0, latest.result.finalAccuracy ?? 0),
                                ) /
                                  100)
                            }
                          />
                        </svg>
                        <div className="ring-center">
                          <strong>{fmtPercent(latest.result.finalAccuracy)}</strong>
                          <span>accuracy</span>
                        </div>
                      </div>
                      <dl className="perf-stats">
                        <div>
                          <dt>Net speed</dt>
                          <dd>{fmtWpm(latest.result.netWpm)} WPM</dd>
                        </div>
                        <div>
                          <dt>Net rate</dt>
                          <dd>{fmtWpm(latest.result.netCpm)} CPM</dd>
                        </div>
                        <div>
                          <dt>Sessions</dt>
                          <dd>{history.length}</dd>
                        </div>
                      </dl>
                    </>
                  ) : (
                    <p className="muted">
                      Complete a session and your accuracy ring, speed and history will
                      appear here — computed from that session only.
                    </p>
                  )}
                </section>

                <section className="panel trend-panel">
                  <h3>
                    <IconChart /> Speed trend
                  </h3>
                  {dash.trendCoords.length >= 2 ? (
                    <>
                      <svg
                        className="trend-svg"
                        viewBox="0 0 260 66"
                        role="img"
                        aria-label={`Net speed trend over your last ${dash.trendCoords.length} sessions`}
                      >
                        <polyline
                          points={dash.trendCoords.map((p) => `${p.x},${p.y}`).join(' ')}
                          className="trend-line"
                        />
                        {dash.trendCoords.map((p, i) => (
                          <circle key={i} cx={p.x} cy={p.y} r="3" className="trend-dot" />
                        ))}
                      </svg>
                      <ul className="sr-only">
                        {dash.trendCoords.map((p, i) => (
                          <li key={i}>
                            {p.label}: {p.value.toFixed(1)} WPM
                          </li>
                        ))}
                      </ul>
                      <p className="muted small">
                        Last {dash.trendCoords.length} sessions (motivation, not a ranking).
                      </p>
                    </>
                  ) : (
                    <p className="muted">
                      Complete at least two sessions to see your speed trend here.
                    </p>
                  )}
                </section>

                <section className="panel next-panel">
                  <h3>Suggested next step</h3>
                  {homeRecommendation ? (
                    <>
                      <p>
                        <strong>{homeRecommendation.title}.</strong>{' '}
                        {homeRecommendation.rationale}
                      </p>
                      <button
                        type="button"
                        className="btn btn-primary"
                        onClick={() => openTask(homeRecommendation.task)}
                      >
                        Start: {homeRecommendation.task.title}
                      </button>
                    </>
                  ) : (
                    <>
                      <p className="muted">
                        Take the baseline diagnostic and TypeShii will suggest a starting
                        point matched to your current evidence.
                      </p>
                      <button
                        type="button"
                        className="btn btn-primary"
                        onClick={() => setView({ name: 'diagnostic' })}
                      >
                        Start diagnostic
                      </button>
                    </>
                  )}
                </section>

                <section className="panel heatmap-panel">
                  <h3>
                    <IconKeyboard /> Keyboard heatmap
                  </h3>
                  <div className="heatmap-soon" aria-hidden="true">
                    <VirtualKeyboard nextChar={undefined} />
                  </div>
                  <p className="muted small">
                    Per-key heatmaps arrive with the skill-evidence model (Phase 5).
                    Today’s stored results keep session metrics only — no per-key
                    attempts are retained, so nothing here can be honestly coloured yet.
                  </p>
                </section>
              </aside>
            </div>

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
                  <button type="button" className="btn btn-ghost" onClick={exportHistory}>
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
      </div>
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
