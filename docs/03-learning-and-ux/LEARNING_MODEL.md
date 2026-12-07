# TypeShii Learning Model

**Status:** Draft

## Five connected learning environments

### 1. Discover
Purpose: understand the learner's current capabilities.

Possible activities:
- initial diagnostic;
- focused skill checks;
- repeat assessments;
- placement recommendation.

Outputs:
- baseline speed, accuracy and consistency;
- likely strengths and weaknesses;
- evidence confidence;
- recommended starting point.

### 2. Learn
Purpose: build foundational technique and skills.

Instructional unit structure:
1. learning objective;
2. concise explanation;
3. key or pattern demonstration;
4. guided practice;
5. independent practice;
6. feedback and reflection;
7. mastery check;
8. recommended next step.

The curriculum should distinguish learning paths, levels, topics, lessons, skills and exercises. Do not flatten all of these into one generic “lesson” entity.

### 3. Improve
Purpose: improve measured weaknesses.

Practice types:
- individual key practice;
- key-zone practice;
- bigram/trigram transitions;
- words and contextual patterns;
- punctuation, numbers and symbols;
- accuracy-focused practice;
- rhythm-focused practice;
- speed development;
- endurance practice.

Recommendations should explain what evidence triggered them. A learner can defer or choose another suitable task.

### 4. Apply
Purpose: transfer typing ability to realistic material.

Domains:
- natural prose;
- academic and research text;
- business and administration;
- programming and technical text;
- numerical entry;
- long-form writing.

Passages should have metadata for language, length, difficulty, punctuation density, technical vocabulary and content provenance.

### 5. Verify
Purpose: distinguish immediate practice performance from durable ability.

Methods:
- unfamiliar passages;
- comparable repeat diagnostics;
- longer endurance tasks;
- delayed reassessment;
- domain-specific checks.

Do not represent one test as a definitive certificate of mastery.

## Skill model

Track skills at multiple levels:
- individual keys or characters;
- key groups and keyboard zones;
- character transitions;
- common sequences;
- words and punctuation patterns;
- numbers and symbols;
- domain-specific typing patterns;
- broader dimensions such as accuracy, speed, rhythm and endurance.

Skill estimates should include:
- evidence count;
- recency;
- task context;
- confidence;
- measurement version;
- whether the value is directly observed or inferred.

Avoid overreacting to a small sample. A weakness should normally be supported by repeated observations.

## Progression

Four broad conceptual stages:
1. **Foundations** — familiarity, posture/position guidance, core keys and basic accuracy.
2. **Development** — broader key coverage, transitions, words and punctuation.
3. **Proficiency** — reliable accuracy, rhythm, numbers, symbols and varied text.
4. **Mastery** — sustained, adaptable performance across realistic and unfamiliar tasks.

These are not fixed WPM bands. Progression should depend on demonstrated skills and learner goals.

## Assessment principles

- Speed, accuracy and consistency remain separate.
- First-attempt errors and final-text errors are distinct.
- Task difficulty and passage familiarity matter.
- A learner's best session is not necessarily their typical ability.
- Use multiple sessions and varied task types for stronger conclusions.
- Do not infer physical finger use from character output.


## Canonical skill model

The learner capability taxonomy, evidence model, proficiency states, confidence rules and adaptive-input contract are defined in `SKILL_MODEL.md` (TS-LEARN-001). The initial compact v1 skill list is in `SKILL_CATALOGUE_V1.md`. Curriculum, diagnostic and analytics documents must reuse these skill IDs rather than invent parallel taxonomies.


## Canonical curriculum architecture

The curriculum structure, learner journeys, stages, paths, modules, exercise taxonomy, difficulty model, content governance and v1 scope are defined in `CURRICULUM_ARCHITECTURE.md` (TS-CURRICULUM-001). The content metadata contract is in `CURRICULUM_CONTENT_SCHEMA.md`; deterministic placement and progression behaviour is in `CURRICULUM_PROGRESSION_RULES.md`. These documents must reuse the canonical skill IDs in `SKILL_CATALOGUE_V1.md`.
