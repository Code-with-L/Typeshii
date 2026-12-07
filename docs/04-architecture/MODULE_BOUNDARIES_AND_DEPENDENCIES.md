# Module Boundaries and Dependency Rules

**Status:** Proposed modular-monolith contract

## 1. Module ownership

| Module | Owns | Public application boundary |
|---|---|---|
| Identity | Auth subject mapping, account state | authenticate, register, recover, deactivate |
| Learner | Profile, goals, preferences | get/update learner profile |
| Content | Paths, lessons, exercises, passages, versions | publish/read versioned content |
| Curriculum | Objectives, prerequisites, progression | resolve next eligible objective |
| Typing | Session lifecycle, input policy metadata | create/submit/recover session |
| Measurement | Canonical scoring and quality flags | evaluate canonical input evidence |
| Assessment | Assessment definitions and attempts | start/evaluate assessment |
| Skills | Skill catalogue and evidence | record/query skill evidence |
| Recommendation | Rule sets and recommendation history | generate/accept/defer recommendation |
| Analytics | Read models and aggregates | query learner progress |
| Governance | Export, deletion, retention | initiate/status export and deletion |
| Administration | Content review and privileged operations | audited administrative workflows |

## 2. Dependency direction

- Domain modules may depend on shared primitives and their own repositories.
- Application services coordinate modules through explicit interfaces.
- Measurement is independent of UI, database and HTTP frameworks.
- Assessment, lessons and practice call the same measurement interface.
- Analytics reads persisted results; it does not own or redefine scoring.
- Recommendation consumes skill evidence and curriculum eligibility; it does not directly mutate historical results.
- Content publication creates immutable versions; completed attempts retain their referenced version.
- Governance coordinates data lifecycle across modules using explicit workflows.

Avoid circular module dependencies. Do not let a UI component import database models or call repositories directly.

## 3. Shared contracts

Shared types should be limited to stable concepts:
- IDs and timestamps;
- result/quality status;
- measurement-policy version;
- content-version references;
- pagination;
- structured errors.

Do not create a giant shared package that becomes a dumping ground.

## 4. Transaction boundaries

Use database transactions for:
- result submission + idempotency record + skill evidence;
- content publication + immutable version creation;
- account deletion state transitions;
- recommendation decision + history record.

Do not hold a transaction open during typing or long-running export generation.

## 5. Background work

Initial background jobs may include export generation, deletion orchestration and aggregate refresh. Start with the simplest reliable mechanism supported by the selected host/database. Introduce a dedicated queue only when measured workload requires it.
