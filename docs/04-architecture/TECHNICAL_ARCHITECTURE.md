# Technical Architecture

**Status:** Proposed architecture baseline; requires prototype validation.

## Architectural style

Use a **modular monolith** initially. Keep domain boundaries explicit and code modules independently testable. Extract services only when scale, deployment isolation or team ownership justifies the operational cost.

## Proposed technology baseline

| Area | Proposed choice | Status |
|---|---|---|
| Web client | React + Vite + TypeScript | Recommended |
| Routing | React Router | Recommended |
| API | Node.js + Fastify | Recommended |
| Database | PostgreSQL | Recommended |
| Data access | Drizzle ORM | Provisional; compare with Prisma in a small PoC |
| API style | Versioned REST | Recommended |
| Client data fetching | TanStack Query | Proposed |
| Local persistence | IndexedDB | Recommended for checkpoints |
| Object storage | S3-compatible storage | Proposed if assets require it |
| Tests | Vitest + Playwright | Recommended |
| Authentication | Established provider/library | Open; do not build cryptography/auth primitives from scratch |
| Hosting | Managed platform | Open; select after cost and operational review |

This is not a final technology lock. Confirm versions, compatibility, hosting, authentication, cost and deployment workflow before implementation.

## System boundaries

### Browser client
Owns:
- immediate typing interaction;
- local input event processing;
- rendering and accessible feedback;
- local session state and recoverable checkpoints;
- client-side preferences and cached public content where appropriate.

Must not:
- decide authoritative permissions;
- claim physical finger detection;
- make a network request for every keystroke;
- silently alter the learner's typed text.

### API and application
Owns:
- identity and authorisation;
- profile and preference persistence;
- curriculum delivery;
- session submission and validation;
- progress and recommendation workflows;
- content administration;
- data export and deletion requests.

### Database
Owns durable, relational records and constraints. Historical measurements must retain the engine and content versions used.

### Background worker
May handle:
- aggregate refresh;
- export generation;
- deletion workflows;
- delayed reassessment scheduling;
- non-interactive notifications.

Do not introduce a worker queue or broker before the actual workload requires it.

## Logical modules

- Identity and access
- Learner profile and preferences
- Typing session
- Measurement
- Assessment
- Curriculum
- Exercise delivery
- Skill model
- Recommendation
- Keyboard layout and guidance
- Content management
- Analytics and progress
- Goals and milestones
- Privacy and governance
- Platform operations

Each module must document owned data, public application services and dependencies.

## Core typing pipeline

`Input adapter → Input normalisation → Canonical session model → Measurement engine → Assessment / practice / lesson / professional task → Results and skill observations`

All typing-related features must share the same core engine and measurement contract. The proposed canonical measurement policy is specified in `TYPING_ENGINE.md` (TS-ENGINE-001); implementation remains gated on browser/IME validation and golden test fixtures.

## Resilience

- Typing interaction should continue locally during temporary network interruption.
- Persist recoverable checkpoints locally where browser storage permits.
- Submit completed sessions with idempotency protection.
- Clearly distinguish saved, pending and unsaved results.
- Do not promise complete offline curriculum availability in the first release.

## Security boundaries

- Server-side authorisation is mandatory.
- Validate all client-submitted session data.
- Treat browser-derived measurements as untrusted input; validate plausibility and consistency.
- Protect admin operations separately.
- Keep secrets out of source control.
- Minimise stored typed content.

## Deferred architecture

Do not introduce microservices, Kubernetes, Kafka, Redis, a separate analytics database, ML infrastructure or a complex event-sourcing platform in the initial release without evidence that they are required.
