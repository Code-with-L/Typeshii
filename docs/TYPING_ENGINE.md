# TS-ENGINE-001 — Canonical Typing Engine Specification

**Document ID:** TS-ENGINE-001  
**Version:** 0.2.0  
**Status:** Proposed normative product specification; implementation prohibited until the acceptance gate is met  
**Owner:** TypeShii Product / Engineering  
**Date:** 2026-12-05  
**Supersedes:** Initial typing-engine draft in documentation 0.1.0

## 1. Purpose

Define the single canonical browser-based typing engine used by TypeShii diagnostics, lessons, adaptive practice, professional exercises, assessments and progress analytics.

The engine must produce results that are:
- consistent across product environments;
- deterministic for the same event sequence and measurement version;
- explainable to learners;
- robust across common browser editing behaviour and international text;
- privacy-conscious; and
- explicit about limitations and comparability.

This document defines product measurement policy. It does not claim that all typing-test providers use the same formulas.

## 2. Normative language and status

The terms **MUST**, **MUST NOT**, **SHOULD**, **SHOULD NOT** and **MAY** express requirement strength.

This document is a proposed v1 policy. The choices below are the recommended TypeShii defaults. The implementation team must not silently change them. Any change requires a new measurement-policy version and a decision-log entry.

### 2.1 Normative and informative sources

- Unicode Standard Annex #29 defines default segmentation boundaries for grapheme clusters, words and sentences. TypeShii uses its grapheme-cluster guidance for user-perceived character counting. https://www.unicode.org/reports/tr29/
- W3C Input Events Level 2 describes text editing operations and composition event ordering. The current document is a Working Draft, not a W3C Recommendation; implementations must still feature-test browser behaviour. https://www.w3.org/TR/input-events-2/
- W3C UI Events KeyboardEvent `key` values describe the meaning of a key under the active layout. https://www.w3.org/TR/uievents-key/
- W3C UI Events KeyboardEvent `code` values describe physical key position and are intended to be layout-independent. https://www.w3.org/TR/uievents-code/
- MDN documents InputEvent properties including `data`, `inputType` and `isComposing`, with some support variation. https://developer.mozilla.org/en-US/docs/Web/API/InputEvent

There is no single universal web standard mandating one typing-test WPM/net-WPM formula. TypeShii therefore defines its own declared scoring convention.

## 3. Core measurement model

Every completed session produces separate dimensions:

1. **Activity:** inserted text volume and editing activity.
2. **Outcome:** correct final text and completion.
3. **Accuracy:** first-attempt and final-text correctness.
4. **Timing:** wall duration, active duration, pauses and intervals.
5. **Consistency:** timing stability, subject to sufficient sample size.
6. **Task context:** passage, mode, language, layout, difficulty and measurement version.

A single combined score MUST NOT replace these dimensions.

## 4. Counting unit and text model

### 4.1 Canonical text unit

The canonical human-readable text unit is the **extended grapheme cluster** under a pinned Unicode segmentation version.

Examples:
- `a` is normally one grapheme cluster.
- `é` may be represented as one precomposed code point or as `e` plus a combining accent; both should be treated as one grapheme cluster under the applicable segmentation rules.
- Many emoji sequences may contain multiple code points but form one grapheme cluster.
- A multi-code-point Indic or other script sequence may be one grapheme cluster.

The engine MUST NOT use JavaScript UTF-16 `.length` as the character-counting policy.

### 4.2 Unicode versioning

The engine MUST record:
- Unicode segmentation version;
- grapheme segmentation implementation/version;
- comparison normalisation policy version; and
- measurement policy version.

Unicode updates can change segmentation behaviour. Existing historical results MUST remain associated with the version used to calculate them.

### 4.3 Spaces and punctuation

For standard prose typing metrics:
- spaces count as grapheme clusters;
- punctuation counts as grapheme clusters;
- line breaks count only when the passage explicitly includes them as required input;
- tabs count only in tasks that explicitly require tabs;
- navigation keys, modifier keys and non-text commands do not count as inserted characters.

The familiar five-character word unit includes spaces and punctuation present in the counted text. This is a measurement convention, not a claim that every language has five-character words.

### 4.4 Target text versus learner text

The engine MUST preserve:
- exact target text;
- actual learner-entered text;
- edit-operation history needed for scoring;
- comparison policy;
- final text buffer; and
- task-specific exactness rules.

Do not silently trim, case-fold, whitespace-collapse, transliterate or normalise text in a way that changes task meaning.

