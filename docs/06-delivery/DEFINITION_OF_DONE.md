# Definition of Done — TypeShii

A task is complete only when all applicable checks below are satisfied.

## Product
- Requirement and user outcome are clear.
- Scope and non-goals are respected.
- User-facing language is accurate and non-manipulative.

## Engineering
- TypeScript strict checks pass.
- Code is modular and follows documented boundaries.
- Input and measurement behaviour is deterministic where claimed.
- Errors, retries and interrupted states are handled.
- No secrets or personal data are committed.

## Quality
- Unit and integration tests cover changed logic.
- Browser tests cover changed user interactions.
- Regression fixtures remain intact.
- Accessibility is checked for the affected flow.
- Performance is measured where responsiveness is material.

## Privacy and security
- Data collected is necessary and documented.
- Raw typed content is not leaked to logs/telemetry.
- Server-side ownership/authorisation is tested for protected resources.
- Threat-model implications are reviewed.

## Documentation and evidence
- Relevant specs and decisions are updated.
- Test commands and results are recorded.
- Known limitations are explicit.
- No unverified claim of support, compliance or completion is made.

## Release
A feature may be merged before public release if it meets its engineering definition of done. Public release additionally requires the Build Readiness Gate, content rights review, operational readiness, accessibility review and legal/privacy review.
