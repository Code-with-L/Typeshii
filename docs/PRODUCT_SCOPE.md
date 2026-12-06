# Product Scope and Boundaries

**Status:** Draft

## Initial product capability areas

1. Identity, accounts and learner profiles.
2. Initial and repeatable diagnostics.
3. Structured curriculum and flexible progression.
4. Adaptive practice and recommendations.
5. Canonical typing engine and measurement.
6. Keyboard layouts, virtual keyboard and guidance.
7. Professional and technical typing.
8. Analytics and progress history.
9. Accessibility and personalisation.
10. Healthy motivation and goals.
11. Content and platform administration.
12. Security, privacy and data governance.

## Proposed first-release scope (P0)

- Public product introduction and guest exploration.
- Account registration, login, recovery and profile preferences.
- A baseline diagnostic using the shared typing engine.
- A small but coherent beginner curriculum.
- Basic targeted practice based on measured weaknesses.
- Core typing session metrics and session history.
- Initial QWERTY support with layout architecture that does not hard-code QWERTY assumptions.
- A focused typing workspace that works on desktop and remains usable on smaller screens.
- Essential accessibility and privacy controls.
- Data export and account deletion workflows.
- Admin-managed, versioned learning content.
- Automated tests for scoring, input handling, access control and core journeys.

The precise P0 boundary must be confirmed after technical prototypes and effort estimation.

## Follow-up scope (P1)

- Dvorak and Colemak support, after layout mapping is validated.
- Advanced skill analytics and key/transition heatmaps.
- Long-form endurance assessments.
- Delayed retention reassessments.
- More professional domains and code collections.
- Custom passages and learner-created workspaces.
- Session replay or error replay, subject to privacy design.
- PDF reports and richer export.
- Advanced goals and optional reminders.

## Future scope (P2 / deferred)

- Multiplayer competition and races.
- Institutional classroom and organisation management.
- Public profiles, social feeds and leaderboards.
- Machine-learning recommendations.
- Full offline curriculum.
- Native desktop application.
- Advanced custom keyboard-layout editor.
- Analytics warehouse and dedicated data platform.
- Microservices or event-streaming infrastructure.

## Scope guardrails

- A feature is not P0 merely because a competitor has it.
- Do not add gamification that undermines autonomy or learning quality.
- Avoid feature proliferation before the core typing loop is excellent.
- Keep lesson/content authoring separate from application code.
- Preserve a clear path from beginner instruction to professional practice.
- The product should not imply that a high WPM score alone equals mastery.
