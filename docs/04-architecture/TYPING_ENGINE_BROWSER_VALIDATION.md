# TS-ENGINE-002 — Browser Input and Measurement Validation Plan

**Document ID:** TS-ENGINE-002  
**Version:** 0.1.0  
**Status:** Validation plan and architecture decisions; no browser execution has been performed by this document  
**Date:** 2026-12-05  
**Depends on:** TS-ENGINE-001

## 1. Purpose

Translate the canonical measurement rules into a browser implementation contract and a repeatable validation programme. This document distinguishes:
- standards-defined behaviour;
- browser/platform behaviour that must be tested;
- TypeShii implementation decisions; and
- validation that remains outstanding until a prototype is run in real browsers.

No claim of cross-browser validation is made until the test matrix is executed against actual browser builds and operating systems.

## 2. Browser support policy

### 2.1 Proposed supported browser families

For the first public release, support the latest two stable major releases of:
- Chromium desktop (Chrome and Edge);
- Firefox desktop;
- Safari on macOS;
- Safari on iOS/iPadOS;
- Chrome on Android.

The exact minimum versions must be frozen at release planning time, not guessed months in advance.

Unsupported or unverified browsers may still allow ordinary practice, but the UI must not promise comparable assessment results when required input behaviour fails capability checks.

### 2.2 Device coverage

Validation must include:
- Windows 11 x64 and ARM64 desktop/laptop;
- macOS current supported versions;
- iOS/iPadOS physical devices;
- Android physical devices;
- physical keyboard input;
- touch-screen software keyboard input;
- at least one non-US layout;
- at least one IME composition workflow.

A virtual keyboard is a valid text input modality, but it is not equivalent to a physical keyboard for physical-key or finger-zone analytics.

## 3. Input surface decision

### 3.1 Decision: native textarea as the canonical editing host

Use a native `<textarea>` as the primary scored input surface for standard sequential typing tasks.

Reasons:
- stable plain-text value model;
- browser-native selectionStart/selectionEnd and selection direction;
- browser-native IME and mobile keyboard integration;
- lower DOM editing complexity than contenteditable;
- straightforward pre/post value snapshots;
- accessible native control semantics.

The visual passage may be rendered separately, but the textarea remains the authoritative editing host. Do not build the initial engine around a contenteditable rich-text editor.

### 3.2 Alternatives considered

| Option | Benefits | Risks | Decision |
|---|---|---|---|
| `textarea` | Plain-text value, native selection, IME and mobile keyboard | Limited rich inline rendering; styling/overlay work required | Select |
| `contenteditable` | Rich rendering and per-character visualisation | DOM mutation complexity, browser-specific editing behaviour, selection/range complexity | Defer |
| Hidden input + custom keyboard capture | Full visual freedom | Weak native accessibility/IME behaviour; recreates browser editing | Reject for core engine |
| Custom EditContext | Potentially purpose-built text editing | Newer API, support maturity and platform coverage must be proven | Revisit only after broad support |

### 3.3 React integration

The input host should be treated as an imperative browser editing surface:
- avoid forcing a React controlled-value rewrite on every keystroke;
- let the browser perform the edit;
- read the actual value in the `input` event;
- update derived visual state without replacing the active editing value;
- preserve selection and composition;
- use a controlled reset only at explicit task boundaries or recovery.

Any framework integration must be tested for IME stability, caret preservation and dropped-input regressions.

## 4. Event capture contract

### 4.1 Required event observations

Observe:
- `beforeinput` for operation intent and pre-edit selection snapshot;
- `input` for actual post-edit value;
- `keydown` / `keyup` only for supplementary physical key context;
- `compositionstart`, `compositionupdate`, `compositionend`;
- `paste` for paste policy and metadata;
- `cut` where relevant;
- `focus`, `blur`;
- `visibilitychange`;
- page lifecycle events for recovery, where supported.

Never count text by keydown alone.

### 4.2 Transaction model

Each editing transaction contains:
- monotonically increasing local sequence number;
- monotonic timestamp;
- pre-edit value snapshot or compact state;
- pre-edit selection start/end/direction;
- beforeinput `inputType`, `data`, `isComposing`, `cancelable` where available;
- actual post-input value;
- post-edit selection;
- composition state;
- source classification and confidence;
- resulting inserted and deleted grapheme clusters;
- metadata quality flags.

The `input` event and actual textarea value are authoritative for whether the buffer changed. `beforeinput` describes intent and is not sufficient proof of the final edit.

### 4.3 Deduplication

A single user action may produce several related events. The adapter must:
- assign one canonical transaction to one actual buffer mutation;
- avoid double-counting composition updates and composition commits;
- reconcile paste event plus beforeinput/input;
- ignore synthetic events as proof of trusted physical activity;
- handle browser extension/autocorrect mutations that do not produce the expected event sequence by detecting value divergence at safe reconciliation points.

