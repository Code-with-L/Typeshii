# TS-BUILD-002 — Evidence Record

**Milestone:** Cross-Browser, Editing and Input-Latency Evidence
**Implementation commit:** `7f7957b2199cb65ac3f877c5cd7fa06cb52b3350`
**GitHub Actions run (implementation commit):** https://github.com/Code-with-L/Typeshii/actions/runs/47797153984 — **success**
**Plan:** `TS-BUILD-002_PLAN.md` (same folder; includes the IN-004/IN-005
canonical-ID correction: IN-004 = delete forward, IN-005 = select-and-replace
per `VALIDATION_TEST_MATRIX.md`).

## 1. Environments actually tested

| Environment | OS / runtime | Browsers (actual versions) |
|---|---|---|
| **Local** | Windows 11 Home 10.0.26300, win32/arm64, Node v26.4.0 | Chromium 159.0.8154.6 (native), Firefox 159.0 (x64 binary, emulated), WebKit 27.2 / Playwright webkit v2388 (x64 binary, emulated) |
| **CI** | GitHub Actions `ubuntu-latest` (linux/x64), Node 22.23.5 | Chromium 159.0.8154.6, Firefox 159.0, WebKit 27.2 — all headless Playwright builds |

Input was Playwright's keyboard/clipboard automation into real browser
engines — **not** physical keyboards, not real Safari/macOS/iOS, not
hardware IME. Playwright WebKit results are WebKit-engine evidence only.

## 2. Test totals (exact)

| Suite | Local | CI (run 47797153984) |
|---|---|---|
| Typecheck (strict) | PASS | PASS |
| Unit (`npm test`) | **79 passed** | **79 passed** |
| Production build | PASS | PASS |
| Browser — Chromium | **11 passed, 0 failed, 0 skipped** | **11 passed** |
| Browser — Firefox | **11 passed, 0 failed, 0 skipped** | **11 passed** |
| Browser — WebKit | **11 passed, 0 failed, 0 skipped** | **11 passed** |
| PF-001 benchmark | PASS (1 test) | PASS (1 test, artifact uploaded) |

Browser suite per project = harness.spec (6) + editing.spec (3) + clipboard.spec (2).

## 3. Workstream B — real clipboard (IN-008 proof path)

Method (no synthetic paste events in this proof): Playwright
`grantPermissions(['clipboard-read','clipboard-write'])` →
`navigator.clipboard.writeText(knownText)` via `page.evaluate` → focus
textarea → actual `Control+v` key press (Meta fallback attempted after).

Outcomes — **all three engines, local and CI**:

- `paste_excluded`: pasted text arrived via real clipboard events,
  `pasteInsertedGraphemes > 0`, keyboard `insertedGraphemes == 0` for the
  pasted content, `comparability == non_comparable`, and the exported
  diagnostics JSON contains **none** of the pasted text.
- `paste_blocked`: real Ctrl+V produced no text in the textarea,
  `pasteAttempts >= 1`, flag `paste_attempt_blocked` present, export clean.

No clipboard test skipped in the final runs (the skip-with-reason path in
the spec exists but was not taken). The earlier synthetic paste-event tests
(harness.spec IN-008/008b) remain as separate, clearly-labelled evidence.

## 4. Workstream C — editing scenarios (real keyboard interaction, free mode)

| ID | Scenario | Evidence (all 3 engines, local + CI) |
|---|---|---|
| IN-004 | Delete forward | Typed 39-char target, ArrowLeft×4, Delete×2: finalEntered 37, correctFinal 37, alignment deletions 2, keyboard inserted still 39, first-attempt `null` (free mode by design), two `text_delete_forward` transactions with del=1/ins=0 |
| IN-005 | Select and replace | Shift+ArrowLeft×4 selected 35–39 (asserted in UI), typing replacement produced exactly one del=4/ins=1 transaction, `replacementCount == 1`, correctFinal 35/39 |
| IN-007 | Undo/redo | Ctrl+Z shrank the buffer (Chromium grouped rapid inserts: −3 chars in one native undo step — granularity is browser-defined, asserted by state not count), redo shortcut chain (Ctrl+Shift+Z → Ctrl+Y → Meta variants) restored it; final accounting `inserted = 6 + restored + 33`, no double-count, final accuracy 100% |

Defect found by IN-005 testing (fixed narrowly in TS-BUILD-001, retained):
identical-prefix replacements legitimately diff deletion-only at grapheme
level — test data was corrected to a non-sharing replacement word; engine
behaviour was correct.

## 5. Workstream D — PF-001 input latency

**Procedure** (`npm run benchmark`, separate Playwright config): harness
LONG fixture, session started, 30 warm-up presses + 30 backspaces discarded,
then 200 measured presses. Each sample is armed **in-page**: a one-shot
`input` listener captures the real input event's `timeStamp`, then resolves
on the next animation frame with `performance.now()` inside the callback.
Sample = frameExec − inputTs. CDP transport is excluded by construction
(an earlier external-roundtrip variant measured ~118 ms of pure automation
overhead and was discarded; a first rAF-timestamp variant produced negative
minima and was likewise discarded — both noted here for honesty).

**PF-001 defines no threshold** — none is asserted. Measured distributions:

| Environment | Browser | n | Median | p95 | Min | Max | Mean |
|---|---|---|---|---|---|---|---|
| Local win32/arm64, Node 26 | Chromium 159 headless | 200 | **60.15 ms** | 71.7 | 41.4 | 94.0 | 60.34 |
| CI linux/x64, Node 22 | Chromium 159 headless | 200 | **13.35 ms** | 15.2 | 3.7 | 16.3 | 12.65 |

Interpretation limits: both are **headless** runs; frame production cadence
in headless shells dominates the local ARM64-emulated result, so these
numbers characterise the automated/headless path, **not** interactive
desktop latency and not a universal guarantee. CI raw JSON is retained as
the run's `pf001-benchmark` artifact.

## 6. Workstream E — privacy/redaction regression

- Nested-poison unit tests pass: secrets embedded inside selection objects
  and inside a cast result object (top-level and nested keys) cannot reach
  the export (field-level selection whitelist + text-key deep-strip added
  this milestone — a real redactor weakness found and fixed narrowly).
- Browser export tests (all engines): typed secret and pasted text absent
  from diagnostic JSON; physical key `code`s dropped from exports.
- Zero HTTP requests recorded while typing (PV-003, Chromium harness test;
  same fake/no-network design in all engines).

## 7. Still NOT RUN (explicit)

- Real Safari (macOS/iOS), real Firefox/Chrome on other OSes, mobile/touch keyboards.
- Real IME hardware or OS input methods (UC-006 remains synthetic-event evidence; UC-007/008/009 NOT RUN).
- Physical keyboards, non-US layouts, dead keys, screen readers (NVDA/VoiceOver/TalkBack).
- Headed/interactive-display latency (PF-001 measured headless only); PF-002 (long-passage degradation) and PF-003 (large-history load) as defined rows.
- IN-006 (cursor-move editing) at browser level; TM-003/005/007/008/009 browser rows (unit/prior evidence only, unchanged from TS-BUILD-001).

## 8. Completion assessment

All TS-BUILD-002 completion criteria are met with executed evidence:
three Playwright projects green in CI **and** locally, real clipboard
proven on all three engines, IN-004/005/007 browser-proven, PF-001
repeatable with recorded distributions, privacy intact, TS-BUILD-001
suite still green (79 unit). Remaining gaps above are bounded platform
coverage (real Safari/devices/IME/assistive tech), not missing
implementation. No TS-BUILD-003 work was started.
