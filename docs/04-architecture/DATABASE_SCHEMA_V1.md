# Database Schema V1 — Logical-to-Physical Design Proposal

**Status:** Proposed; requires implementation review and migration proof

## 1. Conventions

- PostgreSQL relational model.
- UUID primary keys for externally referenced entities.
- `timestamptz` for instants; UTC storage.
- Explicit `created_at`, `updated_at` where mutable.
- Immutable version/result records where historical interpretation matters.
- Foreign keys and unique constraints for integrity.
- Every learner-owned row has a `user_id` ownership path and server-side access check.
- Avoid storing arbitrary typed text or raw keystroke streams by default.

## 2. Core tables

### Identity and learner
- `users(id, auth_subject, email_normalized, status, created_at, deleted_at)`
  - unique `auth_subject`; email uniqueness policy depends on auth provider.
- `learner_profiles(user_id PK/FK, display_name, locale, created_at, updated_at)`
- `learner_preferences(user_id FK, preference_key, value_json, updated_at)`
  - unique `(user_id, preference_key)`; validate keys and JSON schema in application.
- `learner_goals(id, user_id FK, goal_type, target_json, status, created_at)`

### Content
- `content_items(id, content_type, stable_key, status, created_at)`
- `content_versions(id, content_item_id FK, version, payload_json, language_tag, script, layout_id, difficulty_json, provenance_id, published_at)`
  - unique `(content_item_id, version)`.
- `content_provenance(id, source_description, author, licence_id, attribution_text, evidence_uri, reviewed_at, reviewer_id)`
- `curriculum_objectives(id, stable_key, title, description, stage, status)`
- `objective_skill_targets(objective_id FK, skill_id, target_rule_json)`
- `objective_prerequisites(objective_id FK, prerequisite_objective_id FK)`
- `objective_content(objective_id FK, content_version_id FK, relation_type, sort_order)`

### Typing sessions and results
- `typing_sessions(id, user_id FK nullable for guest, task_type, task_version_id, measurement_policy_version, input_mode, layout_id, status, started_at, submitted_at, idempotency_key)`
  - unique `(user_id, idempotency_key)` where user_id is not null; guest sessions use scoped random identifiers.
- `session_results(id, session_id FK unique, metrics_json, quality_flags_json, comparability, active_ms, completed_target_units, total_target_units, created_at)`
- `session_skill_evidence(id, session_result_id FK, skill_id, evidence_json, confidence, observed_at)`
- `session_checkpoints(id, session_id FK, checkpoint_version, encrypted_payload_or_minimal_state, expires_at)`
  - store only minimum recovery state; short expiry; evaluate whether checkpoint persistence is necessary at all.
- `submission_idempotency(user_id, idempotency_key, request_fingerprint, response_reference, expires_at)`
  - unique `(user_id, idempotency_key)`.

### Learning and recommendations
- `learner_objective_progress(user_id, objective_id, state, proficiency, confidence, evidence_count, last_evidence_at, updated_at)`
  - unique `(user_id, objective_id)`.
- `recommendations(id, user_id, policy_version, target_objective_id, content_version_id, rationale_code, rationale_payload, status, created_at, expires_at)`
- `recommendation_events(id, recommendation_id FK, event_type, created_at)`

### Governance
- `data_requests(id, user_id, request_type, status, requested_at, completed_at, outcome_summary)`
- `audit_events(id, actor_user_id, action, resource_type, resource_id, reason_code, created_at)`
- `aggregate_snapshots(id, user_id, snapshot_type, payload_json, generated_at)`

## 3. Indexes and constraints

Initial index candidates:
- sessions `(user_id, started_at DESC)`;
- results via session unique FK;
- evidence `(skill_id, observed_at DESC)` and join path by result;
- learner progress `(user_id, state)`;
- recommendations `(user_id, status, created_at DESC)`;
- published content `(content_type, status)`;
- data requests `(user_id, status)`.

Add indexes only for demonstrated query paths. Enforce valid enum/status transitions in application services and database constraints where practical.

## 4. Data integrity rules

- A result can reference exactly one session.
- A completed session references immutable task and measurement versions.
- Replayed idempotent submission with same fingerprint returns the prior outcome.
- Reuse of an idempotency key with a different fingerprint returns conflict.
- Skill evidence references a valid canonical skill ID.
- Learner progress is a derived projection; source evidence remains immutable.
- Content versions referenced by results cannot be edited in place.
- Deletion workflow anonymises or removes data according to the approved retention policy.

## 5. Security and tenancy

For v1, the user is the primary ownership boundary. Every repository query for private learner data must scope by authenticated user ID. Consider PostgreSQL row-level security only after a proof of concept demonstrates that connection pooling, transaction context and operational tooling are correctly configured. RLS is defence in depth, not a replacement for application authorisation.

## 6. Migration discipline

- Forward-only migrations.
- No destructive migration without explicit backup and rollback/recovery plan.
- CI applies migrations to a clean database and tests upgrade from prior schema.
- Seed data is deterministic and contains no real learner data.
- Schema changes update API and data dictionary documentation.
