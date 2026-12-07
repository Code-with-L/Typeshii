# Testing Strategy

**Status:** Proposed quality plan

## Testing principles

- Test the canonical typing engine before building dependent features.
- Make scoring tests deterministic and fixture-driven.
- Test user journeys, not only isolated components.
- Test security and access boundaries.
- Include accessibility and responsive checks in definition of done.
- Test recovery and failure states.
- Preserve regression fixtures for every discovered input bug.

## Test layers

### Unit tests
- scoring formulas;
- event normalisation;
- Unicode and grapheme handling;
- session lifecycle;
- skill observation aggregation;
- recommendation rules;
- content validation;
- permission policies.

### Integration tests
- database constraints and transactions;
- session submission and idempotency;
- account/profile workflows;
- content publishing;
- export and deletion;
- progress aggregation.

### End-to-end tests
- guest practice;
- registration and login;
- initial diagnostic;
- lesson completion;
- adaptive recommendation;
- practice session;
- progress review;
- account export and deletion request;
- admin content publishing.

### Accessibility tests
- automated semantic and contrast checks;
- keyboard-only navigation;
- focus order and focus visibility;
- screen-reader interaction;
- reduced motion;
- zoom/text resizing;
- chart and heatmap alternatives.

### Performance tests
- typing input-to-feedback latency;
- long-session stability;
- large passage rendering;
- API response times;
- database query performance;
- recovery after temporary network loss.

### Security tests
- authentication and recovery abuse;
- authorisation and object ownership;
- CSRF/XSS/injection;
- rate limits;
- admin role boundaries;
- data export and deletion permissions.

## Typing engine acceptance gate

No measured feature should ship until:
- scoring formulas are specified and versioned;
- correction semantics are documented;
- Unicode and IME fixtures pass;
- pause/idle handling is tested;
- measurement determinism is verified;
- browser differences have been tested;
- result context is preserved.

## Suggested tooling

- Vitest for unit and integration tests.
- Playwright for browser end-to-end tests.
- Accessibility tooling plus manual assistive-technology testing.
- Load testing tool selected during deployment planning.

## Definition of done

A feature is complete only when:
- requirements and acceptance criteria are satisfied;
- tests cover expected and edge cases;
- accessibility has been considered and tested;
- errors and loading/empty/offline states exist;
- privacy and security implications are reviewed;
- documentation is updated;
- no unrelated design or architecture decisions have been silently changed.
