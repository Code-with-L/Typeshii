# TypeShii Build Readiness Gate

**Status:** Draft gate; must be completed before full implementation baseline

## 1. Product gate
- [ ] Product vision, audience, principles and v1 scope approved.
- [ ] Core user journeys and navigation model approved.
- [ ] Monetisation policy and free/ad-free commitment reflected in requirements.
- [ ] Launch exclusions and P1/P2 boundaries explicit.

## 2. Requirements gate
- [ ] Every P0 requirement has a stable ID, rationale and acceptance criteria.
- [ ] Requirements trace to UX, architecture and tests.
- [ ] Conflicts and duplicates resolved.
- [ ] Non-functional requirements have measurable targets or a named validation method.

## 3. Learning/content gate
- [ ] Skill catalogue and proficiency rules baselined.
- [ ] Curriculum prerequisites and bypass rules baselined.
- [ ] Diagnostic and assessment definitions baselined.
- [ ] Recommendation policy baselined.
- [ ] Initial content authored, reviewed and rights-cleared.
- [ ] Supported languages/scripts/layouts explicitly listed.

## 4. Typing engine gate — blocking
- [ ] Unicode segmentation version selected and conformance tests pass.
- [ ] Native input harness passes required browser/OS/IME matrix.
- [ ] Edit alignment and first-attempt attribution are deterministic or explicitly unavailable.
- [ ] Timing and paste policy validated.
- [ ] Performance budgets measured on representative devices.
- [ ] Canonical test vectors pass in client and server implementations.

## 5. Architecture/security gate
- [ ] Modular monolith boundaries and deployment model approved.
- [ ] Database schema and migration strategy reviewed.
- [ ] API contracts and error model reviewed.
- [ ] Authentication provider and account lifecycle selected.
- [ ] Hosting, backups, monitoring and recovery targets approved.
- [ ] Threat model and privacy lifecycle reviewed.
- [ ] Export/deletion and ownership tests designed.

## 6. UX/accessibility gate
- [ ] Design tokens and components approved after contrast validation.
- [ ] Responsive layouts and loading/empty/error/offline states specified.
- [ ] Core flows reviewed with target learners.
- [ ] Accessibility audit plan and assistive input alternatives defined.

## 7. Delivery gate
- [ ] Repository conventions, CI, lint, typecheck and test commands specified.
- [ ] Vertical-slice milestones and dependencies approved.
- [ ] Definition of done and release checklist approved.
- [ ] OpenCode receives this documentation as the source of truth.

## Gate outcome

- **Ready:** all blocking items pass; non-blocking items have owners and dates.
- **Conditionally ready:** only explicitly accepted non-blocking risks remain.
- **Not ready:** any blocking item lacks evidence or an approved bounded fallback.

A planning document cannot mark itself ready. Gate status must reflect executed evidence.