### 4.5 Comparison modes

Each exercise declares one comparison mode:

- `exact`: code, commands, identifiers, punctuation drills and exact-text assessments; case and whitespace matter.
- `prose`: exact visible characters by default; any allowed equivalence (for example, line-ending normalisation) must be declared in the passage configuration.
- `locale-aware`: comparison uses an explicitly specified locale-aware policy. This is not a default and requires tests for the relevant script/language.

Normalisation is for comparison only. It MUST NOT rewrite the learner's stored input or target passage.

## 5. Speed metrics

Let:
- `T_active` = active typing time in seconds;
- `M_active = T_active / 60`;
- `I` = total committed inserted grapheme clusters during the session, including incorrect and later-corrected insertions;
- `C_final` = number of final grapheme clusters correctly aligned to target positions under the task comparison policy;
- `C_final_buffer` = number of grapheme clusters in the final learner text buffer;
- `W = 5` = standard character divisor for one conventional word unit.

If active time is zero or the relevant denominator is unavailable, speed is `null`, not infinity or zero.

### 5.1 Raw WPM

`raw_wpm = I / (5 * M_active)`

Raw WPM measures committed text-entry activity. It includes:
- incorrect inserted graphemes;
- inserted graphemes later deleted;
- replacement text inserted during corrections;
- inserted text in selection-replacement operations.

It excludes:
- deletion operations themselves;
- cursor movement;
- modifier-only events;
- navigation keys;
- uncommitted IME composition updates;
- rejected input that never changes the text buffer;
- paste in assessment modes where paste is disabled or excluded by policy.

For a task that allows paste, the result MUST be labelled non-comparable to ordinary keyboard-entry raw WPM unless paste volume is excluded from `I` and reported separately.

### 5.2 Net WPM

`net_wpm = C_final / (5 * M_active)`

Net WPM measures correctly completed target text per active minute. It does not subtract a second arbitrary penalty for errors; incorrect final text already fails to contribute to `C_final`.

A corrected error may contribute to net WPM if the final grapheme is correct. Its initial mistake remains visible in first-attempt accuracy and correction metrics.

### 5.3 Raw CPM and net CPM

`raw_cpm = I / M_active`

`net_cpm = C_final / M_active`

These are character/grapheme rates, not words. The UI MUST label them clearly and preserve the same counting policy as WPM.

### 5.4 Accuracy-adjusted alternative formulas

Some typing tests calculate net speed by subtracting errors per minute from gross speed; others calculate net speed from correct words divided by elapsed time. These approaches are not interchangeable.

TypeShii chooses correct-final-grapheme net speed because:
- the result is directly tied to correct target output;
- corrections remain visible as editing effort and first-attempt mistakes;
- there is no opaque extra error penalty layered over the final correctness count;
- it can be reproduced from the final buffer and target alignment.

Do not implement `raw_wpm - errors_per_minute` as a second net-WPM formula.

### 5.5 Rounding and display

- Store full-precision numeric values.
- Do not round intermediate calculations.
- Display WPM and CPM to one decimal place by default.
- Accuracy may display to one decimal place.
- A displayed `0.0` must not be used when the value is undefined; display an unavailable marker.
- API payloads should include unrounded values and the policy version.

## 6. Accuracy metrics

Accuracy MUST be split into at least first-attempt and final accuracy.

### 6.1 First-attempt accuracy

For sequential passage tasks, the engine records the first committed grapheme attempted at each target position.

`first_attempt_accuracy = correct_first_attempt_positions / first_attempted_target_positions * 100`

Rules:
- The first committed grapheme at a target position is immutable for this metric.
- A later correction does not erase the original first-attempt error.
- A target position counts once in the denominator.
- Positions never reached are not in the denominator.
- Extra graphemes beyond the target are tracked as overrun errors and reported separately.
- If the learner makes no committed attempts, accuracy is `null`.

If arbitrary caret movement, selection editing or non-linear editing prevents reliable target-position attribution, the session MUST either:
1. use a deterministic edit-alignment algorithm with a documented tie-break policy; or
2. mark first-attempt accuracy as unavailable for that session.

The initial v1 implementation SHOULD keep the standard test cursor sequential, allowing backspace corrections while avoiding arbitrary caret repositioning during scored passages. Free-edit tasks may use final-text accuracy without claiming a comparable first-attempt score.

### 6.2 Final accuracy

`final_accuracy = correctly_aligned_final_graphemes / final_entered_graphemes * 100`

