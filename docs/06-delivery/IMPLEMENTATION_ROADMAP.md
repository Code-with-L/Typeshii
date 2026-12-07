# Implementation Roadmap

**Status:** Proposed sequence; estimates and release dates intentionally omitted.

The roadmap is ordered to reduce risk. Do not begin by building many screens before validating the typing engine.

## Phase 0 — Documentation and decision closure
- Review this documentation package.
- Resolve critical open decisions.
- Create the formal measurement/scoring contract.
- Validate technology choices with small prototypes.
- Define acceptance criteria and test fixtures.
- Establish project repository conventions.

**Exit gate:** requirements and architecture baseline approved; typing-engine contract ready.

## Phase 1 — Technical foundation
- Repository and workspace setup.
- React/Vite/TypeScript client.
- Node/Fastify API skeleton.
- PostgreSQL connection and migration workflow.
- Shared schema validation.
- CI, linting, formatting and test infrastructure.
- Basic observability and environment configuration.

**Exit gate:** repeatable local development and CI.

## Phase 2 — Canonical typing engine
- Browser input adapter.
- Event normalisation and text reconciliation.
- Session lifecycle.
- Unicode and IME handling.
- Timing and correction model.
- Versioned measurement formulas.
- Comprehensive deterministic fixtures.
- Local checkpoint and recovery.

**Exit gate:** engine passes acceptance suite across supported browsers.

## Phase 3 — Core learner experience
- Guest typing workspace.
- Diagnostic flow and results.
- Basic profile and preferences.
- Beginner curriculum content model and first path.
- Lesson and practice workflows.
- Session persistence and history.

**Exit gate:** learner can diagnose, learn, practise and review progress end-to-end.

## Phase 4 — Skill model and adaptive practice
- Skill taxonomy.
- Evidence aggregation and confidence.
- Explainable rules-based recommendations.
- Targeted exercises and recommendation history.
- Basic retention scheduling.

**Exit gate:** recommendations are traceable to evidence and learner-controlled.

## Phase 5 — Analytics and professional application
- Progress trends.
- Key/transition analysis where reliable.
- Natural, technical and professional content collections.
- Endurance and transfer assessment foundations.
- Export.

**Exit gate:** analytics are comparable, understandable and privacy-reviewed.

## Phase 6 — Administration, accessibility and hardening
- Content administration and publishing workflow.
- Accessibility audit and remediation.
- Security testing and threat-model actions.
- Data deletion and retention workflows.
- Backup/restore tests.
- Performance and reliability testing.

**Exit gate:** release readiness review.

## Phase 7 — Controlled launch and learning
- Limited release.
- User interviews and usability sessions.
- Monitor performance, errors and learning outcomes.
- Validate market hypothesis and product positioning.
- Prioritise improvements based on evidence.

## Roadmap guardrails

- Do not add multiplayer or institutional features before the core learning journey is sound.
- Do not introduce ML until measurement and skill data are reliable.
- Do not ship misleading metrics.
- Do not declare launch-ready based only on a successful build.
