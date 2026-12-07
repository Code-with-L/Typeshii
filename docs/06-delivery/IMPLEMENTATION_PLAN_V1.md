# TypeShii — Implementation Plan V1

**Status:** Proposed sequence, conditional on Build Readiness Gate

## 1. Delivery strategy

Build vertical slices that prove the highest-risk foundation early. Do not implement all screens first and postpone measurement correctness. Keep the initial system a modular monolith and use one canonical typing engine.

## 2. Proposed phases

### Phase 0 — Repository and engineering foundation
- repository structure, package manager and conventions;
- CI: formatting, lint, typecheck, unit tests;
- environment configuration and secret handling;
- application shell and error boundaries;
- architecture decision record finalisation.

**Exit:** clean reproducible setup and green baseline pipeline.

### Phase 1 — Typing engine vertical slice
- textarea input adapter;
- version-pinned grapheme segmentation;
- event transaction model;
- scoring and timing;
- paste/IME/focus handling;
- immutable session result;
- browser harness and regression suite.

**Exit:** engine acceptance suite passes; measurement quality flags work.

### Phase 2 — Content and learning foundation
- versioned lesson/exercise/passage/assessment models;
- content validation and provenance;
- initial Foundations lesson set;
- curriculum objective and prerequisite model;
- diagnostic placement and bypass.

**Exit:** learner can complete a coherent first learning path with valid content.

### Phase 3 — Identity and persistence
- authentication and account lifecycle;
- PostgreSQL schema and migrations;
- user-owned progress and session results;
- idempotent result submission;
- export/deletion foundations.

**Exit:** secure end-to-end persistence and ownership tests pass.

### Phase 4 — Practice and adaptation
- practice workspace;
- targeted exercises;
- deterministic recommendation rules;
- learner choice, dismiss/snooze;
- local recovery and sync.

**Exit:** recommendations explain their rationale and use valid evidence.

### Phase 5 — Analytics and Verify
- progress overview and history;
- skill profile/confidence;
- comparison labels;
- transfer, retention and endurance workflows.

**Exit:** analytics use canonical metrics and do not overstate evidence.

### Phase 6 — Accessibility, hardening and release
- accessibility audit and remediation;
- cross-browser/device regression;
- performance/security review;
- backups, monitoring and incident runbooks;
- content/legal review;
- staged beta and release.

**Exit:** release criteria and operational readiness are satisfied.

## 3. Dependency rules

- Phase 1 blocks comparable measurement features.
- Content models and skill IDs must stabilise before large-scale content production.
- Auth/data ownership precede multi-user persistence.
- Analytics depend on immutable result records.
- Adaptation depends on skill evidence confidence and versioned curriculum.
- Public launch depends on accessibility, privacy, content rights and security gates.

## 4. Definition of done

A feature is done only when:
- linked requirements are met;
- acceptance tests pass;
- error/loading/empty/offline states are handled;
- accessibility is checked;
- privacy/security implications are reviewed;
- telemetry is minimised;
- documentation and decision log are updated;
- no unsupported product or measurement claims are introduced.

## 5. Delivery constraint

This is a proposed implementation sequence, not authorisation to bypass the Build Readiness Gate. Begin with prototypes and the typing-engine vertical slice once the gate's blocking technical items have evidence or approved bounded fallbacks.
