# TS-BUILD-002 — Gap Analysis & Implementation Plan

**Baseline:** `60da801` on `main` (TS-BUILD-001 complete). **Spec:**
`VALIDATION_TEST_MATRIX.md` (canonical ID definitions), `FIRST_BUILD_MILESTONE.md`,
`TS-BUILD-001_EVIDENCE.md` §NOT RUN rows.

## ID-definition correction (preserved, not invented)

The TS-BUILD-002 assignment text labels “IN-004: selection replacement,
IN-005: forward-delete”. The canonical matrix in `docs/06-delivery/`
defines the opposite:

- **IN-004 = Delete forward** — correct range removal
- **IN-005 = Select and replace** — before/after buffer *and selection* reconcile

This milestone implements the **canonical matrix definitions** and records
the assignment-text swap here so evidence stays traceable. IN-007 = Undo/redo.

## Gap analysis (from TS-BUILD-001 evidence)

| Workstream | Current state | Gap |
|---|---|---|
| A Cross-browser | Chromium project only (local + CI green, run 47779702903) | Firefox + WebKit projects, browser binaries in CI, per-browser outcomes; WebKit ≠ Safari claim explicitly avoided |
| B Real clipboard | Synthetic paste-event sequences only (IN-008 qualified) | Real `navigator.clipboard.writeText` + granted permissions + actual Ctrl+V; blocked-policy variant; export must not contain pasted text |
| C Editing IN-004/005/007 | Unit-only (TV-403/404/409/410) | Browser tests with real key interactions. Harness already supports `free` editing mode (sequential caret-lock would defeat forward-delete/selection tests — configuration, not a product change) |
| D PF-001 latency | NOT RUN | Repeatable benchmark on LONG fixture: warm-up separated, ≥200 samples, median/p95/min/max, environment recorded, no invented threshold (matrix defines none; `QUALITY_ATTRIBUTES` requires measured budgets, not guessed ones) |
| E Privacy regression | Whitelist redactor unit-tested with flat poison fields | Nested-metadata poison (e.g. inside `selectionBefore`, inside a cast result object) — **known weakness to fix**: redactor currently passes selection objects through by reference |

## Execution plan

1. **E first (narrow fix):** selection objects whitelisted field-by-field in
   `redactRecord`; defensive deep-strip of text-bearing keys in the exported
   result copy; nested-poison unit tests. No scoring changes.
2. **C:** new `tests/browser/editing.spec.ts` — IN-004 forward-delete
   (free mode, ArrowLeft×4 + Delete×2 on known target), IN-005 select-replace
   (Shift+ArrowLeft×4 + type replacement), IN-007 undo/redo (typing, Ctrl+Z,
   redo shortcut with per-browser fallback, buffer-state assertions).
   Assertions via exported telemetry/result (kind, counts, replacementCount,
   first-attempt unavailable in free mode, final accuracy) + harness status.
3. **B:** new `tests/browser/clipboard.spec.ts` — real clipboard write +
   Ctrl+V under `paste_excluded` and `paste_blocked`. Chromium is the primary
   evidence path; Firefox/WebKit attempt the same flow and, if the platform
   refuses clipboard APIs, `test.skip` with the exact reason recorded in
   evidence (never silently passed). Export asserted free of pasted text.
4. **A:** add `firefox` (Desktop Firefox) and `webkit` (Desktop Safari)
   projects to `playwright.config.ts`; run existing harness suite on all
   three; browser-specific branches only where event behaviour legitimately
   differs (undo shortcut, clipboard capability). CI installs all three
   browsers (`--with-deps`).
5. **D:** `tests/benchmark/pf001.spec.ts` + `playwright.bench.config.ts`
   (`npm run benchmark`, separate from the functional suite): LONG fixture,
   30-key warm-up discarded, 200 measured key presses; per-sample =
   in-page `performance.now()` immediately before CDP key dispatch →
   next `requestAnimationFrame` timestamp (frame-quantised; includes CDP
   transport — stated in results). Writes `benchmark-results/pf001.json`
   with stats + environment; CI runs it (Chromium) and uploads the artifact.
   **No threshold asserted** — PF-001 defines measurement, not a budget.
6. **Evidence:** `TS-BUILD-002_EVIDENCE.md` — commit SHA, Actions URL,
   per-browser versions/totals, clipboard method, IN-004/005/007 outcomes,
   PF-001 stats + methodology, privacy results, remaining NOT RUN rows.
   Update this plan's status section on completion.

## Constraints honoured

No formula/timing-semantics changes (except proven-defect fixes with
regression tests), no package renames, no backend/auth, no product redesign,
no silent skips: every skipped/failed platform cell gets an exact reason.

## Completion status — DONE (2026-12-07)

Implementation commit `7f7957b2199cb65ac3f877c5cd7fa06cb52b3350`; CI run
47797153984 **success** (33/33 browser tests across Chromium/Firefox/WebKit,
79 unit, PF-001 benchmark artifact). Local Windows/ARM64 run also green
(79 unit, 33 browser across the three engines, benchmark recorded).
Real clipboard proven on all three engines (no skips taken). Full details,
per-browser totals, PF-001 distributions and remaining NOT RUN rows:
`TS-BUILD-002_EVIDENCE.md`.
