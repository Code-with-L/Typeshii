# TS-BUILD-001 — Evidence Record

**Milestone:** Typing Engine Validation Harness (`FIRST_BUILD_MILESTONE.md`)
**Date:** 2026-12-07
**Base commit before this change set:** `c8372b5` (docs v0.9.0 sync included)
**Plan:** `TS-BUILD-001_PLAN.md` (same folder)

## Environment actually tested

| | |
|---|---|
| OS | Windows 11 Home (10.0.26300), x64 |
| Node / npm | v26.4.0 / 11.x (lockfile-pinned deps) |
| Browser | Chromium Headless Shell 159.0.8154.6 via Playwright 1.65.2 (headless, local + CI) |
| Input | Playwright keyboard pipeline (CDP `Input.dispatchKeyEvent`) into a real Chromium textarea — genuine browser input events, **not** a physical keyboard, not real IME hardware |
| CI | GitHub Actions `ubuntu-latest`, Node 22 — see run link added after push |

No other browser/OS/device was executed in this milestone. Safari, Firefox,
Edge, iOS/iPadOS, Android, non-US layouts, real Japanese/Chinese/Korean IME,
dead-key hardware and screen readers remain **NOT RUN** (matrix §4).

## Commands run and results (this session, exact)

| Command | Result |
|---|---|
| `npm run typecheck` | PASS (strict, engine + web) |
| `npm test` | **PASS — 78 tests, 5 files** (engine goldens incl. TV-001…410 fixtures, grapheme conformance, jsdom adapter + telemetry, harness diagnostics redaction, content) |
| `npm run build` | PASS (Vite production build; harness is a lazy dev-only chunk) |
| `npm run test:browser` | **PASS — 6/6 Chromium tests** (see matrix below) |
| `npx playwright install chromium` | Installed matching Chromium 159 headless shell (required; initial run failed on missing browser binary — environment setup, not a product failure) |

CI (`.github/workflows/ci.yml`): typecheck → unit → build → Playwright
Chromium. **First CI run: PASS** —
https://github.com/Code-with-L/Typeshii/actions/runs/47779702903
(commit `760f62b`, ubuntu-latest, Node 22, 2026-12-07).

## VALIDATION_TEST_MATRIX outcomes

Legend: **PASS-B** = executed in Chromium browser test · **PASS-U** = unit
(jsdom/deterministic core) evidence only · **NOT RUN** = no execution evidence.

| ID | Status | Evidence |
|---|---|---|
| IN-001 insert | PASS-B | Playwright typing, transaction timeline + metrics (test 1) |
| IN-002 multi-char diff | PASS-B | Paste/composition multi-grapheme diffs reconciled (tests 2, 4) |
| IN-003 backspace | PASS-B | Wrong char → Backspace → corrected; export shows `text_delete_backward`, first-try 97.7% vs final 100% (test 1) |
| IN-004 delete forward | PASS-U only | Pure-core transaction test; no browser execution → **NOT RUN (browser)** |
| IN-005 select & replace | PASS-U only | TV-404 pure-core; no browser execution → **NOT RUN (browser)** |
| IN-006 cursor move / early edit | PASS-U only | Sequential-violation suppression unit-tested → **NOT RUN (browser)** |
| IN-007 undo/redo | PASS-U only | TV-409/410 pure-core → **NOT RUN (browser)** |
| IN-008 paste | PASS-B (qualified) | `paste_excluded` labelled non-comparable and `paste_blocked` prevented+flagged, via synthetic paste-event sequences in real Chromium (tests 2–3). OS-clipboard Ctrl+V paste: **NOT RUN** |
| IN-009 rapid typing | PASS-B (bounded) | 45-char rapid automated typing produced deterministic metrics (test 1); no latency budget claimed |
| IN-010 empty submission | PASS-U only | TV-005 null metrics, no div-by-zero → **NOT RUN (browser)** |
| UC-001…UC-005 | PASS-U | Official Unicode 17.0.0 `GraphemeBreakTest.txt` conformance (767 cases) against pinned `unicode-segmenter@0.17.3` — the correct evidence type for segmentation rows |
| UC-006 Japanese IME | PASS-B (qualified) | Synthetic composition events in Chromium: provisional ignored, commit counted once (test 4). **Real Japanese IME: NOT RUN** |
| UC-007 Chinese IME | NOT RUN | No IME environment executed |
| UC-008 Korean composition | NOT RUN | No IME environment executed |
| UC-009 dead-key accent | NOT RUN | No dead-key layout/hardware executed (NFC canonical-equivalence unit-covered) |
| UC-010 GraphemeBreakTest | PASS-U | Full official corpus for the pinned Unicode version passes (see above) |
| TM-001 first insertion | PASS-B/U | Active clock starts at first committed insertion (browser + unit) |
| TM-002 short gap counted | PASS-U | TV-201 |
| TM-003 gap over threshold | PASS-U | TV-203/204 + custom-cap tests; not browser-timed (would need real waits) |
| TM-004 explicit pause | PASS-B | Pause→resume excludes paused time; exported result `pausedDurationMs > 0` (test 5) |
| TM-005 tab hidden | NOT RUN | `visibilitychange` handler exists and is jsdom-covered for blur; hidden-tab execution not performed |
| TM-006 resume | PASS-B | Test 5 |
| TM-007 trailing idle | PASS-U | Unit test (finish long after last input) |
| TM-008 wall-clock change | NOT RUN | Monotonic-by-construction (injected `performance.now()`); no OS clock-change execution |
| TM-009 refresh/recovery | NOT RUN (this milestone) | Checkpoint restore was browser-verified when Phase 4 landed (`6c72188`); not re-executed under TS-BUILD-001 |
| PV-001 console/logs no raw text | PASS-B/U | Telemetry records carry no text fields by construction (unit-enforced); browser console error-free |
| PV-002 export redacted | PASS-B/U | Export contains no typed secret, no key codes (tests 6 + unit whitelist) |
| PV-003 no per-keystroke network | PASS-B | Zero HTTP requests recorded while typing in Chromium (test 6) |
| PF-001 latency budget | NOT RUN | No lower-tier device benchmark executed; no budget claimed |
| PF-002 long passage | NOT RUN | Long fixture exists in harness; not executed as a latency test |
| PF-003 large event history | NOT RUN | Timeline retention capped (2000 records, truncation counted) by construction; not load-executed |
| §4 browser/device matrix | NOT RUN except Windows/Chromium headless above | See environment table |

