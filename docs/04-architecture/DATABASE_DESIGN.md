# Database Design — Logical Model

**Status:** Logical model only; no physical schema approved.

## Recommended database

PostgreSQL as the primary relational database. Exact version and managed provider remain open.

## Logical domains and candidate entities

### Identity and access
- `User`
- `AuthCredential`
- `AuthSession`
- `Role`
- `Permission`
- `UserRole`

### Learner profile
- `LearnerProfile`
- `Goal`
- `Preference`
- `KeyboardLayoutPreference`
- `AccessibilityPreference`

### Curriculum and content
- `LearningPath`
- `Level`
- `Topic`
- `Lesson`
- `LessonVersion`
- `Exercise`
- `Passage`
- `PassageVersion`
- `Collection`
- `ContentProvenance`

### Typing and measurement
- `TypingSession`
- `SessionEvent` (only if retention is justified)
- `SessionCheckpoint`
- `SessionMeasurement`
- `MeasurementVersion`
- `SessionConfiguration`

### Skills and recommendations
- `Skill`
- `SkillObservation`
- `SkillProfile`
- `Recommendation`
- `RecommendationHistory`
- `PracticePlan`

### Progress and motivation
- `ProgressSnapshot`
- `PersonalRecord`
- `ProgressAggregate`
- `Milestone`
- `Achievement`
- `GoalProgress`

### Governance and operations
- `AuditLog`
- `DataExport`
- `DeletionRequest`
- `RetentionPolicy`
- `AdminContentReview`

## Data principles

- Separate authentication identity from learner preferences and progress.
- Preserve historical measurements; do not overwrite old results when scoring changes.
- Keep content and passage versions immutable once used in a completed assessment.
- Store only the minimum event detail needed for product functionality.
- Do not store arbitrary typed text by default.
- Record measurement version and context on every result.
- Prefer relational constraints for ownership and integrity.
- Use explicit retention and deletion workflows.

## Browser-local data

IndexedDB may store:
- active session state;
- recoverable checkpoints;
- unsent session summaries;
- limited cached content;
- local preferences where appropriate.

Browser storage is best-effort and may be cleared by the user or browser. Do not promise indefinite persistence.

## Physical schema still required

Before implementation, specify:
- tables and columns;
- primary and foreign keys;
- unique and check constraints;
- indexes and query patterns;
- retention and deletion behaviour;
- migration strategy;
- ownership and tenant boundaries if institutional features are later added;
- idempotency strategy for session submissions;
- transaction boundaries for progress updates.