Where final entered graphemes is zero, accuracy is `null`.

This is a precision-style measure: incorrect extra text reduces the result. It is not the same as passage completion.

### 6.3 Completion

`completion = correctly_aligned_final_graphemes / total_target_graphemes * 100`

Completion answers how much of the target was correctly completed. It MUST be shown separately from accuracy.

### 6.4 Error categories

The engine SHOULD report:
- first-attempt substitutions;
- first-attempt omissions;
- insertions/overruns;
- uncorrected final mismatches;
- corrected errors;
- deletion count;
- replacement count;
- paste-inserted graphemes where applicable.

Do not collapse all editing operations into one generic “mistakes” count.

### 6.5 Correction behaviour

A corrected error:
- remains an error in first-attempt accuracy;
- does not remain a final mismatch if corrected accurately;
- contributes inserted graphemes to raw WPM for each committed insertion;
- contributes only the final correct target grapheme to net WPM;
- is counted in correction activity.

This allows learners to understand both initial precision and final result.

## 7. Worked examples

Assume 60 seconds of active time and a five-character standard word unit.

### Example A — clean typing

- 300 inserted graphemes.
- 300 final target graphemes correct.
- No corrections.

Results:
- raw WPM = 300 / 5 = 60
- net WPM = 300 / 5 = 60
- raw CPM = 300
- net CPM = 300
- first-attempt accuracy = 100%
- final accuracy = 100%
- completion depends on target length.

### Example B — one typo corrected

- 301 committed inserted graphemes: 300 intended characters plus one incorrect character later deleted/replaced.
- 300 final target graphemes correct.
- 1 first-attempt error.
- 300 target positions attempted.

Results:
- raw WPM = 301 / 5 = 60.2
- net WPM = 300 / 5 = 60.0
- first-attempt accuracy = 299 / 300 × 100 = 99.666…%
- final accuracy = 300 / 300 × 100 = 100%
- corrected errors = 1.

This demonstrates why raw and net speed and two accuracy metrics should be separate.

### Example C — one uncorrected typo

- 300 committed inserted graphemes.
- 299 correct final graphemes.
- 300 final graphemes entered.
- 300 target positions attempted.

Results:
- raw WPM = 60
- net WPM = 59.8
- first-attempt accuracy = 99.666…%
- final accuracy = 99.666…%
- completion is based on correct target positions divided by total target length.

### Example D — no input

All speed and accuracy values are `null`; completion is 0% if a target exists and no target positions were completed. Do not divide by zero.

## 8. Timing model

### 8.1 Time values

Track separately:
- `wall_duration_ms`: elapsed real time from session start to end;
- `active_duration_ms`: time included in speed calculations;
- `paused_duration_ms`: explicit or system pause duration;
- `idle_excluded_duration_ms`: elapsed time excluded under the inactivity policy;
- `input_interval_ms`: time between committed text input transactions.

### 8.2 Clock

Use a monotonic high-resolution clock such as `performance.now()` for in-session elapsed intervals. Do not use wall-clock timestamps as the source of interval arithmetic.

Wall-clock timestamps may be stored for audit/history, but clock changes must not alter the session duration calculation.

### 8.3 Active-time policy v1

Proposed default:
- A session becomes active on the first committed text insertion.
- Active time accrues between committed text-input transactions.
- Gaps up to 5,000 ms are included.
- For a gap longer than 5,000 ms, only the first 5,000 ms is included; the excess is classified as idle-excluded time.
- No trailing time after the last committed input is added.
- Explicit pause stops active time immediately.
- Resume restarts timing at the next committed input.
- Page visibility loss or typing-surface focus loss pauses the session and requires explicit resume.
- The policy threshold is versioned and may be adjusted only through a new measurement-policy version.

This cap prevents a learner leaving a test open for several minutes from being charged all that time. It is a product convention, not a physiological definition of active typing.

### 8.4 Session duration

A result MUST display both active duration and wall duration where meaningful. WPM uses active duration only.

### 8.5 Short sessions

Very short sessions can produce unstable speed estimates. Each task defines a minimum valid duration and/or minimum sample size. Below that threshold:
- preserve raw event data needed for local feedback;
- mark the result `insufficient_sample`;
- do not add it to comparable personal records;
- explain why it is not comparable.

## 9. Input event architecture

### 9.1 Source of truth

The actual editable text buffer after each committed input operation is the source of truth for text state.

Keyboard events provide supplementary context; they are not the authoritative record of inserted text.

### 9.2 Event adapter

