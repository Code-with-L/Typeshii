# Requirements Traceability Matrix

**Status:** Initial mapping; complete detailed verification links during implementation planning.

| Domain | Requirements | Architecture / design coverage | Verification evidence |
|---|---|---|---|
| R1 Identity and profiles | TS-FR-001–004, TS-DATA-001, TS-SEC-001 | Identity module, profile boundary, server authority | Auth, authorisation, guest-mode and profile tests |
| R2 Diagnostics | TS-FR-010–015, TS-DATA-010 | Assessment workflow, shared engine, measurement versions | Diagnostic fixtures, repeatability and comparability tests |
| R3 Curriculum | TS-FR-020–025, TS-DATA-020 | Versioned content model and learning-path module | Content validation, progression and bypass tests |
| R4 Adaptive practice | TS-FR-030–035, TS-NFR-030 | Skill model and rules-based recommender | Recommendation explainability and confidence tests |
| R5 Typing engine | TS-FR-040–045, TS-NFR-040, TS-DATA-040 | Browser engine, normalisation, deterministic measurement | Input-event fixtures, Unicode, correction and timing tests |
| R6 Keyboard system | TS-FR-050–055, TS-UX-050 | Layout mapping and optional virtual keyboard | Layout mapping and visual-guidance tests |
| R7 Professional typing | TS-FR-060–063, TS-DATA-060, TS-UX-060 | Domain collections and versioned passages | Exact-text and content provenance tests |
| R8 Analytics | TS-FR-070–075, TS-DATA-070 | Session history and aggregate views | Aggregation, comparability and export tests |
| R9 Accessibility | TS-ACC-001–006, TS-UX-090 | Accessible component system and responsive workspace | Automated checks plus manual assistive-technology testing |
| R10 Motivation | TS-FR-080–082, TS-UX-080–081 | Goals and optional milestones | UX review and preference tests |
| R11 Administration | TS-FR-090–093, TS-SEC-090 | Content operations and role permissions | Permission matrix, audit and publishing tests |
| R12 Security/privacy | TS-SEC-100–103, TS-DATA-100–102, TS-LEGAL-001 | Security controls, governance and retention | Threat-model review, security tests, export/deletion and restore drills |

## Traceability rules

- Every P0 requirement must map to at least one implementation component and one verification activity.
- Every user-facing feature must map back to one or more product requirements.
- Every measurement result must identify the measurement version used.
- Any requirement change must be reflected in this matrix and the decision log.
- Unimplemented requirements must remain visible; do not silently remove them from scope.
