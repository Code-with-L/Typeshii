# TypeShii

Typing mastery for adults and professionals: a short diagnostic, structured
Foundations lessons, targeted practice and realistic text — all scored by
one canonical, deterministic typing engine. Speed, accuracy and completion
are always reported separately; there is no composite score, no punitive
streaks, and essential learning is free, ad-free and private by default.

> The 35 source documents (v0.6.0) live in [`docs/`](docs/) and are the
> product source of truth. [`BUILD_PLAN.md`](BUILD_PLAN.md) records the
> phased plan and the decisions made for this build.

## Run it

Requires Node ≥ 20.

```bash
npm install
npm run dev        # http://localhost:5173
```

Other scripts:

```bash
npm test           # engine golden-vector + adapter suites (Vitest)
npm run typecheck  # strict TypeScript, engine + web
npm run build      # production build of the web app
```

## Current status — Phases 0–4 built

| Phase | State |
|---|---|
| 0 · Validation spikes | Done in code: native-`<textarea>` adapter design, pinned Unicode segmentation, golden fixtures TV-001…TV-410 as executable tests. Real-browser/device matrix (Safari, mobile, IME hardware) is still **pending manual evidence** — see below. |
| 1 · Canonical engine | Done: `packages/engine` — pure deterministic core + textarea browser adapter. 66 tests passing (engine + adapter + content integrity). |
| 2 · Guest workspace + diagnostic | Done: React/Vite/TS client, Obsidian (dark) default with Chalk (light) toggle, baseline diagnostic flow, practice/Apply tasks, local history. |
| 3 · Foundations lessons | Done: all 12 lessons playable end-to-end (instruction → guided practice → independent check; knowledge checks for 001/002; results review for 012) with completion recorded separately from proficiency. |
| 4 · IndexedDB persistence | Done: history, lesson progress and recoverable session checkpoints in IndexedDB (localStorage fallback; Phase-2 history migrated automatically). Restored sessions preserve counts, first-attempt evidence and timing accumulators exactly. |
| 5–9 | Skill model/recommender, transfer/retention pools, analytics, backend sync, hardening/pilot — planned, see `BUILD_PLAN.md`. |

## The engine contract (v1)

One engine for diagnostics, lessons, practice and professional tasks
(`packages/engine`, framework-free TypeScript):

- **Source of truth** is the actual post-input `<textarea>` buffer.
  `keydown` never counts text; IME provisional composition is never
  counted; the committed composition is counted exactly once.
- **Counting unit** is the extended grapheme cluster via a pinned,
  bundled segmenter (`unicode-segmenter@0.17.3`, Unicode 17.0.0 /
  UAX #29 Rev 47 — deliberately *not* labelled Unicode 18). Comparison
  sequences are NFC-normalised per grapheme (`nfc-per-grapheme-v1`);
  the learner's raw input is never rewritten.
- **Formulas** (`typeshii-measure-v1.0.0`): raw WPM = committed inserted
  graphemes ÷ 5 ÷ active minutes; net WPM = correct final target
  graphemes ÷ 5 ÷ active minutes. First-attempt accuracy, final accuracy
  and completion are separate percentages. Undefined values are `null`.
- **Timing**: monotonic clock; session activates on first committed
  character; gaps between committed inputs count up to a 5-second cap
  (excess is idle-excluded); no trailing idle; pauses (explicit, focus
  loss, hidden page) stop active time; resume is always explicit.
- **Paste** never inflates keyboard-entry speed: pasted graphemes are
  reported separately and the result is labelled non-comparable.
- **Privacy**: keystrokes are processed locally; no network request per
  keystroke; arbitrary typed text is not retained by default.
- **Honesty**: the browser cannot observe which finger pressed a key.
  The guidance keyboard highlights the next expected key as a teaching
  aid only.

## Repository layout

```
docs/                  # 35 source specifications (v0.6.0), unmodified
packages/engine/       # canonical engine: measurement core + textarea adapter
apps/web/              # React + Vite + TypeScript guest client
BUILD_PLAN.md          # phased master plan with exit gates
```

## Known limitations (honest list)

- Browser/IME validation so far: engine adapter logic (jsdom), plus a
  full real-keystroke pass in Chromium (type → correct → results) on a
  Windows desktop. Safari/Firefox/mobile-virtual-keyboard/real IME
  hardware evidence is still to be collected (TS-ENGINE-002 matrix).
- Paused/wall duration spanning a page reload is approximate (the two
  monotonic clock epochs are unrelated); active time is exact. Paused
  time after a restore counts from the restore moment.
- Recommendation thresholds in the web client are provisional Phase-2
  rules; the skill-model recommender and pilot calibration are Phase 5/9.
- All passages are original TypeShii draft text pending editorial pilot.