The browser adapter SHOULD observe:
- `beforeinput`;
- `input`;
- `keydown` and `keyup` for supplementary physical-key context;
- `compositionstart`, `compositionupdate`, `compositionend`;
- focus, blur and visibility changes.

Do not rely exclusively on `keydown` to count text. It misses or misrepresents paste, IME, speech input, autocorrect and other text insertion pathways.

### 9.3 InputEvent fields

Where available, use:
- `inputType` to classify the editing operation;
- `data` as supplementary inserted-text information;
- `isComposing` to identify composition context;
- target ranges where supported.

Feature-test support. W3C Input Events Level 2 is currently a Working Draft and composition updates may be non-cancelable. Always reconcile the actual post-input buffer.

### 9.4 Reconciliation

For every committed input transaction:
1. capture pre-operation buffer and selection;
2. observe the input operation metadata;
3. read the actual post-operation buffer and selection;
4. derive the changed range and inserted/deleted grapheme clusters;
5. classify the operation;
6. update target alignment and scoring state;
7. emit a canonical internal event.

If event metadata is missing or inconsistent, the before/after buffer diff wins for text-state truth. The event may be marked `metadata_degraded`.

### 9.5 Canonical event types

Suggested internal event taxonomy:
- `text_insert`
- `text_delete_backward`
- `text_delete_forward`
- `text_replace_selection`
- `text_replace_range`
- `composition_update` (provisional only; not counted as committed insertion)
- `composition_commit`
- `paste_insert`
- `undo`
- `redo`
- `cursor_move`
- `selection_change`
- `pause`
- `resume`
- `focus_lost`
- `focus_restored`
- `visibility_hidden`
- `visibility_visible`
- `session_complete`
- `session_interrupt`

Events MUST carry monotonic relative time, session sequence number and relevant operation metadata. Avoid storing raw text payloads beyond what the feature requires.

## 10. Corrections, editing and paste

### 10.1 Backspace and delete

Deletion changes the text buffer but does not increment inserted grapheme count. The subsequent replacement insertion does increment raw activity.

### 10.2 Selection replacement

Count newly inserted grapheme clusters in raw activity. Track the removed range separately. Final accuracy is computed from the final buffer. If the engine cannot reliably map first attempts to target positions, mark first-attempt accuracy unavailable.

### 10.3 Paste

Task policy must declare one of:
- `paste_blocked`: prevent paste where technically possible and flag attempted paste;
- `paste_excluded`: allow paste but exclude pasted graphemes from keyboard-entry speed and mark the result non-comparable;
- `paste_allowed`: include it only in a separately labelled text-entry metric, never silently mix it with ordinary keyboard-entry WPM.

Default for controlled typing assessments: `paste_blocked` or `paste_excluded`. Do not treat a paste event as proof of misconduct; it may be an accessibility or assistive-technology pathway.

### 10.4 Undo and redo

Treat undo/redo as editing operations. The final buffer determines final accuracy. Raw insertion activity counts only actual committed inserted graphemes; an undo itself is not an insertion. A redo that restores text counts only if it creates a committed text insertion in the engine's canonical event model. Document browser-specific reconciliation.

### 10.5 Autocorrect and browser replacement

Observe actual buffer changes. Do not assume that one keydown maps to one final character. For controlled assessments, disable application-provided autocorrect where feasible, but do not attempt to override operating-system behaviour without consent.

## 11. IME and composition

- Composition starts at `compositionstart`.
- Intermediate composition updates are provisional and MUST NOT be counted as committed insertions.
- The final committed composition text is counted once, based on the actual buffer delta.
- Composition cancellation contributes no committed inserted graphemes.
- Composition text must not be double-counted across `compositionupdate`, `beforeinput` and `input`.
- Do not interrupt or rewrite active composition.
- A task that cannot support a given IME/browser combination must fail gracefully and must not claim a valid comparable result.

## 12. Session lifecycle and interruptions

States:
- `created`
- `ready`
- `active`
- `paused`
- `interrupted`
- `completed`
- `recoverable`
- `abandoned`
- `persisted`

Rules:
- A session begins in `created`.
- `ready` means instructions/configuration are complete.
- `active` begins on first committed text insertion.
- Explicit pause, focus loss or hidden page transitions to `paused` or `interrupted`.
- Resume is explicit.
- Completion occurs only under the task's completion rule or explicit user submission.
- A network failure does not stop local typing.
- A completed but unsent result becomes `recoverable`/pending persistence.
- A result is `persisted` only after server acknowledgement.
- Abandonment must not be silently represented as a completed assessment.

