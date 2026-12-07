# Prototype and Validation Plan

**Status:** Required pre-build evidence plan

## 1. Objective

Resolve the highest-risk technical and product assumptions with small, disposable prototypes before committing to full product implementation.

## 2. Prototype sequence

### P0 — Typing input harness
Build a standalone browser harness around native textarea:
- event timeline and before/after snapshots;
- selection and replacement;
- backspace/delete;
- paste policy;
- composition/IME;
- focus loss/visibility;
- grapheme segmentation;
- deterministic scoring;
- redacted diagnostic export.

**Exit:** scoring and input transactions pass unit and browser tests for the supported matrix, or unsupported combinations are explicitly excluded/qualified.

### P1 — Measurement performance
Benchmark:
- input-to-render latency;
- long passage behaviour;
- React render isolation;
- event processing cost;
- IndexedDB recovery;
- offline result submission.

**Exit:** agreed latency budgets are met on representative lower-tier devices. Budgets must be measured and recorded, not guessed.

### P2 — Learning usability
Test clickable prototypes or thin vertical slices with beginner and experienced typists:
- diagnostic optionality;
- lesson comprehension;
- experienced learner bypass;
- typing workspace layout;
- feedback and analytics interpretation.

**Exit:** users can complete key tasks without moderator rescue; confusion and failure points are documented and addressed.

### P3 — Data and API proof
Validate:
- user-owned session/result records;
- idempotent result submission;
- content version references;
- skill evidence model;
- export/deletion;
- auth integration and migrations.

**Exit:** data integrity and ownership tests pass; schema supports versioned immutable results.

### P4 — Accessibility proof
Test core flows with keyboard-only, screen reader, zoom/reflow, reduced motion and touch input.

**Exit:** no unresolved blocker prevents core learning; exceptions have documented alternatives.

## 3. Evidence discipline

For each test record:
- hypothesis;
- environment/device/browser;
- build/commit;
- procedure;
- expected result;
- actual result;
- evidence/artifact;
- defect and severity;
- pass/fail/not run;
- owner and date.

Never mark an unexecuted test as passed. Prototype code is disposable and must not be merged into production without review.
