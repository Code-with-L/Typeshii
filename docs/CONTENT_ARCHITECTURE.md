# TS-CONTENT-001 — Content Architecture and Editorial System

**Status:** Draft specification  
**Version:** 1.0-draft  
**Date:** 2026-12-05  
**Depends on:** `CURRICULUM_ARCHITECTURE.md`, `CURRICULUM_CONTENT_SCHEMA.md`, `CURRICULUM_PROGRESSION_RULES.md`, `SKILL_MODEL.md`, `SKILL_CATALOGUE_V1.md`, `TYPING_ENGINE.md`

## 1. Purpose

Define how TypeShii's actual learning material is planned, authored, reviewed, tested, published and maintained. This specification turns the curriculum model into a practical content-production system without prematurely generating a huge library of low-quality lessons.

Content is a product capability, not filler around the typing engine. Every published item must have a clear learning purpose, measurable skill target, appropriate difficulty, accessible presentation and documented provenance.

## 2. Content principles

1. **Purposeful:** every item has an objective and a reason to exist.
2. **Authentic:** practice progresses from controlled patterns to meaningful writing.
3. **Varied:** no learner is trapped in repetitive random-character drills.
4. **Measurable:** scored tasks map to canonical skill IDs and a versioned measurement policy.
5. **Fair:** task difficulty distinguishes typing challenge from reading or specialist knowledge.
6. **Accessible:** content supports assistive technologies and alternative input methods.
7. **Original or licensed:** every passage has traceable rights and attribution metadata.
8. **Versioned:** historical results retain the exact content version used.
9. **Culturally considered:** examples avoid unnecessary stereotypes, sensitive details and narrow assumptions.
10. **Human-reviewed:** automated checks support, but do not replace, editorial and pedagogical review.

## 3. Content object model

The system distinguishes these content types:

- **Path:** a goal-oriented learner journey.
- **Stage:** broad capability horizon.
- **Module:** a cluster of related learning objectives.
- **Lesson:** instructional experience with explanations and demonstrations.
- **Exercise template:** reusable definition of a practice task.
- **Exercise instance:** a concrete task generated from a template and parameter set.
- **Passage:** text content used by one or more exercises.
- **Assessment:** controlled evidence-gathering activity.
- **Diagnostic programme:** a sequenced set of assessment tasks for placement.
- **Hint:** optional explanatory support tied to an objective or error pattern.
- **Feedback message:** contextual explanation generated from valid session evidence.
- **Content collection:** curated set of items for a path, domain or release.

A passage is not an exercise. The same passage may be used in multiple contexts only when its reuse policy, familiarity implications and licence permit it. A lesson should reference exercises; it should not duplicate their scoring logic.

## 4. Content layers

### 4.1 Instruction layer
Explains concepts, key locations, patterns, strategies and task expectations. It may include diagrams, keyboard illustrations, short demonstrations and text.

### 4.2 Controlled practice layer
Uses bounded character sets, transitions, words or punctuation patterns to practise a specific objective. Controlled content must remain pronounceable/readable where feasible and should not be random noise for its own sake.

### 4.3 Contextual practice layer
Uses phrases, sentences and prose so learners apply a skill in meaningful context.

### 4.4 Applied domain layer
Uses authentic-looking academic, business, code, command-line and numeric material. The learner should not need specialist knowledge to understand the task unless domain knowledge is explicitly part of the intended context.

### 4.5 Verification layer
Uses fresh, unfamiliar or calibrated material to test transfer, retention and sustained performance. Assessment content must be protected from overexposure where familiarity could distort results.

## 5. Content production pipeline

1. **Brief:** define audience, learning objective, skill targets and use context.
2. **Design:** choose content type, exercise type, task constraints and difficulty vector.
3. **Draft:** author instruction, text or task specification.
4. **Rights check:** record source, licence, permission and attribution.
5. **Pedagogical review:** verify objective, sequencing, feedback and difficulty.
6. **Language/editorial review:** check grammar, clarity, spelling, cultural suitability and terminology.
7. **Technical validation:** check Unicode grapheme segmentation, exact target text, scoring policy, layout compatibility and metadata.
8. **Accessibility review:** check structure, screen-reader output, contrast dependencies and alternative presentation.
9. **Pilot:** test with representative learners and inspect confusion/abandonment.
10. **Approve and publish:** assign immutable version and release status.
11. **Monitor:** review performance, error rates, learner feedback and content ageing.
12. **Revise or retire:** publish a new version; preserve historical references.

No content should move directly from draft to production merely because it looks plausible.

## 6. Editorial standards

### 6.1 Instruction writing
- Use direct, adult-respectful language.
- Explain one main idea at a time.
- Prefer concrete examples over motivational slogans.
- Do not shame slow, inaccurate or alternative-input learners.
- Explain the purpose of a drill and how it relates to real typing.
- Avoid implying that a learner's body or finger movement is being monitored.
- Do not promise a particular WPM improvement or mastery timeline.

### 6.2 Passage writing
- Prefer natural, coherent text over artificial repetition.
- Avoid unnecessary proper names, unusual vocabulary and obscure subject matter in general typing tests.
- Keep sentence complexity appropriate to the intended task.
- Ensure punctuation is intentional and not accidentally malformed.
- Use consistent typographic conventions within each language.
- Keep code snippets syntactically plausible and clearly labelled as practice material.
- Do not include credentials, real personal data, private messages or secrets.
- Avoid passages whose meaning requires specialised knowledge unless that is the stated domain.