## Acceptance criteria (FIRST_BUILD_MILESTONE §5)

- [x] Responsive, uncontrolled textarea (React never rewrites value) — Chromium typing tests pass.
- [x] Buffer reconciliation: insert/delete/paste in browser; selection-replace + forward-delete at unit level (gaps above).
- [x] Composition not double-counted — synthetic Chromium + jsdom.
- [x] Pinned, tested segmentation — Unicode 17.0.0 corpus pass.
- [x] Canonical vectors pass — 78 unit tests.
- [x] Monotonic timing, pause/idle exclusion — unit + browser pause test.
- [x] Unsupported attribution returns unavailable — unit (`first_attempt_unavailable_*`).
- [x] Degraded/non-comparable visibly flagged — paste tests.
- [x] No network per keystroke — PASS-B (test 6).
- [x] No raw text in logs/exports by default — PASS-B/U.
- [x] Unit + browser tests in CI — workflow added and first run **passed**:
      https://github.com/Code-with-L/Typeshii/actions/runs/47779702903
- [x] Tested browsers/devices stated exactly — this file.

**Exit decision: CONDITIONAL PASS.** All blocking *implementation* criteria
have executed evidence in Chromium + unit suites. Remaining gaps are
explicitly bounded platform coverage (Safari/Firefox/mobile/real IME/
screen reader/accessibility devices, latency budgets) per §7 — they must be
closed or formally excluded before any browser is called “supported” or any
public launch. This pass authorises the next vertical slice only.

## Defects found and fixed during this milestone

1. **Adapter classification (product bug, found by browser test):**
   Chromium `deleteContentBackward`/`deleteContentForward` inputTypes were
   classified `inferred`; now mapped to `text_delete_backward` /
   `text_delete_forward`. Scoring was unaffected (buffer diff is truth);
   diagnostics kind is now correct. Regression: telemetry unit test + IN-001 browser test.
2. **Conformance test parser (test bug, not product):** terminal corpus
   boundary initially counted as an internal break; fixed and corpus passes.

## Known limitations / unresolved risks

- Headless Chromium ≠ physical keyboard, real IME, or assistive tech.
- Paste evidence uses synthetic paste-event sequences in Chromium, not OS clipboard paste.
- No performance/latency budgets measured (PF-001…003 NOT RUN).
- Harness is dev-only (`import.meta.env.DEV`, `#harness`); production build contains no harness nav entry.
- Idle-cap override exists for validation only; using it in product tasks would be a policy deviation (recorded on results).
