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

const IconStar = () => (
  <SvgIcon>
    <path d="M12 3l2.7 5.6 6.1.8-4.5 4.2 1.1 6-5.4-3-5.4 3 1.1-6L3.2 9.4l6.1-.8L12 3z" />
  </SvgIcon>
);
const IconCrown = () => (
  <SvgIcon>
    <path d="M3 8l4.5 3L12 5l4.5 6L21 8l-1.6 9H4.6L3 8z" />
    <path d="M5 20h14" />
  </SvgIcon>
);
const IconTrophy = () => (
  <SvgIcon>
    <path d="M7 4h10v5a5 5 0 0 1-10 0V4z" />
    <path d="M7 6H4.5a2.5 2.5 0 0 0 2.6 3.4M17 6h2.5a2.5 2.5 0 0 1-2.6 3.4" />
    <path d="M12 14v3M8.5 20h7M12 17v1.5" />
  </SvgIcon>
);
const IconGradCap = () => (
  <SvgIcon>
    <path d="M12 4L2.5 8.5 12 13l9.5-4.5L12 4z" />
    <path d="M6.5 10.8V16c0 1.7 2.5 3 5.5 3s5.5-1.3 5.5-3v-5.2" />
    <path d="M21.5 8.5V15" />
  </SvgIcon>
);
const IconGear = () => (
  <SvgIcon>
    <circle cx="12" cy="12" r="3.2" />
    <path d="M12 2.8v3M12 18.2v3M2.8 12h3M18.2 12h3M5.5 5.5l2.1 2.1M16.4 16.4l2.1 2.1M18.5 5.5l-2.1 2.1M7.6 16.4l-2.1 2.1" />
  </SvgIcon>
);

/**
 * Decorative keyboard backdrop for the dashboard hero (drawn SVG, no
 * external imagery): a diagonal cluster of keycaps fading into the
 * background, echoing the approved comp's photographic keyboard.
 */
function HeroKeyboardArt() {
  const rows: Array<{ count: number; offset: number; tone: number[] }> = [
    { count: 9, offset: 30, tone: [0, 1, 0, 2, 0, 1, 0, 2, 1] },
    { count: 9, offset: 58, tone: [1, 0, 2, 0, 1, 0, 2, 0, 1] },
    { count: 8, offset: 86, tone: [0, 2, 1, 0, 0, 2, 1, 0] },
    { count: 7, offset: 120, tone: [1, 0, 1, 2, 0, 1, 0] },
  ];
  return (
    <svg className="hero-keyboard-art" viewBox="0 0 640 360" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="keyFace" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#3a3f46" />
          <stop offset="100%" stopColor="#17191c" />
        </linearGradient>
        <linearGradient id="keyFaceLight" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#565d66" />
          <stop offset="100%" stopColor="#23262b" />
        </linearGradient>
      </defs>
      <g transform="rotate(-14 320 180)">
        {rows.map((row, r) =>
          Array.from({ length: row.count }, (_, c) => {
            const x = row.offset + c * 68;
            const y = 36 + r * 74;
            const light = row.tone[c] === 2;
            return (
              <g key={`${r}-${c}`}>
                <rect x={x + 3} y={y + 6} width="58" height="60" rx="10" fill="#000" opacity="0.55" />
                <rect
                  x={x}
                  y={y}
                  width="58"
                  height="60"
                  rx="10"
                  fill={light ? 'url(#keyFaceLight)' : 'url(#keyFace)'}
                  stroke="#000"
                  strokeOpacity="0.6"
                />
                <rect x={x + 6} y={y + 5} width="46" height="16" rx="7" fill="#fff" opacity={light ? 0.14 : 0.07} />
              </g>
            );
          }),
        )}
      </g>
    </svg>
  );
}

