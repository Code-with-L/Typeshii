# Changelog

## 0.1.0 — 2026-12-05
- Consolidated TypeShii product vision and scope.
- Added competitor desk-research synthesis.
- Added initial learning-science principles and evidence limitations.
- Consolidated twelve requirements domains.
- Added requirements traceability and prioritisation.
- Added learning model and UX/design direction.
- Added initial screen interaction contracts.
- Added proposed modular-monolith architecture.
- Added canonical typing-engine specification with unresolved scoring decisions clearly marked.
- Added logical data model and API boundaries.
- Added security, privacy and governance draft.
- Added testing strategy and quality attributes.
- Added implementation roadmap and decision register.

This release is a discovery handoff, not an approved production specification.

## 0.2.0 — 2026-12-05
- Added TS-ENGINE-001 canonical typing engine specification.
- Proposed explicit raw/net WPM, CPM, first-attempt accuracy, final accuracy and completion formulas.
- Defined Unicode grapheme-cluster counting, timing policy, editing semantics, IME handling, keyboard layout distinctions, privacy, data contract and acceptance test suite.
- Added primary standards and research references.
- Marked measurement policy as proposed and implementation-gated pending browser/IME validation and golden fixtures.

## 0.2.1 — 2026-12-05
- Added TS-ENGINE-001 golden test vectors for formulas, accuracy, timing, Unicode and editing operations.

## 0.3.0 — 2026-12-05
- Added TS-ENGINE-002 browser input and measurement validation plan.
- Selected native textarea as the proposed v1 scored editing host.
- Defined browser event transaction and IME/paste validation requirements.
- Researched W3C Input Events, UI Events, KeyboardEvent key/code and Unicode 18 segmentation.
- Clarified that the inspected unicode-segmenter candidate documents Unicode 17, not Unicode 18.
- Added browser compatibility matrix and explicit validation gates without claiming unexecuted tests passed.

## 0.4.0 — 2026-12-05
- Added TS-LEARN-001 canonical typing skill model.
- Added compact initial v1 skill catalogue with stable draft IDs.
- Defined multidimensional mastery, evidence quality, proficiency states, confidence, transfer and retention.
- Explicitly prohibited claims about finger use, posture or gaze based solely on browser input.
- Deferred ML-based proficiency/recommendations until trustworthy representative evidence exists.


## 0.5.0 — 2026-12-05

### Added
- TS-CURRICULUM-001 canonical curriculum architecture.
- Beginner and experienced-typist journeys, diagnostic placement and evidence-based bypass.
- Four-stage capability progression without fixed WPM bands.
- Goal-oriented learning paths, module map and prerequisite behaviour.
- Lesson, exercise and assessment taxonomy.
- Multidimensional task difficulty model.
- Curriculum content metadata and passage provenance contract.
- Deterministic placement, progression, recommendation and retention rules.
- V1 curriculum scope, analytics, accessibility requirements and validation gates.

### Changed
- Linked the learning model to the canonical curriculum, content schema and progression specifications.
- Added proposed curriculum decisions TS-D-038 through TS-D-043.

### Status
- Discovery and specification only. No implementation started. Numeric thresholds, language/layout scope and content licensing workflow remain open.


## 0.6.0 — 2026-12-05

### Added
- TS-CONTENT-001 content architecture and editorial system.
- Content object model and production/review/publication pipeline.
- Editorial, passage, feedback, language, rights and licensing standards.
- Content quality assurance and content performance analytics.
- Initial V1 content inventory with diagnostic, Foundations, general practice, accuracy, fluency, applied, transfer, retention and endurance targets.
- Twelve Foundations lesson blueprints.
- Content familiarity, assessment exposure and immutable versioning guidance.

### Changed
- Linked the curriculum architecture to the content production specifications.
- Added proposed decisions TS-D-044 through TS-D-048.

### Status
- Specification and inventory only. Lesson copy, passage library, pilot calibration and legal/licensing review are not complete. No implementation started.


## 0.7.0 — 2026-12-07

- Added TS-ASSESS-001 assessment framework, diagnostic programme, catalogue and reporting/calibration policy.
- Added TS-ADAPT-001 rules-based adaptive practice specification.
- Added TS-ANALYTICS-001 progress analytics specification.
- Added TS-ACCESS-001 accessibility and input modality specification.
- Added TS-LOCAL-001 privacy, offline behaviour and data lifecycle specification.
- Added prototype/validation plan, build-readiness gate and proposed V1 implementation plan.
- Extended decision register with assessment, adaptation, analytics, accessibility and privacy decisions.
- No implementation or validation results are claimed.


## 0.8.0 — 2026-12-07

- Added explicit modular-monolith module boundaries and dependency rules.
- Added proposed PostgreSQL schema V1 with ownership, immutable versioning and idempotency constraints.
- Added REST API V1 resource catalogue and session submission behaviour.
- Added initial threat model and security test requirements.
- Added core user journeys and active open-decisions register.
- Extended decision register for module boundaries, data integrity, privacy and idempotency.
- These refinements remain proposals pending prototypes, provider selection and review.


## 0.9.0 — 2026-12-07

- Added OpenCode execution brief with bounded first-milestone authority and reporting rules.
- Added TS-BUILD-001 typing-engine validation harness scope, slices, acceptance criteria and non-goals.
- Added executable validation test matrix for editing, Unicode, timing, browser/device, privacy and performance.
- Added project-wide definition of done.
- First engineering task is now clearly bounded; production readiness remains conditional on evidence.