## 13. Keyboard layout and physical key data

Keep these concepts separate:
- `KeyboardEvent.key`: meaning/value generated under the current layout;
- `KeyboardEvent.code`: physical key position;
- OS keyboard layout;
- learner-selected TypeShii instructional layout;
- virtual keyboard layout;
- generated text grapheme.

The W3C specifications distinguish key meaning from physical key position. TypeShii must not infer a finger from either field.

Layout support must not make text correctness depend on a learner's selected instructional layout. The target text comparison remains based on generated text. Physical-position analytics are supplementary and only available when the browser provides reliable data.

## 14. Timing consistency and rhythm analytics

The engine MAY derive:
- inter-input intervals;
- median interval;
- interval variability;
- coefficient of variation;
- pause distribution;
- speed trend across session segments.

Rules:
- Exclude explicit pauses and idle-excluded intervals.
- Do not treat composition updates as separate keystrokes.
- Use committed text transactions for text rhythm.
- Require a minimum sample count before showing variability.
- Do not label a learner inconsistent based on a tiny sample.
- Report rhythm as a descriptive measure, not a clinical or cognitive diagnosis.

## 15. Error alignment and task comparability

### 15.1 Final alignment

For final accuracy, align the final learner grapheme sequence against the target grapheme sequence using a deterministic edit-distance alignment.

The algorithm and tie-break order MUST be fixed and versioned. Recommended priority for equal-cost alignments:
1. exact match;
2. substitution;
3. deletion;
4. insertion.

This ordering makes the same input produce the same alignment across implementations.

### 15.2 Comparability metadata

Each result must retain:
- exercise/passage ID and immutable version;
- task mode and comparison policy;
- target length and language;
- passage difficulty metadata where available;
- task duration target;
- keyboard/input configuration;
- paste policy;
- correction policy;
- Unicode and segmentation versions;
- measurement-policy version;
- browser/platform metadata at a coarse level where justified;
- integrity/metadata-degradation flags.

Do not compare results as equivalent if materially different scoring policies or task conditions were used.

## 16. Data model and persistence contract

A completed measurement should include at minimum:
- session ID;
- learner ID or anonymous session identifier;
- task and passage version;
- measurement-policy version;
- Unicode segmentation version;
- comparison mode;
- wall duration;
- active duration;
- paused and idle-excluded durations;
- inserted grapheme count;
- correct final grapheme count;
- final entered grapheme count;
- first-attempt denominator and correct count, when available;
- raw WPM and CPM;
- net WPM and CPM;
- first-attempt accuracy;
- final accuracy;
- completion;
- correction/deletion/replacement counts;
- result validity/comparability status;
- integrity and metadata-quality flags.

Historical results are immutable. Recalculation under a new policy creates a new derived result and preserves the original.

## 17. Privacy requirements

- Process keystrokes locally.
- Do not transmit a network request for every keystroke.
- Do not retain arbitrary typed passage text by default.
- Persist summaries and minimal event evidence necessary for the feature.
- Replay features require explicit product disclosure, retention policy and user controls.
- Avoid collecting raw key timing streams indefinitely.
- Do not use typing biometrics to identify users.
- Do not claim anti-cheat certainty from browser timing or input events.

## 18. Performance requirements

- Input-to-feedback work must remain local.
- No network round trip may block character rendering or scoring feedback.
- Use incremental calculations during the session and deterministic final reconciliation at completion.
- Long passages must not cause input lag.
- Expensive analytics may be computed after session completion.
- Use a monotonic clock and avoid unnecessary allocations on each input event.

Exact latency budgets must be established through prototype benchmarks on supported devices before public launch.

## 19. Test and acceptance suite

The engine is not implementation-ready until all of the following pass:

### Scoring
1. Clean 300-grapheme, 60-second session gives 60 raw and net WPM.
2. One corrected typo increments raw insertions but not final correct graphemes beyond the target.
3. One uncorrected typo reduces net WPM and final accuracy.
4. Empty session returns null speed and accuracy without division errors.
5. Partial completion reports completion separately from accuracy.
6. Rounding does not affect stored values.
7. Results are deterministic across repeated runs.

### Editing
8. Backspace correction.
9. Forward delete.
10. Selection replacement.
11. Paste blocked.
12. Paste excluded.
13. Undo and redo.
14. Autocorrect replacement.
15. Cursor movement and non-linear editing.
16. Insertion beyond target.

