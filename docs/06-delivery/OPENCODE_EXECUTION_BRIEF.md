# OpenCode Execution Brief — TypeShii

**Documentation baseline:** 0.9.0  
**Execution mode:** autonomous within the bounded milestone  
**Current product state:** pre-implementation; first milestone is a validation prototype

## 1. Role and authority

Act as the implementation engineer. Treat this documentation repository as the product and architecture source of truth. Do not redesign the product or silently change measurement policy.

Make routine implementation decisions independently. Stop and report only when a decision materially changes product scope, privacy, scoring semantics, supported-platform promises, cost or security posture.

## 2. Mandatory reading order

1. `README.md`
2. `docs/00-foundation/PRODUCT_VISION.md`
3. `docs/00-foundation/PRODUCT_SCOPE.md`
4. `docs/04-architecture/TYPING_ENGINE.md`
5. `docs/04-architecture/TYPING_ENGINE_BROWSER_VALIDATION.md`
6. `docs/04-architecture/TYPING_ENGINE_TEST_VECTORS.md`
7. `docs/04-architecture/PROTOTYPE_AND_VALIDATION_PLAN.md`
8. `docs/06-delivery/BUILD_READINESS_GATE.md`
9. `docs/06-delivery/FIRST_BUILD_MILESTONE.md`
10. `docs/06-delivery/VALIDATION_TEST_MATRIX.md`

Read supporting architecture and UX documents whenever the implementation touches those areas.

## 3. First milestone only

Implement the typing-engine browser validation harness described in `FIRST_BUILD_MILESTONE.md`.

Do not implement account registration, production database, subscription/payment, analytics dashboard, admin CMS, AI/ML, social features or full curriculum in this milestone.

## 4. Engineering constraints

- TypeScript strict mode.
- React + Vite for the harness UI unless the repository already has a sound compatible setup.
- Keep the canonical measurement core framework-independent.
- Native textarea is the scored input host for sequential plain-text tasks.
- Do not control/rewrite the textarea value on every React render.
- Actual post-input buffer is authoritative.
- Do not send network requests per keystroke.
- Do not persist raw typed text to a server or telemetry.
- Use a pinned grapheme segmentation adapter; do not silently rely on runtime-dependent Unicode segmentation.
- Keep scoring policy versioned and test vectors authoritative.
- No claims of actual finger detection.
- Do not mark a browser/device as supported until tests are executed on it.
- Never weaken a test or delete a failing test merely to obtain a green pipeline.

## 5. Required workflow

1. Inspect repository and existing code before modifying.
2. Create or update a concise implementation plan.
3. Implement one vertical slice at a time.
4. Add unit tests before broad UI polish.
5. Run formatting, lint, typecheck, unit tests and browser tests.
6. Record commands, environment, actual outcomes and failures.
7. Update documentation only where implementation evidence justifies a change.
8. Keep changes small and reviewable.

## 6. Reporting format

At the end, report:
- files created/changed;
- architecture decisions made;
- tests run with exact command and result;
- browsers/devices actually tested;
- known failures and unresolved risks;
- whether milestone acceptance criteria passed;
- next recommended task.

Never say "complete", "verified" or "supported" without evidence.
