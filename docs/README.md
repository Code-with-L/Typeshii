# TypeShii — Project Documentation

**Documentation release:** 0.9.0  
**Status:** Discovery baseline / draft for review  
**Product stage:** Pre-implementation  
**Last updated:** 2026-12-07

TypeShii is a web-first typing mastery platform for adults, students and professionals. It combines structured learning, adaptive practice, professional typing exercises and credible performance measurement.

This repository is the source of truth for product intent and implementation guidance. Implementation agents must read the relevant documents before changing code. Chat history is not a substitute for these specifications.

## Current status

| Workstream | Status |
|---|---|
| Product and competitor discovery | Completed as desk research |
| Learning-science discovery | Initial synthesis completed |
| Requirements R1–R12 | Drafted; not formally baselined |
| Architecture A1–A7 | Drafted; validation/prototyping still required |
| UX/design discovery | Direction drafted; visual system not final |
| Documentation consolidation | v0.7.0 expanded; draft baseline |
| Implementation roadmap | Initial proposal |
| Product implementation | Not started; validation prototypes next |

## Documentation map

- `docs/00-foundation/` — vision, scope, terminology and product principles.
- `docs/01-research/` — competitor findings, learning-science principles and evidence limitations.
- `docs/02-requirements/` — functional and quality requirements, traceability and priorities.
- `docs/03-learning-and-ux/` — learning model, canonical skill model, curriculum architecture, content schema, progression rules, content production system, launch inventory, lesson blueprints, UX direction and screen specifications.
- `docs/04-architecture/` — system architecture, typing engine, data, API and security.
- `docs/05-quality/` — test strategy and quality attributes.
- `docs/06-delivery/` — implementation roadmap, decision log and changelog.

## How to use this package

1. Read the product foundation before proposing features.
2. Read requirements and learning model before designing workflows.
3. Read the architecture and typing-engine specifications before implementation.
4. Treat items labelled **provisional**, **proposed**, **open**, or **P1/P2** as not yet locked.
5. Record material changes in `docs/06-delivery/DECISIONS.md` and update affected documents.
6. Do not silently weaken requirements to fit a convenient implementation.

## Implementation-agent rules

- Preserve the product direction and decisions in these documents.
- Do not redesign the product identity or introduce a generic template aesthetic.
- Do not start implementation while a task's essential specification is unresolved.
- Do not invent browser capabilities. In particular, ordinary browser keyboard events cannot reliably prove which finger a learner used.
- Do not claim a user is typing with a particular finger unless a separate, explicit input device provides that evidence.
- Do not send a network request for every keystroke.
- Use one canonical typing engine and measurement model across diagnostics, lessons, practice and professional exercises.
- Keep core learning free and ad-free. Do not add deceptive paywalls or manipulative engagement mechanics.
- Prefer a well-structured modular monolith over premature microservices.
- Add tests for measurement rules and preserve historical measurement-version information.

## Versioning

Documentation uses semantic versioning:
- **Major:** approved product or architecture baseline changes.
- **Minor:** meaningful additions or changes that remain compatible.
- **Patch:** clarifications, corrections and editorial improvements.

This 0.1.0 package is an initial consolidated draft, not a claim that every decision is approved.


## Latest curriculum specification

`docs/03-learning-and-ux/CURRICULUM_ARCHITECTURE.md` defines the canonical learning curriculum. Read it together with `CURRICULUM_CONTENT_SCHEMA.md`, `CURRICULUM_PROGRESSION_RULES.md`, `SKILL_MODEL.md` and `SKILL_CATALOGUE_V1.md`. These are draft specifications; exact thresholds, language/layout scope and content licensing workflow require validation before implementation.


## Latest content specifications

`docs/03-learning-and-ux/CONTENT_ARCHITECTURE.md` defines content authoring, review, rights, versioning and quality. `INITIAL_CONTENT_INVENTORY.md` defines the proposed first-release library, and `FOUNDATIONS_LESSON_BLUEPRINTS.md` defines twelve initial lesson blueprints. These are production plans, not completed/piloted learner-facing content.


## Assessment, adaptation and analytics

- `docs/04-architecture/ASSESSMENT_FRAMEWORK.md` is the canonical assessment policy.
- `docs/03-learning-and-ux/DIAGNOSTIC_PROGRAMME_V1.md` and `ASSESSMENT_CATALOGUE_V1.md` define entry placement and the initial assessment inventory.
- `docs/03-learning-and-ux/ADAPTIVE_PRACTICE_ENGINE.md` defines transparent rules-based v1 recommendations.
- `docs/03-learning-and-ux/PROGRESS_ANALYTICS_SPECIFICATION.md` defines learner-facing insights.
- `docs/03-learning-and-ux/ACCESSIBILITY_AND_INPUT_MODALITY.md` defines inclusive input and accessibility expectations.
- `docs/04-architecture/PRIVACY_DATA_LIFECYCLE.md` defines privacy, local recovery and data handling.

## Build readiness

`docs/06-delivery/BUILD_READINESS_GATE.md` is the required release gate before full implementation. `PROTOTYPE_AND_VALIDATION_PLAN.md` lists the evidence needed to close the highest-risk assumptions. `IMPLEMENTATION_PLAN_V1.md` proposes the implementation sequence after the gate. These documents do not claim that validation has already passed.


## Architecture refinement

- `MODULE_BOUNDARIES_AND_DEPENDENCIES.md` defines module ownership and dependency rules.
- `DATABASE_SCHEMA_V1.md` translates the logical data model into a proposed relational schema.
- `API_CONTRACTS_V1.md` defines the first resource catalogue and submission/idempotency behaviour.
- `THREAT_MODEL_V1.md` records primary trust boundaries, abuse cases and security tests.
- `CORE_USER_JOURNEYS_V1.md` defines the principal beginner, experienced, practice, improvement and data-control journeys.
- `OPEN_DECISIONS_AND_ASSUMPTIONS.md` separates implementation blockers from pilot-calibrated decisions.

These are proposed contracts for review and proof-of-concept work; they are not evidence of a deployed or validated system.


## First engineering handoff

The first implementation task is deliberately narrow: `docs/06-delivery/FIRST_BUILD_MILESTONE.md`. OpenCode must follow `OPENCODE_EXECUTION_BRIEF.md`, execute the `VALIDATION_TEST_MATRIX.md`, and apply `DEFINITION_OF_DONE.md`. This begins engineering with a validation prototype; it is not a declaration that the entire product is ready for public release.
