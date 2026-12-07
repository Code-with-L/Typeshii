# TS-BUILD-001 — Implementation Plan (Typing Engine Validation Harness)

**Baseline:** Documentation v0.9.0 (`docs/`, synced into this repo for this milestone)
**Milestone spec:** `FIRST_BUILD_MILESTONE.md` · **Matrix:** `VALIDATION_TEST_MATRIX.md` · **DoD:** `DEFINITION_OF_DONE.md`

## 1. Repository inspection (evidence, 2026-12-07 session)

Existing repo is **not** a blank slate. It already contains Phases 0–4 of the
product plan (`BUILD_PLAN.md`): framework-independent engine
(`packages/engine`), React+Vite+TS product client (`apps/web`), product
typing workspace, lessons, IndexedDB history/checkpoints.

Verified by running `npm test`: **66 tests pass** (engine goldens incl.
TV-001…TV-410 spot fixtures, jsdom textarea-adapter tests, content tests);
strict typecheck and production build pass (previous sessions, re-verified
this milestone). No CI workflow exists yet; no dedicated validation harness
exists; no Playwright/browser tests exist.

### Slice-by-slice gap analysis vs FIRST_BUILD_MILESTONE

| Slice | Status | Gap |
|---|---|---|
| A Data model | Done: session state machine, transaction shape, policy constants, flags, snapshot/restore | Idle-gap cap is a constant, not configurable (Slice E wants config for tests) |
| B Input adapter | Done: beforeinput/input/composition/paste/focus/visibility, buffer-diff reconciliation, no keydown counting | No selection-before/after or raw-event telemetry surface for a harness; no keyup capture |
| C Graphemes | Done: `unicode-segmenter@0.17.3` pinned (Unicode 17.0.0/Rev 47), TV-301…308 spot checks | **Official GraphemeBreakTest corpus not yet run in-repo** (OD-01 evidence) |
| D Alignment/scoring | Done: sequential positional live + edit-distance final alignment, raw/net WPM/CPM, null semantics, first-attempt suppression on non-sequential edits | — |
| E Timing | Done: monotonic (injected clock), 5s cap, pause/focus/visibility, no trailing idle | Cap not configurable per session |
| F Harness UI | Product workspace exists, but **no developer harness**: no timeline, no fixture selector, no selection display, no redacted diagnostic export | **This milestone's main build** |
| Browser tests/CI | jsdom only | **Add Playwright (Chromium) + CI workflow** |

## 2. Blocker assessment

**No blocker prevents implementing TS-BUILD-001.**

- OD-01 (Unicode): bounded fallback already in force — Unicode 17.0.0 pinned
  via `unicode-segmenter@0.17.3`. This milestone adds the official
  `GraphemeBreakTest.txt` (17.0.0) conformance test to close the evidence gap.
- OD-02 (browser matrix): cannot be closed in one session. Bounded fallback =
  executed evidence in Chromium (local + CI) and explicit NOT RUN rows for
  Safari/Firefox/mobile/real-IME/screen-reader. Per FIRST_BUILD_MILESTONE §7
  that is at most a **conditional pass**; no platform is claimed “supported”
  without execution.
- OD-03 (alignment/first-attempt): implemented; ambiguous attribution returns
  unavailable (`first_attempt_unavailable_*` flags).
- OD-04 (5s idle cap): spec default kept; harness may override **for tests
  only**, labelled as a policy deviation in output, never silently.
- OD-06…OD-10 (auth/hosting/schema/legal): out of scope for this milestone
  by definition (FIRST_BUILD_MILESTONE §6 non-goals).

## 3. Implementation plan (this milestone only)

1. **Docs sync:** v0.9.0 structured docs replace the v0.6.0 flat set in
   `docs/` (our R12 detail preserved under `06-delivery/`).
2. **Engine (framework-independent):**
   - `activeGapCapMs` session config (default `ACTIVE_GAP_CAP_MS` = 5000),
     recorded on the result; tests for custom cap.
   - Adapter diagnostics telemetry (backward-compatible optional callbacks):
     transaction details (counts, selection before/after, inputType,
     composing, degraded) and raw-event metadata — **no typed text** in
     telemetry payloads.
   - Grapheme conformance: official Unicode 17.0.0 `GraphemeBreakTest.txt`
     fixture + parser test against the pinned segmenter.
3. **Harness UI** (`apps/web/src/harness/`, dev-only route `#harness`):
   fixture selector (synthetic passages incl. Unicode/combining/emoji/code),
   target display, native textarea (uncontrolled by React state), session
   controls (start/pause/resume/finish/reset), paste-policy + editing-mode +
   idle-cap test controls, live selection/buffer counts, redacted-by-default
   event/transaction timeline, measurement + quality flags, redacted JSON
   diagnostic export (download; nothing uploaded).
4. **Tests:** unit (diagnostics redaction/export, custom cap, conformance),
   jsdom adapter telemetry tests, Playwright Chromium browser tests
   (insert/backspace/replace/paste-policy/composition-event/pause-finish/export).
5. **CI:** GitHub Actions workflow — typecheck, unit tests, build, Playwright.
6. **Evidence record:** `docs/06-delivery/TS-BUILD-001_EVIDENCE.md` with exact
   commands, environment, results and matrix rows actually executed;
   everything else stays NOT RUN.

## 4. Architecture decisions (routine, within brief authority)

- Harness lives inside the existing Vite app as a **dev-only lazy route**
  instead of a second app: reuses the one sound setup (brief §4), keeps the
  learner build free of a harness nav entry, avoids duplicating tooling.
  (FIRST_BUILD_MILESTONE §3 structure is a proposal — “adapt to an existing
  repository”.)
- Engine package name/layout (`packages/engine`) is kept rather than renamed
  to the proposed `typing-core`: it is already the framework-independent core
  used by the product; renaming would churn Phases 0–4 for no evidence gain.
- Telemetry carries counts/metadata only. The harness may *display* synthetic
  fixture text locally, but export is always redacted (PV-002).

## 5. Non-goals respected

No accounts, backend, database changes, curriculum/analytics work, scoring
changes (formulas untouched; cap configurability defaults to current policy),
browser-support claims, or finger-detection language.