### 6.3 Feedback writing
Feedback should identify observable behaviour, not infer character or ability. Examples:
- Good: “Your accuracy remained stable through the final section.”
- Good: “The semicolon and closing-bracket combinations caused most errors in this task.”
- Bad: “You are careless.”
- Bad: “Your fingers are not moving correctly.”
- Bad: “You have poor concentration.”

## 7. Content difficulty and calibration

Every exercise should declare the dimensions in `CURRICULUM_CONTENT_SCHEMA.md`. Editorial labels such as beginner/intermediate/advanced are navigation aids, not calibrated measurement claims.

Calibration process:
1. Create a task specification and expected target skill.
2. Run internal technical validation.
3. Pilot with learners spanning the intended experience range.
4. Inspect completion, accuracy, timing, abandonment and qualitative feedback.
5. Compare only tasks with sufficiently similar measurement conditions.
6. Adjust content or metadata and issue a new version.
7. Retain calibration notes and sample limitations.

Do not derive difficulty solely from WPM. A passage may be linguistically simple but symbol-dense, or linguistically complex but easy to type.

## 8. Content variety and familiarity management

- Reuse controlled practice patterns for learning, but vary their concrete sequences.
- Track whether a learner has seen a passage or a close variant.
- Do not use a memorised passage as the sole evidence of transfer or mastery.
- Keep a pool of equivalent assessment passages where comparison is required.
- Avoid presenting the same exact assessment passage repeatedly in a short interval.
- Where content reuse is necessary, label familiarity and qualify interpretation.
- Do not use randomness that makes difficulty unpredictable or unrepeatable.

## 9. Language and keyboard layout policy

A language release requires:
- defined language tag and script;
- verified Unicode segmentation;
- comparison/equivalence policy;
- reviewed punctuation and orthographic conventions;
- suitable text corpus/content provenance;
- keyboard layout mapping and modifier behaviour;
- language-specific skill evidence review;
- native or demonstrably fluent editorial review.

English-language content and a US-QWERTY mapping must not be treated as universal. The first-release language and layout scope remain open pending validation. Do not claim support for a language merely because the input field accepts its characters.

## 10. Content rights and licensing

Every passage must carry a rights record. Acceptable sources include:
- original TypeShii-authored text with documented ownership;
- commissioned text with written rights terms;
- public-domain material whose status is checked for relevant jurisdictions;
- permissively licensed material with required attribution and licence compliance;
- user-provided text under clear consent and retention rules.

Do not:
- copy passages from commercial typing sites;
- scrape books, news articles or websites for exercise text;
- assume short excerpts are automatically safe;
- remove attribution requirements;
- use generated content to disguise copied source text.

Legal review is required before large-scale third-party content ingestion.

## 11. Quality assurance

Automated validation should check:
- unique IDs and versions;
- valid skill references;
- required metadata;
- valid language tags;
- Unicode normalization policy where explicitly specified;
- grapheme count and target integrity;
- passage licence/provenance presence;
- no accidental duplicate target text in protected assessments;
- prerequisite graph acyclicity;
- supported task and scoring policy combinations;
- text length and difficulty metadata consistency;
- forbidden private-data patterns where practical.

Human review should check:
- learning objective clarity;
- age-appropriate and adult-respectful tone;
- naturalness and linguistic quality;
- domain authenticity;
- cultural suitability;
- accessibility;
- content rights evidence.

Automated checks cannot establish pedagogical quality or legal rights by themselves.

## 12. Content performance analytics

Evaluate content using:
- start and completion rates;
- abandonment point;
- attempts and repeat frequency;
- objective evidence gained;
- learner-reported clarity;
- error distribution;
- task difficulty calibration;
- transfer and retention outcomes;
- accessibility issue reports.

Do not optimise content only for engagement, session length or streak continuation. A short lesson that achieves its objective may be better than a long one.

## 13. Content administration requirements

Content administration should support:
- draft/review/approved/published/retired lifecycle;
- structured metadata editing;
- passage preview;
- skill-target selection from canonical registry;
- version comparison;
- reviewer comments and approval history;
- licence/provenance attachments;
- validation reports;
- scheduled review;
- rollback to a prior published version without rewriting learner history.

V1 can use a simple internal authoring workflow; a complex visual CMS is not a prerequisite.

## 14. Initial content strategy

Build a compact, representative launch library before expanding breadth. Prioritise:
- diagnostic samples;
- Foundations lessons and controlled practice;
- General prose practice;
- accuracy and fluency interventions;
- punctuation and capitalisation;
- number and symbol introduction;
- a small applied text collection;
- unfamiliar transfer and delayed review samples.

The detailed initial inventory and minimum launch quantities are in `INITIAL_CONTENT_INVENTORY.md`. Lesson blueprints are in `FOUNDATIONS_LESSON_BLUEPRINTS.md`.

## 15. Open decisions

1. Confirm initial languages, scripts and layouts.
2. Confirm the content rights policy and review owner.
3. Select content authoring format and internal administration approach.
4. Determine assessment passage pool size and exposure rules.
5. Decide whether audio/video demonstrations are needed in v1.
6. Define editorial review roles and release authority.
7. Validate content difficulty with a beginner/experienced pilot.
8. Confirm whether user-submitted text is in scope; it is not required for v1.

## 16. Acceptance criteria

The content system is ready for implementation when:
- content types are distinct and versionable;
- each item has mandatory metadata and canonical skill references;
- rights and provenance are mandatory;
- lesson and exercise review workflows are defined;
- task difficulty is multidimensional;
- assessment familiarity is managed;
- automated and human QA responsibilities are separated;
- the launch inventory is feasible and prioritised;
- a small representative content set has been piloted.