/** Compact neutral mini-keyboard for the performance panel heatmap slot. */
function MiniHeatmap() {
  const rows = ['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM'];
  return (
    <div className="mini-heatmap" aria-hidden="true">
      {rows.map((row) => (
        <div className="mini-heatmap-row" key={row}>
          {[...row].map((ch) => (
            <span key={ch} className="mini-key">
              {ch}
            </span>
          ))}
        </div>
      ))}
    </div>
  );
}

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
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [quickTaskId, setQuickTaskId] = useState('EX-QUICK-01');
  const [quickStarted, setQuickStarted] = useState(false);
  const quickTask = taskById(quickTaskId) ?? DIAGNOSTIC_TASKS[0]!;
  const quickWords = quickTask.targetText.split(' ');
  const quickFirstWord = quickWords[0] ?? '';
  const quickRest = ` ${quickWords.slice(1).join(' ')}`;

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
    const deltaRaw =
      latest && prev && latest.result.rawWpm !== null && prev.result.rawWpm !== null
        ? latest.result.rawWpm - prev.result.rawWpm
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
      .map((s) => ({
        label: s.taskTitle,
        day: new Date(s.savedAtIso).toLocaleDateString('en-US', { weekday: 'short' }),
        value: s.result.netWpm!,
      }));
    const trendCoords = trend.map((point, i) => {
      const values = trend.map((t) => t.value);
      const min = Math.min(...values);
      const max = Math.max(...values);
      const span = max - min || 1;
      const x = trend.length === 1 ? 130 : 22 + (i * 218) / (trend.length - 1);
      const y = 58 - ((point.value - min) / span) * 44;
      return { x, y, ...point };
    });
    const firstSession = [...history].reverse()[0];
    const achievements = [
      {
        label: 'First Test',
        earned: history.length >= 1,
        sub:
          history.length >= 1 && firstSession
            ? new Date(firstSession.savedAtIso).toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric',
                year: 'numeric',
              })
            : 'Locked',
      },
      {
        label: '50 WPM',
        earned: history.some((s) => (s.result.netWpm ?? 0) >= 50),
        sub: history.some((s) => (s.result.netWpm ?? 0) >= 50) ? 'Unlocked' : 'Locked',
      },
      {
        label: '95%+ Accuracy',
        earned: history.some((s) => (s.result.finalAccuracy ?? 0) >= 95),
        sub: history.some((s) => (s.result.finalAccuracy ?? 0) >= 95) ? 'Unlocked' : 'Locked',
      },
      {
        label: 'Typing Pro',
        earned:
          history.length >= 5 && history.some((s) => s.taskKind === 'diagnostic'),
        sub:
          history.length >= 5 && history.some((s) => s.taskKind === 'diagnostic')
            ? 'Unlocked'
            : 'Locked',
      },
    ];
    const tier =
      achievements.filter((a) => a.earned).length >= 4
        ? 'Gold'
        : achievements.filter((a) => a.earned).length >= 3
          ? 'Silver'
          : achievements.filter((a) => a.earned).length >= 1
            ? 'Bronze'
            : 'Getting started';
    return {
      todayActiveMs,
      totalInserted,
      deltaNet,
      deltaRaw,
      deltaAcc,
      trend,
      trendCoords,
      achievements,
      tier,
    };
  }, [history, latest, lessonProgress]);

  function goToLessons() {
    setView({ name: 'practice' });
    window.setTimeout(() => {
      document
        .getElementById('lessons-heading')
        ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 60);
  }

  const navItems: Array<{
    key: string;
    label: string;
    icon: ReactNode;
    active: boolean;
    onClick: () => void;
  }> = [
    {
      key: 'dashboard',
      label: 'Dashboard',
      icon: <IconHome />,
      active: view.name === 'home',
      onClick: () => setView({ name: 'home' }),
    },
    {
      key: 'test',
      label: 'Typing Test',
      icon: <IconBolt />,
      active: view.name === 'diagnostic',
      onClick: () => setView({ name: 'diagnostic' }),
    },
    {
      key: 'analytics',
      label: 'Analytics',
      icon: <IconBars />,
      active: view.name === 'history',
      onClick: () => setView({ name: 'history' }),
    },
    {
      key: 'keyboard',
      label: 'Keyboard',
      icon: <IconKeyboard />,
      active: false,
      onClick: () => setView({ name: 'practice' }),
    },
    {
      key: 'practice',
      label: 'Practice',
      icon: <IconTarget />,
      active: view.name === 'practice',
      onClick: () => setView({ name: 'practice' }),
    },
    {
      key: 'courses',
      label: 'Courses',
      icon: <IconGradCap />,
      active: false,
      onClick: goToLessons,
    },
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
              key={item.key}
              type="button"
              className={item.active ? 'nav-link is-active' : 'nav-link'}
              aria-current={item.active ? 'page' : undefined}
              onClick={item.onClick}
            >
              {item.icon}
              {item.label}
            </button>
          ))}
          <button
            type="button"
            className="nav-link"
            aria-expanded={settingsOpen}
            onClick={() => setSettingsOpen((v) => !v)}
          >
            <IconGear />
            Settings
          </button>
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
          <details
            className="settings-menu"
            open={settingsOpen}
            onToggle={(e) => setSettingsOpen(e.currentTarget.open)}
          >
            <summary className="btn btn-ghost btn-small">
              <IconSliders /> Display &amp; feedback
            </summary>
            <div className="settings-panel">
              <label>
                Display name (guest profile)
                <input
                  type="text"
                  value={prefs.displayName}
                  maxLength={24}
                  placeholder="Your name"
                  onChange={(e) => updatePrefs({ displayName: e.target.value })}
                />
              </label>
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
            <p className="free-crown" aria-hidden="true">
              <IconCrown />
            </p>
            <p className="free-title">Free Forever</p>
            <p className="free-sub">No ads. No traps.</p>
            <button
              type="button"
              className="free-pill"
              onClick={() => setView({ name: 'diagnostic' })}
            >
              Just better typing.
            </button>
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
          <p className="sidebar-version">TypeShii v0.1.0</p>
        </div>
      </aside>

      <div className="shell-main">
      <header className="topbar">
        <div className="topbar-welcome">
          <p className="topbar-hello">
            {prefs.displayName.trim()
              ? `Welcome back, ${prefs.displayName.trim()} 👋`
              : 'Welcome to TypeShii'}
          </p>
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
            {(prefs.displayName.trim()[0] ?? 'G').toUpperCase()}
          </span>
        </div>
      </header>

      <main id="main" className="main">
        {view.name === 'home' && (
          <>
            <section className="dash-hero dash-in">
              <HeroKeyboardArt />
              <p className="hero-tagline" aria-hidden="true">
                TYPE · PRACTICE · IMPROVE
              </p>
              <h1>
                Master Touch Typing.
                <br />
                Like a Pro.
              </h1>
              <p className="hero-lede">
                Improve your speed, accuracy and rhythm with real-time analytics,
                pro-level training and a clean, distraction-free experience.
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
                    {latest ? `${fmtWpm(latest.result.rawWpm)}` : '—'}
                    <small> WPM</small>
                  </p>
                  <p className="stat-label">
                    Current Speed
                    {dash.deltaRaw !== null && (
                      <span className="stat-delta">
                        {' '}
                        {dash.deltaRaw >= 0 ? '▲' : '▼'} {Math.abs(dash.deltaRaw).toFixed(1)}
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
                    Accuracy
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
                  <p className="stat-label">Time Today</p>
                </div>
              </div>
              <div className="stat-card">
                <span className="stat-icon" aria-hidden="true">
                  <IconBars />
                </span>
                <div>
                  <p className="stat-value">{fmtInt(dash.totalInserted)}</p>
                  <p className="stat-label">Total Keystrokes</p>
                </div>
              </div>
            </section>

            <div className="dash-grid">
              <div className="dash-col">
                <section className="panel quick-panel dash-in d2" aria-label="Quick typing test">
                  <div className="quick-head">
                    <h2>
                      <IconBolt /> Quick Typing Test
                    </h2>
                    <label>
                      <span className="sr-only">Passage</span>
                      <select
                        aria-label="Quick test passage"
                        value={quickTaskId}
                        disabled={quickStarted}
                        onChange={(e) => {
                          setQuickTaskId(e.target.value);
                          setQuickStarted(false);
                        }}
                      >
                        <option value="EX-QUICK-01">General English</option>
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
                      <p className="quick-passage">
                        <span className="quick-first">{quickFirstWord}</span>
                        {quickRest}
                      </p>
                      <div className="quick-kbd" aria-hidden="true">
                        <VirtualKeyboard nextChar={quickTask.targetText[0]} />
                      </div>
                      <p className="muted quick-meta">
                        {bundledSegmenter.count(quickTask.targetText)} characters · about{' '}
                        {quickTask.estimatedSeconds}s · scored by the canonical engine ·
                        nothing leaves this browser
                      </p>
                      <div className="quick-foot">
                        <span className="quick-timer">
                          <IconClock /> 00:00
                        </span>
                        <span className="quick-progress" aria-hidden="true" />
                        <button
                          type="button"
                          className="quick-start-btn"
                          onClick={() => setQuickStarted(true)}
                        >
                          Start
                        </button>
                      </div>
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

                  <section className="panel dash-in d3" aria-label="Achievements">
                    <div className="panel-head">
                      <h3>
                        <IconTrophy /> Achievements
                      </h3>
                      <button
                        type="button"
                        className="linklike"
                        onClick={() => setView({ name: 'history' })}
                      >
                        See all
                      </button>
                    </div>
                    <div className="achievement-row">
                      {dash.achievements.map((a, i) => {
                        const icons = [<IconStar key="s" />, <IconBolt key="b" />, <IconTarget key="t" />, <IconCrown key="c" />];
                        return (
                          <div
                            key={a.label}
                            className={`achievement${a.earned ? ' is-earned' : ''}`}
                          >
                            <span className="achievement-badge" aria-hidden="true">
                              {icons[i]}
                            </span>
                            <span className="achievement-label">{a.label}</span>
                            <span className="achievement-state">{a.sub}</span>
                          </div>
                        );
                      })}
                    </div>
                    <p className="muted small">
                      Achievements reward real evidence from your sessions — never streaks
                      or time served.
                    </p>
                  </section>
                </div>
              </div>

              <aside className="dash-rail dash-in d2" aria-label="Performance summary">
                <section className="panel perf-panel">
                  <h3>
                    <IconBars /> Your performance
                  </h3>
                  {latest ? (
                    <>
                      <div className="perf-top">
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
                      <div className="perf-rows">
                        <div className="perf-row">
                          <span className="perf-row-icon" aria-hidden="true">
                            <IconBolt />
                          </span>
                          <div>
                            <p className="perf-row-value">{fmtWpm(latest.result.rawWpm)} WPM</p>
                            <p className="perf-row-sub">Net: {fmtWpm(latest.result.netWpm)} WPM</p>
                          </div>
                        </div>
                        <div className="perf-row">
                          <span className="perf-row-icon" aria-hidden="true">
                            <IconBolt />
                          </span>
                          <div>
                            <p className="perf-row-value">{fmtWpm(latest.result.rawCpm)} CPM</p>
                            <p className="perf-row-sub">Raw characters per minute</p>
                          </div>
                        </div>
                        <div className="perf-row">
                          <span className="perf-row-icon perf-row-icon-gold" aria-hidden="true">
                            <IconTrophy />
                          </span>
                          <div>
                            <p className="perf-row-value">
                              {dash.tier === 'Getting started' ? dash.tier : `${dash.tier} Tier`}
                            </p>
                            <p className="perf-row-sub">From your unlocked achievements</p>
                          </div>
                        </div>
                      </div>
                      </div>
                    </>
                  ) : (
                    <p className="muted">
                      Complete a session and your accuracy ring, speed and history will
                      appear here — computed from that session only.
                    </p>
                  )}
                <div className="perf-trend">
                  {dash.trendCoords.length >= 2 ? (
                    <>
                      <svg
                        className="trend-svg"
                        viewBox="0 0 260 66"
                        role="img"
                        aria-label={`Net speed trend over your last ${dash.trendCoords.length} sessions`}
                      >
                        <text x="0" y="12" className="trend-axis">
                          {Math.round(Math.max(...dash.trendCoords.map((p) => p.value)))}
                        </text>
                        <text x="0" y="62" className="trend-axis">
                          {Math.round(Math.min(...dash.trendCoords.map((p) => p.value)))}
                        </text>
                        <polyline
                          points={dash.trendCoords.map((p) => `${p.x},${p.y}`).join(' ')}
                          className="trend-line"
                        />
                        {dash.trendCoords.map((p, i) => (
                          <circle key={i} cx={p.x} cy={p.y} r="3" className="trend-dot" />
                        ))}
                      </svg>
                      <div className="trend-days" aria-hidden="true">
                        {dash.trendCoords.map((p, i) => (
                          <span key={i}>{p.day}</span>
                        ))}
                      </div>
                      <ul className="sr-only">
                        {dash.trendCoords.map((p, i) => (
                          <li key={i}>
                            {p.label}: {p.value.toFixed(1)} WPM
                          </li>
                        ))}
                      </ul>
                      <p className="muted small">
                        Net WPM over your last {dash.trendCoords.length} sessions.
                      </p>
                    </>
                  ) : (
                    <p className="muted">
                      Complete at least two sessions to see your speed trend here.
                    </p>
                  )}
                </div>

                <div className="perf-heatmap">
                  <h4>
                    <IconKeyboard /> Keyboard Heatmap
                  </h4>
                  <MiniHeatmap />
                  <p className="muted small">
                    Per-key colouring arrives with the skill-evidence model (Phase 5) —
                    today’s results keep session metrics only, so no key can be honestly
                    coloured yet.
                  </p>
                </div>
                </section>

                <section className="panel keep-going-panel">
                  <div className="keep-going-row">
                    <div>
                      <h3>
                        Keep going
                        {prefs.displayName.trim() ? `, ${prefs.displayName.trim()}` : ''}!
                      </h3>
                      <p className="muted">
                        {dash.deltaNet !== null && dash.deltaNet > 0
                          ? "You're getting faster. The next milestone is closer than you think."
                          : homeRecommendation
                            ? `${homeRecommendation.title} is your suggested next step.`
                            : 'Your next milestone is closer than you think.'}
                      </p>
                      {homeRecommendation ? (
                        <button
                          type="button"
                          className="btn btn-primary btn-small"
                          onClick={() => openTask(homeRecommendation.task)}
                        >
                          Start: {homeRecommendation.task.title}
                        </button>
                      ) : (
                        <button
                          type="button"
                          className="btn btn-primary btn-small"
                          onClick={() => setView({ name: 'diagnostic' })}
                        >
                          Start diagnostic
                        </button>
                      )}
                    </div>
                    <svg className="keep-going-bars" viewBox="0 0 56 44" aria-hidden="true">
                      <rect x="2" y="30" width="8" height="12" rx="1.5" />
                      <rect x="14" y="24" width="8" height="18" rx="1.5" />
                      <rect x="26" y="16" width="8" height="26" rx="1.5" />
                      <rect x="38" y="8" width="8" height="34" rx="1.5" />
                      <path d="M4 26 L20 18 L34 12 L52 4" className="keep-going-arrow" />
                      <path d="M44 3h8v8" className="keep-going-arrow" />
                    </svg>
                  </div>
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