### Unicode / international input
17. Precomposed accented character.
18. Decomposed accented character.
19. Emoji grapheme sequence.
20. Combining marks.
21. Indic conjunct or representative multi-code-point cluster.
22. IME composition commit.
23. IME composition cancellation.
24. Dead-key composition.
25. Right-to-left text and directionality.
26. Mixed-script passage.

### Timing and lifecycle
27. Normal inter-input intervals.
28. Gap below idle threshold.
29. Gap above idle threshold.
30. Explicit pause and resume.
31. Tab hidden and restored.
32. Focus loss and restore.
33. Network loss during typing.
34. Page reload with recoverable local checkpoint.
35. Completed result pending persistence.
36. Duplicate submission with idempotency key.

### Layout and browser differences
37. QWERTY generated text.
38. Alternate layout generated text.
39. Physical `code` unavailable or inconsistent.
40. InputEvent metadata missing.
41. Browser event metadata conflicts with actual buffer diff.
42. Mobile/virtual keyboard input.

### Privacy and integrity
43. No raw text is transmitted per keystroke.
44. Session summary excludes arbitrary passage text unless explicitly required.
45. Paste and metadata-degraded results are labelled correctly.
46. No claim of finger detection.
47. No unsupported anti-cheat assertion.

## 20. Initial policy defaults

| Policy | Proposed v1 default |
|---|---|
| Standard word unit | 5 grapheme clusters |
| Raw WPM | committed inserted graphemes / 5 / active minutes |
| Net WPM | correct final target graphemes / 5 / active minutes |
| Raw CPM | committed inserted graphemes / active minutes |
| Net CPM | correct final target graphemes / active minutes |
| First-attempt accuracy | first correct target-position attempts / first-attempted positions |
| Final accuracy | correct final graphemes / final entered graphemes |
| Completion | correct final target graphemes / total target graphemes |
| Unicode unit | extended grapheme cluster |
| Active gap cap | 5 seconds between committed input transactions |
| Trailing idle | excluded |
| Explicit pause | excluded |
| Focus/visibility loss | pause; explicit resume required |
| Paste in controlled tests | blocked or excluded, declared per task |
| Input source of truth | actual post-input text buffer |
| Timing clock | monotonic high-resolution clock |
| Historical results | immutable and policy-versioned |

## 21. Open decisions and validation tasks

The following are not reasons to leave the whole design vague; they are specific implementation gates:

1. **Browser support matrix:** define supported browsers/versions and verify composition, input and selection behaviour.
2. **Five-second idle cap:** validate against real learner sessions; tune only with a new policy version.
3. **First-attempt scoring in free-edit tasks:** initially mark unavailable when deterministic attribution is not possible.
4. **Paste accessibility:** ensure blocked paste does not exclude assistive-technology users; provide an accessible alternative and separate comparability label.
5. **Unicode segmentation library:** select and pin an implementation with conformance tests.
6. **RTL and script-specific comparison:** validate with language specialists before claiming broad international support.
7. **Minimum valid sample:** define by assessment type; short drills and long assessments should not share one arbitrary minimum.
8. **Latency budgets:** benchmark representative low-, mid- and high-performance devices.
9. **Event retention:** finalise a privacy-preserving retention schedule.
10. **Final scoring examples:** add golden test fixtures to the shared engine package before any UI feature uses the metrics.

## 22. Implementation gate

Do not begin production typing-engine implementation until:
- this specification is reviewed;
- scoring formulas and examples are accepted;
- the edit-alignment policy is implemented in a reference prototype;
- browser/IME feasibility is tested;
- Unicode segmentation library is selected;
- minimum sample and task policies are defined;
- test fixtures are approved;
- measurement versioning is designed.

After this gate, implementation should begin with the pure deterministic measurement core and fixtures, followed by the browser input adapter. Do not begin with the typing workspace UI.


## 23. Unicode release baseline clarification

Unicode 18.0.0 / UAX #29 Revision 49 is the current published baseline researched for this project. The candidate `unicode-segmenter` package inspected during TS-ENGINE-002 currently documents Unicode 17.0.0 / Revision 47. TypeShii must not claim that this package supports Unicode 18.0.0. The implementation decision is to isolate segmentation behind an adapter and choose a verified pinned Unicode release before implementation. The first implementation may deliberately baseline Unicode 17.0.0 if Unicode 18 support is not yet available and the product accepts the documented coverage limitation; otherwise select or implement a Unicode 18-conformant segmenter and run the official test suite.
