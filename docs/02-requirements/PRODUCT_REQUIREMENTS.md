# Product Requirements Specification

**Status:** Draft requirements baseline  
**Version:** 0.1.0

## Requirement conventions

IDs:
- `TS-FR` functional requirement
- `TS-NFR` non-functional requirement
- `TS-UX` user-experience requirement
- `TS-SEC` security requirement
- `TS-DATA` data requirement
- `TS-ACC` accessibility requirement
- `TS-INT` integration requirement
- `TS-LEGAL` legal/compliance requirement

Priorities:
- **P0:** essential for a coherent initial release.
- **P1:** important follow-up.
- **P2:** future or optional.

The requirements below consolidate the twelve discovery packages. They remain drafts until validated and formally baselined.

## R1 — Identity, accounts and learner profiles

- `TS-FR-001` The system shall allow a learner to explore supported practice without requiring account creation where persistence is not needed. **P0**
- `TS-FR-002` The system shall support secure account registration, authentication, logout and recovery. **P0**
- `TS-FR-003` The system shall maintain a learner profile separate from authentication credentials. **P0**
- `TS-FR-004` Learners shall be able to configure goals, keyboard layout, practice preferences and accessibility preferences. **P0**
- `TS-DATA-001` Identity, preferences, goals and progress shall have distinct ownership boundaries. **P0**
- `TS-SEC-001` Authenticated resources shall be protected by server-side authorisation. **P0**

## R2 — Diagnostic assessments

- `TS-FR-010` The system shall provide an initial typing diagnostic using the canonical typing engine. **P0**
- `TS-FR-011` The diagnostic shall report speed, accuracy and timing consistency as separate dimensions. **P0**
- `TS-FR-012` The diagnostic shall identify likely key and sequence weaknesses where the sample provides sufficient evidence. **P0**
- `TS-FR-013` The system shall recommend a starting point without permanently labelling the learner. **P0**
- `TS-FR-014` The system shall support repeatable assessments with comparable task conditions. **P1**
- `TS-FR-015` The system should provide endurance and delayed-retention assessments. **P1**
- `TS-DATA-010` Assessment results shall retain passage, configuration and measurement-version context. **P0**

## R3 — Curriculum and progression

- `TS-FR-020` The system shall support learning paths, levels, topics, lessons, skills and exercises as distinct content concepts. **P0**
- `TS-FR-021` The curriculum shall include foundational touch-typing instruction. **P0**
- `TS-FR-022` Learners shall be able to follow guided instruction or choose self-directed practice. **P0**
- `TS-FR-023` Experienced learners shall be able to bypass demonstrated material. **P0**
- `TS-FR-024` Progression shall use configurable mastery criteria rather than fixed WPM bands alone. **P0**
- `TS-FR-025` The curriculum should cover punctuation, numbers, symbols and professional text. **P1**
- `TS-DATA-020` Published lesson and exercise content shall be versioned. **P0**

## R4 — Adaptive learning and practice

- `TS-FR-030` The system shall maintain evidence-based learner skill observations. **P0**
- `TS-FR-031` The system shall identify likely weaknesses using repeated evidence and confidence thresholds. **P0**
- `TS-FR-032` The system shall recommend targeted practice and explain the recommendation. **P0**
- `TS-FR-033` Learners shall be able to accept, defer or choose another suitable activity. **P0**
- `TS-FR-034` Practice shall include sufficient variety to reduce unproductive repetition. **P1**
- `TS-FR-035` The system should support spaced practice and delayed reassessment. **P1**
- `TS-NFR-030` Initial recommendations shall use explainable rules; machine learning is deferred until data quality and scale justify it. **P0**

## R5 — Typing engine and measurement

- `TS-FR-040` Diagnostics, lessons, practice and professional tasks shall use one canonical typing engine. **P0**
- `TS-FR-041` The engine shall support insertion, deletion, correction, selection replacement and other relevant text-edit operations. **P0**
- `TS-FR-042` The engine shall distinguish first-attempt errors from final-text errors. **P0**
- `TS-FR-043` The engine shall measure raw speed, net speed, accuracy and timing metrics according to a documented versioned policy. **P0**
- `TS-FR-044` The engine shall support pause, resume, interruption and recoverable session states. **P0**
- `TS-FR-045` The engine shall handle Unicode text and input-method composition without silently rewriting learner input. **P0**
- `TS-NFR-040` Typing feedback shall not depend on a network round trip per keystroke. **P0**
- `TS-DATA-040` Historical results shall preserve the measurement-engine version and relevant session conditions. **P0**

## R6 — Keyboard system, layouts and themes

- `TS-FR-050` The keyboard system shall separate physical key position, operating-system layout, generated character and virtual layout representation. **P0**
- `TS-FR-051` The initial experience shall support a well-defined QWERTY configuration. **P0**
- `TS-FR-052` The architecture shall permit additional layouts such as Dvorak and Colemak. **P1**
- `TS-FR-053` The interface shall provide optional visual key and finger-zone guidance. **P0**
- `TS-FR-054` Keyboard heatmaps shall derive from measured skill evidence. **P1**
- `TS-UX-050` Appearance themes and keyboard-layout configuration shall be independent settings. **P0**
- `TS-FR-055` The system shall not claim to detect the learner's actual finger usage from ordinary browser input. **P0**

