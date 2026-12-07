# First Build Milestone — Typing Engine Validation Harness

**Milestone ID:** TS-BUILD-001  
**Priority:** Blocking foundation  
**Status:** Ready to implement as a prototype, subject to Unicode library selection  
**Production status:** Prototype only; not the complete TypeShii application

## 1. Objective

Build a small browser application that proves TypeShii can capture real text editing, measure it deterministically and expose measurement quality without interfering with typing.

This is the highest-risk foundation. Do not build the full product shell before this works.

## 2. Deliverable

A local developer harness with:
- native textarea input;
- target passage display;
- actual input buffer and selection tracking;
- input transaction timeline;
- grapheme segmentation adapter;
- canonical measurement core;
- scoring output;
- pause/resume and interruption controls;
- composition/paste/edit diagnostics;
- quality flags;
- test fixture selector;
- redacted diagnostic export.

The harness is a developer tool, not a polished learner-facing screen.

## 3. Proposed project structure

Adapt to an existing repository if one exists. Otherwise use a small structure such as:

```text
typeshii/
  apps/
    typing-harness/
      src/
        app/
        components/
        input/
        diagnostics/
  packages/
    typing-core/
      src/
        model/
        timing/
        segmentation/
        alignment/
        scoring/
        quality/
      tests/
        fixtures/
        unit/
  docs/
  package.json
```

Keep `typing-core` independent of React and browser UI. Browser-specific adapters belong in the app layer.

## 4. Implementation slices

### Slice A — Canonical data model
Implement:
- session state machine;
- immutable input transaction shape;
- timing abstraction using monotonic time;
- policy version constants;
- quality flag model.

### Slice B — Input adapter
Capture:
- `beforeinput`, `input`, `keydown`, `keyup`;
- composition start/update/end;
- selection before/after;
- actual buffer before/after;
- visibility/focus transitions;
- paste and edit operations.

Use event metadata as evidence, not as sole truth. Reconcile the actual buffer after input. Avoid duplicate composition transactions.

### Slice C — Grapheme adapter
Select a version-pinned library only after checking:
- exact Unicode version supported;
- maintenance and package health;
- official Unicode GraphemeBreakTest compatibility;
- browser bundle size and licensing.

Run the official test corpus for the selected Unicode version. Record version and results. If no verified implementation is selected, keep grapheme-sensitive scoring marked provisional; do not silently substitute `Intl.Segmenter`.

### Slice D — Alignment and scoring
Implement:
- target and learner buffer grapheme tokenisation;
- exact alignment for sequential entry;
- insert/delete/replace handling;
- raw/net WPM and CPM;
- first-attempt accuracy only where deterministic attribution exists;
- final accuracy, completion and quality flags;
- null results for zero denominators or unsupported attribution.

Use TS-ENGINE-001 formulas and the canonical test vectors. Never introduce a second penalty into net WPM.

### Slice E — Timing
Implement:
- start on first committed text insertion;
- monotonic clock;
- active-gap policy from TS-ENGINE-001;
- explicit pause exclusion;
- focus/visibility interruption policy;
- no trailing idle time.

Keep the proposed five-second idle cap configurable for controlled tests; do not change the policy without recording a decision.

### Slice F — Harness UI
Display:
- target passage;
- textarea;
- timer/session state;
- live metrics only when reliable;
- post-session metrics and quality flags;
- raw event/transaction timeline with typed text redacted by default;
- fixture and scenario controls.

The UI must not steal focus or rewrite the input buffer.

## 5. Acceptance criteria

- [ ] Input remains responsive and is not controlled by per-keystroke React state rewriting.
- [ ] Actual buffer reconciliation handles insert, delete, selection replacement and paste.
- [ ] Composition is not double-counted.
- [ ] Unicode segmentation uses an explicitly pinned and tested implementation.
- [ ] All canonical scoring test vectors pass.
- [ ] Timing uses a monotonic clock and excludes paused/idle time per policy.
- [ ] Unsupported or ambiguous first-attempt attribution returns unavailable rather than fabricated accuracy.
- [ ] Degraded measurement is visibly flagged.
- [ ] No network call is made per keystroke.
- [ ] No raw learner text is written to logs or diagnostic exports by default.
- [ ] Unit tests and browser tests run in CI.
- [ ] The report states exactly which browsers/OS/input methods were tested.

## 6. Explicit non-goals

- account system;
- backend/database;
- curriculum or lesson authoring;
- production analytics;
- AI recommendations;
- keyboard theme marketplace;
- payments;
- multiplayer;
- production design system.

## 7. Exit decision

- **Pass:** all blocking criteria pass on the initial supported test environment and remaining matrix gaps are documented.
- **Conditional pass:** only explicitly bounded platform gaps remain and the product scope is updated accordingly.
- **Fail:** scoring, input reconciliation, Unicode handling or privacy requirements are not met.

Passing this milestone authorises the next vertical slice; it does not authorise public launch.