### 4.4 Missing or inconsistent metadata

If `beforeinput` is absent:
- capture the last known pre-edit value and selection;
- reconcile the actual value in `input`;
- classify the operation as inferred.

If `inputType` is unknown:
- use actual before/after diff;
- mark operation classification as degraded.

If the post-input buffer cannot be reconciled deterministically:
- mark the session `measurement_degraded`;
- suppress affected metrics from comparable records;
- do not invent a result.

## 5. IME and composition validation

Test at minimum:
- Japanese IME conversion and candidate selection;
- Chinese Pinyin IME candidate selection;
- Korean composition;
- dead-key accent composition;
- composition cancellation;
- replacement of an existing selection by a composition commit;
- composition while the page loses focus;
- composition commit immediately followed by another text insertion.

Rules:
- provisional composition text is not a committed insertion;
- final committed text is counted once;
- cancellation does not count as insertion;
- the final textarea value wins over event `data`;
- never prevent default on composition updates;
- never rewrite the textarea value while composition is active.

The W3C Input Events Level 2 Working Draft specifies composition-related `beforeinput` and `input` events as non-cancelable during composition and describes `insertCompositionText`. It is a Working Draft, and its test suite and implementation reports remain work in progress. The engine therefore must use feature detection and actual buffer reconciliation rather than assume perfect implementation parity.

## 6. Paste, autocorrect and accessibility policy

### 6.1 Default task configuration

- Controlled assessment: `paste_excluded` is the robust default.
- A task may use `paste_blocked` only when it has a clear accessibility alternative and the browser can reliably prevent the relevant paste operation.
- General practice: `paste_allowed`, with paste volume disclosed separately and keyboard-only speed not inflated by pasted text.

### 6.2 Why not universally block paste?

Paste can be an assistive workflow or part of an accessibility setup. Blocking it without alternatives would exclude some users. Paste handling must not be treated as a misconduct detector.

### 6.3 Autocorrect

The engine records actual committed text changes. Where browser/platform settings allow autocorrect to be disabled for a test surface, the user must be informed. Do not attempt to override operating-system behaviour silently.

### 6.4 Assistive technology

Validate:
- screen-reader typing and announcements;
- on-screen keyboard;
- speech-to-text input where supported;
- switch and alternative input workflows;
- keyboard navigation to and from the typing surface.

Results produced through non-physical input must remain usable as text-entry measurements, but must not be labelled physical keyboard speed.

## 7. Unicode implementation decision

### 7.1 Canonical requirement

The engine must use a deterministic, version-pinned extended grapheme cluster segmentation implementation. Native runtime `Intl.Segmenter` alone is not sufficient as the historical scoring authority because its Unicode data version is supplied by the host runtime and may differ across browsers and operating systems.

### 7.2 Current candidate assessment

`unicode-segmenter` is a strong candidate:
- MIT licensed;
- TypeScript declarations;
- small, zero-dependency implementation;
- official Unicode segmentation test suite coverage described by its maintainers;
- supports older browser runtimes;
- current inspected release line documents Unicode 17.0.0.

However, the current candidate inspected is based on Unicode 17.0.0 / UAX #29 Revision 47, while Unicode 18.0.0 / Revision 49 is now published. Therefore it must **not** be represented as Unicode 18 compliant.

### 7.3 Decision

Adopt a segmentation adapter boundary now. Select `unicode-segmenter` as the provisional v1 implementation candidate only if the product chooses to baseline Unicode 17.0.0 for the first release and accepts that version's coverage.

Do not use native `Intl.Segmenter` to produce authoritative persisted metrics. It may be used for non-authoritative display segmentation, or as a differential test oracle, with runtime version recorded.

Before implementation lock:
1. verify the selected package release and exact Unicode data version;
2. run its implementation against the official matching `GraphemeBreakTest.txt`;
3. assess Unicode 18 changes relevant to TypeShii's supported scripts;
4. either pin Unicode 17.0.0 or select a verified Unicode 18 implementation;
5. record package version, integrity hash, license and Unicode data version.

### 7.4 Upgrade policy

Unicode segmentation upgrades create a new measurement-policy/segmentation version. Historical results are not silently rewritten. If TypeShii provides recalculated results, preserve both original and recalculated values.

## 8. Keyboard layout and key-event validation

Validate:
- US QWERTY;
- UK QWERTY;
- German QWERTZ;
- French AZERTY;
- Dvorak;
- Colemak;
- at least one non-Latin input layout;
- numpad entry;
- dead keys and AltGr;
- physical keyboard vs virtual keyboard.

Rules:
- generated text is authoritative for text correctness;
- `KeyboardEvent.key` describes key meaning under the current layout;
- `KeyboardEvent.code` describes physical key position;
- neither reliably reveals the finger used;
- do not require `Keyboard.getLayoutMap()` for text scoring;
- physical-position analytics must be marked unavailable if the browser/input modality cannot provide reliable position metadata.