## R7 — Professional and technical typing

- `TS-FR-060` The system shall support natural-language passages. **P0**
- `TS-FR-061` The system should support code-oriented exercises with exact whitespace, case and punctuation policies. **P1**
- `TS-FR-062` The system should support academic, business, numerical and long-form practice collections. **P1**
- `TS-FR-063` Passage metadata shall describe language, domain, difficulty and relevant character features. **P1**
- `TS-DATA-060` Content provenance and licensing status shall be recorded. **P0**
- `TS-UX-060` Typing performance shall not be presented as a measure of programming skill or writing quality. **P0**

## R8 — Analytics and progress

- `TS-FR-070` Learners shall be able to review session history. **P0**
- `TS-FR-071` Analytics shall show speed, accuracy and consistency separately. **P0**
- `TS-FR-072` The system shall provide meaningful comparisons across comparable sessions. **P0**
- `TS-FR-073` The system should provide per-key, transition and domain analytics. **P1**
- `TS-FR-074` Learners shall be able to export their data in machine-readable formats. **P0**
- `TS-FR-075` The system should provide printable or PDF reports. **P1**
- `TS-DATA-070` Analytics shall distinguish measured, aggregated, estimated and predicted values. **P0**

## R9 — Accessibility and personalisation

- `TS-ACC-001` The product shall target WCAG 2.2 AA conformance. **P0**
- `TS-ACC-002` All core workflows shall be operable using keyboard navigation. **P0**
- `TS-ACC-003` Focus indicators, semantic structure, accessible names and screen-reader support shall be provided. **P0**
- `TS-ACC-004` Colour shall not be the sole carrier of meaning. **P0**
- `TS-ACC-005` Learners shall be able to control motion, sound, text size and relevant feedback. **P0**
- `TS-ACC-006` Charts and heatmaps shall have text or tabular alternatives. **P0**
- `TS-UX-090` The interface shall adapt to desktop, tablet and mobile viewports without assuming a physical keyboard exists on every device. **P0**

## R10 — Motivation and engagement

- `TS-FR-080` Learners shall be able to set and revise personal goals. **P0**
- `TS-FR-081` Progress indicators shall communicate meaningful skill development. **P0**
- `TS-FR-082` Achievements, milestones and reminders shall be optional. **P1**
- `TS-UX-080` The product shall not use punitive streak loss, lives, energy limits, forced competition or scarcity mechanics. **P0**
- `TS-UX-081` Competition shall be optional and separate from essential learning. **P1**

## R11 — Administration and content operations

- `TS-FR-090` Authorised administrators shall manage curriculum and practice content without editing application source code. **P0**
- `TS-FR-091` Content shall support draft, review and publish states. **P0**
- `TS-FR-092` Administrative roles shall have least-privilege permissions. **P0**
- `TS-SEC-090` Administrative actions shall be auditable. **P0**
- `TS-FR-093` Content version history and rollback should be supported. **P1**

## R12 — Security, privacy and governance

- `TS-SEC-100` The platform shall use secure authentication, session management and recovery practices. **P0**
- `TS-SEC-101` All access control shall be enforced server-side. **P0**
- `TS-SEC-102` The platform shall defend against common web threats, including injection, XSS, CSRF, credential abuse and insecure direct object references. **P0**
- `TS-DATA-100` The platform shall minimise collection and retention of learner data. **P0**
- `TS-DATA-101` Learners shall have accessible data export and deletion processes. **P0**
- `TS-DATA-102` Arbitrary typed passage text shall not be retained by default unless required for an explicit feature and disclosed. **P0**
- `TS-LEGAL-001` The service shall undergo a legal and privacy review against applicable Kenyan data-protection requirements before public launch. **P0**
- `TS-SEC-103` Backups, restoration and incident response shall be documented and tested. **P0**

## Cross-cutting non-functional requirements

- `TS-NFR-001` The typing interaction shall remain responsive under normal supported device conditions.
- `TS-NFR-002` Measurement shall be deterministic for the same event sequence and measurement version.
- `TS-NFR-003` Core practice shall continue locally during temporary network interruption where feasible.
- `TS-NFR-004` The system shall recover or clearly explain interrupted sessions.
- `TS-NFR-005` Application modules shall have explicit ownership and contracts.
- `TS-NFR-006` The platform shall support observability without collecting unnecessary personal data.
- `TS-NFR-007` The system shall be maintainable and testable as a modular monolith.
- `TS-NFR-008` The product shall avoid unnecessary third-party scripts and tracking.

## Open specification items

Before implementation of the relevant feature, define:
1. Exact raw WPM and net WPM formulas, including corrections and deletions.
2. Character counting convention for Unicode and grapheme clusters.
3. Pause, idle and active-time thresholds.
4. Passage comparability metadata and scoring conditions.
5. Skill proficiency confidence model.
6. Initial diagnostic length and task composition.
7. Exact first-release curriculum content.
8. Authentication provider and hosting choices.
9. Data retention schedule and legal review.
10. Backup RPO/RTO targets.
