# TypeShii Curriculum Content Schema

**Status:** Draft data contract  
**Version:** 1.0-draft  
**Date:** 2026-12-05  
**Parent specification:** `CURRICULUM_ARCHITECTURE.md`

## 1. Purpose

Define the minimum content metadata required to author, validate, publish, measure and retire curriculum material. This is a logical content contract, not a final SQL schema or API specification.

## 2. Shared content envelope

Every published content object should include:

| Field | Type | Required | Notes |
|---|---|---:|---|
| `id` | Stable string | Yes | Immutable identifier; never recycle |
| `version` | Integer/semantic version | Yes | Increment when meaning or scoring changes |
| `status` | Enum | Yes | draft, review, approved, published, retired |
| `title` | Localised string | Yes | Learner-facing title |
| `summary` | Localised string | Yes | Short purpose statement |
| `language` | BCP 47 tag | Yes | Exact content language |
| `script` | Identifier | Yes | Writing system/script |
| `layout_ids` | Array | Yes | Compatible keyboard layouts; may include `any` only where justified |
| `skill_targets` | Array of skill references | Yes | Must resolve to canonical catalogue IDs |
| `difficulty` | Object | Yes | Vector defined below |
| `estimated_duration_seconds` | Integer | Yes | Estimate, not a promise |
| `accessibility_notes` | Array | Yes | Include relevant accommodations |
| `measurement_policy_version` | String | For scored tasks | Must match supported typing-engine policy |
| `created_at` / `updated_at` | Timestamp | Yes | UTC |
| `author_id` / `reviewer_id` | Reference | Yes for publish | Audit trail |
| `source_records` | Array | Yes for passages | Provenance and licence |
| `review_due_at` | Timestamp | Yes | Content review lifecycle |

## 3. Difficulty object

Store dimensions independently:

- `character_set_breadth`: controlled enum or numeric range;
- `sequence_rarity`: calibrated value or `unknown`;
- `linguistic_complexity`: controlled editorial band;
- `punctuation_density`: low / medium / high / specialised;
- `formatting_complexity`: plain / mixed-lines / structured / indentation-sensitive;
- `length_graphemes`: integer target length;
- `domain`: general / academic / business / code / command-line / numeric / other;
- `domain_familiarity`: general / specialist / learner-selected;
- `layout_demand`: basic / modifiers / symbols / layout-specific;
- `language_complexity_notes`: editorial notes.

Do not calculate a universal scalar from this vector until calibration research supports it. Unknown is preferable to fabricated precision.

## 4. Lesson record

A lesson extends the shared envelope with:

| Field | Type | Required | Notes |
|---|---|---:|---|
| `lesson_type` | Enum | Yes | concept, key_introduction, guided_technique, strategy, applied_domain, review, assessment_briefing |
| `objectives` | Array | Yes | Observable learner outcomes |
| `module_id` | Reference | Yes | Parent module |
| `path_ids` | Array | No | Paths that include this lesson |
| `prerequisites` | Array | Yes | Lesson/module/skill evidence conditions |
| `instruction_blocks` | Ordered array | Yes | Explanation, demo, guided practice, independent practice, feedback, check |
| `hint_policy` | Object | Yes | Availability and learner control |
| `completion_policy` | Object | Yes | Completion is not mastery |
| `next_actions` | Array | Yes | Suggested continuation and alternatives |

Instruction blocks should be structured content, not arbitrary HTML. Support text, key labels, diagrams/illustrations, audio/video only where useful and accessible.

## 5. Exercise record

An exercise extends the shared envelope with:

- `exercise_type`;
- `task_mode`: instruction, practice, assessment, hybrid;
- `target_content_id` or generated target specification;
- `target_text_version` where text is fixed;
- `input_policy`: exact, prose-equivalent, or explicit locale-aware policy;
- `correction_policy`;
- `paste_policy`;
- `time_policy`;
- `completion_policy`;
- `hint_policy`;
- `scoring_profile`;
- `quality_flags`;
- `reuse_policy` and familiarity tracking.

A scored exercise must identify the canonical typing-engine measurement version. Do not store a derived score without its task and policy context.

## 6. Assessment record

An assessment extends the exercise contract with:
- assessment purpose: placement, skill check, transfer, retention, endurance;
- target skill(s);
- sampling plan and minimum evidence conditions;
- content familiarity requirement;
- comparability group or calibration reference;
- validity/quality rules;
- permitted retries and retest interval guidance;
- result interpretation copy;
- confidence calculation contract.

An assessment is not simply a practice exercise with a timer. It must have a defined evidence purpose.

## 7. Passage and source record

Each passage requires:
- passage ID and immutable version;
- exact text or protected content reference;
- language/script;
- domain and topic tags;
- length in canonical grapheme clusters;
- punctuation and formatting metadata;
- editorial complexity notes;
- source title/creator/publisher where applicable;
- source URL or archival reference where appropriate;
- licence name and version;
- attribution requirements;
- permission evidence where needed;
- jurisdiction/review note for public-domain status;
- content sensitivity review;
- date acquired and next review date.

Never assume that online availability means a passage is free to reproduce. Keep the licence record attached to the exact passage version.

## 8. Prerequisite expression

Prerequisites should be machine-readable but simple. Supported conditions:
- completed lesson/module;
- skill proficiency at or above a specified state;
- minimum confidence;
- sufficient recent evidence;
- selected goal/path;
- accessibility or layout compatibility.

A prerequisite may be satisfied by a lesson completion or equivalent evidence. Avoid arbitrary nested Boolean expressions in v1. If a learner bypasses a lesson, record the bypass reason and supporting evidence.

## 9. Versioning and publication

- Published content versions are immutable.
- Correct spelling/editorial errors with a patch version if meaning and scoring are unchanged.
- Change target text, task requirements, difficulty, skill targets or scoring semantics with a new content version.
- Retired content remains addressable for historical result interpretation.
- Never silently replace the text behind an existing assessment ID.
- Re-run quality checks when the typing-engine measurement policy changes.
- Keep learner progress references to exact content versions.

## 10. Content validation rules

Reject publication when:
- IDs are duplicated;
- skill references do not resolve;
- language/script is missing;
- passage provenance or licence is missing;
- scored task lacks a measurement policy version;
- difficulty metadata contradicts the task;
- accessibility review is absent;
- prerequisites form a cycle;
- content includes unlicensed copyrighted material;
- target text has not been checked for Unicode/grapheme correctness;
- result interpretation promises more than the assessment can establish.

## 11. Logical relationships

- A path contains ordered modules.
- A module contains lessons and recommended exercises.
- A lesson references one or more exercises.
- An assessment references one or more immutable task/content versions.
- An exercise targets one or more canonical skills.
- A passage can be reused only where its licence and familiarity policy permit.
- Learner evidence references the exact exercise, task version and measurement policy.
- Historical evidence must remain interpretable after content retirement.

## 12. Open decisions

- Physical representation in PostgreSQL and content delivery format.
- Whether passage text is stored in the primary database or object storage.
- Localisation workflow and translation review.
- Content authoring/admin tooling.
- Licence metadata vocabulary and legal review workflow.
- Exact versioning syntax and publication approval roles.