## 9. Timing and lifecycle validation

Test:
- normal input intervals;
- exactly 5,000 ms gap;
- 5,001 ms gap;
- repeated held keys;
- browser throttling/background tab;
- laptop sleep/wake;
- focus loss;
- page visibility changes;
- explicit pause/resume;
- network disconnect/reconnect;
- page reload;
- browser crash recovery where possible.

Use monotonic timestamps. Do not assume background timers run at full precision. Timing should be derived from timestamps recorded at actual input transactions, not a repeating interval timer.

## 10. Browser compatibility matrix

The matrix below is a target for prototype validation, not a report of tests already executed.

| Capability | Chromium desktop | Firefox desktop | Safari macOS | Safari iOS | Chrome Android |
|---|---|---|---|---|---|
| textarea value/selection | Must test | Must test | Must test | Must test | Must test |
| beforeinput/input metadata | Must test | Must test | Must test | Must test | Must test |
| composition event sequence | Must test | Must test | Must test | Must test | Must test |
| paste interception/exclusion | Must test | Must test | Must test | Must test | Must test |
| selection replacement | Must test | Must test | Must test | Must test | Must test |
| hidden-tab/focus lifecycle | Must test | Must test | Must test | Must test | Must test |
| monotonic timing | Must test | Must test | Must test | Must test | Must test |
| virtual keyboard input | N/A / device-specific | N/A / device-specific | N/A / device-specific | Must test | Must test |
| non-US layout | Must test | Must test | Must test | Must test | Must test |

Release gate: no cell may be described as passed until evidence from a named browser/OS/device build is attached to the validation report.

## 11. Validation harness design

Create a dedicated internal test page with:
- editable textarea;
- event timeline;
- pre/post value and selection snapshots;
- composition state display;
- inputType/data/cancelable metadata;
- monotonic timestamps;
- derived grapheme diff;
- measurement output;
- exportable redacted diagnostic bundle.

Privacy constraints:
- diagnostics must not upload automatically;
- provide synthetic sample mode;
- typed user text must be redacted by default;
- test runs use generated passages;
- logs expire after the test session unless the tester explicitly exports them.

## 12. Acceptance criteria

TS-ENGINE-002 is complete only when:
1. the browser matrix has been executed on declared builds;
2. textarea input preserves composition and caret state in supported environments;
3. no double-counting occurs for IME or paste;
4. the canonical adapter reconciles actual value changes;
5. scoring fixtures match TS-ENGINE-001 expected values;
6. segmentation passes the official test file for the pinned Unicode version;
7. network loss does not block local input;
8. accessibility input pathways are documented and do not receive false physical-key labels;
9. performance measurements meet approved budgets;
10. all degraded cases have explicit user-facing behaviour.

## 13. Open validation risks

- Browser and OS updates can change event details without changing the high-level standard.
- Mobile keyboards can commit multi-character replacements and autocorrect.
- Browser extensions may mutate text in ways that do not match trusted user input events.
- A page becoming hidden may not dispatch all expected events before suspension.
- Native runtime Unicode data differs across environments.
- Some assistive technologies may use paste or programmatic insertion pathways.
- A five-second idle cap may overcount or undercount active time in unusual writing patterns.
- Physical keyboard location is not guaranteed for virtual or remapped devices.

## 14. Research references

- W3C Input Events Level 2, Working Draft 20 November 2026: https://www.w3.org/TR/input-events-2/
- W3C UI Events: https://www.w3.org/TR/uievents/
- W3C KeyboardEvent `key` values, Recommendation 22 April 2025: https://www.w3.org/TR/uievents-key/
- W3C KeyboardEvent `code` values, Recommendation 22 April 2025: https://www.w3.org/TR/uievents-code/
- Unicode UAX #29, Unicode 18.0.0 / Revision 49: https://www.unicode.org/reports/tr29/tr29-49.html
- Unicode 18.0.0 GraphemeBreakTest data: https://www.unicode.org/Public/18.0.0/ucd/auxiliary/GraphemeBreakTest.txt
- MDN InputEvent: https://developer.mozilla.org/en-US/docs/Web/API/InputEvent
- MDN Intl.Segmenter: https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/Segmenter
- unicode-segmenter repository and version data: https://github.com/cometkim/unicode-segmenter

## 15. Handoff

The next implementation-stage prototype must be isolated from product UI and must include:
- a native textarea adapter;
- canonical event transactions;
- deterministic grapheme diff;
- composition deduplication;
- paste policy modes;
- measurement core integration;
- golden fixtures;
- browser diagnostic export.

Do not start the full typing workspace until this prototype passes the acceptance criteria.
