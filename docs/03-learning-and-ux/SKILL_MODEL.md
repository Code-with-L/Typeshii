# TS-LEARN-001 — Canonical Typing Skill Model

**Document ID:** TS-LEARN-001  
**Version:** 0.1.0  
**Status:** Proposed product and domain specification  
**Date:** 2026-12-05  
**Depends on:** TS-ENGINE-001, TS-ENGINE-002, product requirements R1–R10

## 1. Purpose

Define the skills TypeShii develops and measures, how evidence is collected, how proficiency is estimated, and how the platform distinguishes a genuine skill from a temporary test result.

The model must:
- represent typing as a multidimensional capability;
- avoid reducing mastery to WPM;
- distinguish observable performance from inferred technique;
- support beginners and experienced typists;
- drive diagnostics, curriculum, adaptive practice and analytics;
- account for task difficulty, sample size and measurement confidence;
- avoid presenting weak evidence as certainty.

## 2. Core model

TypeShii models typing capability through six primary dimensions:

1. **Input accuracy** — producing the intended text correctly.
2. **Input fluency** — producing text efficiently, including speed and automaticity proxies.
3. **Timing control** — stable, controlled timing and rhythm.
4. **Keyboard coverage** — demonstrated proficiency across characters, key groups and transitions.
5. **Task range** — ability across text types, symbols, numbers, punctuation and professional domains.
6. **Sustained performance** — maintaining acceptable performance over longer tasks and repeated sessions.

Two cross-cutting outcomes are tracked separately:
- **Transfer:** applying skills to unfamiliar and natural text.
- **Retention:** maintaining capability after a delay.

Technique is represented as instructional knowledge and learner-declared practice method, not as an automatically observed fact. A browser cannot know which finger physically pressed a key.

## 3. Skill hierarchy

### 3.1 Hierarchy levels

- **Capability domain:** broad dimension, e.g. accuracy.
- **Skill family:** coherent cluster, e.g. punctuation accuracy.
- **Skill:** measurable capability, e.g. accurate comma entry in prose.
- **Skill component:** optional diagnostic detail, e.g. comma followed by a space.
- **Evidence observation:** a measured performance under known task conditions.

The hierarchy must remain shallow enough to explain to learners. Avoid building a huge taxonomy where every character or digraph becomes a separate permanent skill record.

### 3.2 Initial skill families

| Domain | Skill families | Example evidence |
|---|---|---|
| Accuracy | character accuracy, word accuracy, punctuation accuracy, whitespace accuracy, correction control | first-attempt and final accuracy, error classes |
| Fluency | overall speed, familiar sequence fluency, word fluency, transition fluency | net WPM, CPM, interval distribution |
| Timing control | rhythm, pause control, burst stability | interval variability, pause patterns |
| Keyboard coverage | letter groups, upper row, home row, lower row, number row, modifiers, symbols | performance on exercises targeting those characters |
| Task range | prose, academic text, business text, code, commands, numeric entry | task-specific performance |
| Sustained performance | longer-task stability, fatigue-sensitive performance, repeated-session consistency | segmented performance trend, repeated assessments |
| Transfer | unfamiliar passage performance, natural text performance | performance on unseen text |
| Retention | delayed recall and performance stability | reassessment after a defined interval |

## 4. What TypeShii can and cannot observe

### 4.1 Directly observable
- committed text;
- final text correctness;
- first-attempt correctness where alignment is reliable;
- insertions, deletions and replacements;
- time intervals between committed input transactions;
- task and passage conditions;
- key meaning/physical code metadata where browser support provides it;
- session duration and completion.

### 4.2 Inferred cautiously
- likely weak characters;
- difficult character transitions;
- inconsistent rhythm;
- likely skill confidence;
- retention trend;
- performance under higher text complexity.

### 4.3 Not directly observable
- which finger was used;
- hand posture;
- wrist position;
- gaze direction;
- physical fatigue;
- ergonomic safety;
- whether the learner looked at the keyboard.

TypeShii MUST NOT present these unobservable attributes as measured facts. It may teach recommended finger placement and ask learners to self-report technique, clearly labelled as instructional guidance or self-report.

## 5. Skill identity and data model

Every skill definition has:
- stable skill ID;
- name and learner-facing description;
- parent family/domain;
- skill type;
- applicable languages/layouts;
- target character/sequence/task metadata where relevant;
- prerequisite relationships, if any;
- evidence requirements;
- proficiency calculation version;
- recommended exercise types;
- content tags;
- lifecycle status (draft, active, deprecated).

Every learner skill profile has:
- learner ID;
- skill ID;
- current estimated proficiency;
- confidence level;
- evidence count and effective sample size;
- most recent observation;
- last demonstrated date;
- trend;
- next review recommendation;
- model version.

Do not store one mutable score without preserving supporting observations and model version.

## 6. Skill proficiency states

Use five learner-facing states:

1. **Not assessed** — insufficient evidence.
2. **Introduced** — learner has encountered the skill.
3. **Developing** — evidence shows progress but performance is not yet stable.
4. **Reliable** — performance meets the defined criterion across multiple suitable observations.
5. **Mastered** — performance is strong, stable and demonstrated across appropriate contexts and time.

These are skill states, not course grades or permanent labels. A learner can be reliable in letters but developing in punctuation, or mastered in prose while developing in code.

### 6.1 Mastery is evidence-based

A single high score MUST NOT mark a skill mastered.

Mastery should require:
- minimum sample volume;
- threshold performance appropriate to the skill;
- evidence from more than one session;
- evidence from more than one exercise or passage where feasible;
- no severe unresolved weakness in a critical component;
- delayed reassessment for skills where retention matters.

Exact thresholds are skill-specific and remain to be calibrated. Do not use one universal 95% threshold for every skill and difficulty.

## 7. Evidence model

An observation is a measurement made under a defined task context.

Minimum evidence metadata:
- skill ID(s) targeted;
- task ID and immutable version;
- passage/exercise difficulty;
- target length;
- language and layout;
- session duration;
- measurement-policy version;
- accuracy and speed metrics relevant to that skill;
- error and correction evidence;
- timestamp;
- confidence/quality flags;
- whether the passage was previously seen;
- whether the task was diagnostic, instructional, practice or assessment.

### 7.1 Evidence quality

Evidence quality depends on:
- sufficient number of opportunities;
- task relevance;
- task difficulty;
- reliable measurement;
- independence from repeated memorisation;
- consistent conditions;
- recency.

A 10-character drill should not carry the same weight as a sustained assessment with hundreds of relevant opportunities.

### 7.2 Evidence weighting

The first release SHOULD use transparent rules, not machine learning.

A proposed evidence-weighting model:
- relevance to the skill: high / medium / low;
- sample sufficiency: insufficient / adequate / strong;
- task reliability: valid / degraded / invalid;
- recency: current / ageing / stale;
- novelty: unseen / familiar / repeated.

The learner-facing UI should explain what evidence is missing rather than expose a mysterious statistical score.

## 8. Proficiency estimation

### 8.1 Initial approach

Use a rules-based proficiency model for v1:
- skill-specific thresholds;
- minimum evidence counts;
- repeated observations;
- recency decay or review status;
- confidence classification;
- explicit degraded-result exclusion.

Do not introduce machine learning before TypeShii has sufficient representative, consented data and evidence that an ML model improves recommendations.

### 8.2 Confidence levels

- **Low confidence:** sparse, old, inconsistent or degraded evidence.
- **Moderate confidence:** adequate evidence but limited variety or repetition.
- **High confidence:** sufficient, recent, varied and reliable evidence.

Confidence is not proficiency. A learner may have high estimated proficiency with low confidence if evidence is sparse; the interface must communicate that distinction.

### 8.3 Trends

Trend states:
- improving;
- stable;
- declining;
- insufficient evidence.

A trend requires multiple comparable observations. Avoid interpreting random short-term variation as meaningful improvement or decline.

## 9. Skill-specific measures

### 9.1 Character skill
- correct first attempts;
- final correctness;
- opportunities;
- substitution and omission rates;
- speed where enough samples exist.

### 9.2 Transition skill
- target bigram/trigram opportunities;
- correct sequence completion;
- timing distribution;
- repeated sequence exposure.

A transition must be counted only when the task actually presents that sequence. Avoid inferring a weakness from one occurrence.

### 9.3 Punctuation and symbols
- correct target occurrence;
- first-attempt accuracy;
- correction frequency;
- task context;
- layout/shift/modifier context where reliable.

### 9.4 Numbers and numeric entry
- digit accuracy;
- decimal and separator accuracy;
- number sequence accuracy;
- numpad versus top-row input when known;
- task-specific format correctness.

### 9.5 Rhythm
- inter-input interval distribution;
- variability and coefficient of variation;
- pause pattern;
- minimum event sample;
- task length.

Do not describe rhythm as a measure of intelligence, attention disorder or health.

### 9.6 Endurance
- performance across time segments;
- speed and accuracy drift;
- pause frequency;
- recovery after pauses;
- task completion.

Do not infer physical fatigue or medical state.

### 9.7 Transfer
- unseen passage performance;
- task type and difficulty;
- familiarity and content complexity;
- comparison to targeted practice.

### 9.8 Retention
- reassessment after a defined interval;
- same or calibrated task difficulty;
- no reuse of memorised passage as the sole evidence;
- retention trend distinct from immediate learning gain.

## 10. Diagnostic model

Diagnostics estimate a learner's current profile; they do not assign a permanent label.

A diagnostic should sample:
- general prose;
- common letter coverage;
- punctuation and capitalisation;
- numbers and symbols where relevant;
- short and sustained performance;
- optional professional domain samples.

Experienced learners must be able to bypass foundational lessons when evidence supports it. Beginners must not be overwhelmed with a long exhaustive diagnostic before learning.

The diagnostic returns:
- demonstrated strengths;
- likely development priorities;
- confidence and evidence sufficiency;
- suggested starting point;
- optional additional assessment recommendations.

## 11. Adaptive recommendation contract

The skill model supplies the recommender with:
- current proficiency state;
- confidence;
- priority skill gaps;
- prerequisite dependencies;
- recent practice and fatigue-sensitive limits;
- learner goal and chosen domain;
- variety and repetition history;
- accessibility and preference constraints.

The recommender returns:
- one primary next action;
- optional alternatives;
- explanation of why it is recommended;
- estimated duration;
- skills targeted;
- expected evidence outcome.

Recommendations must not repeatedly prescribe the same weak-key drill if it creates monotony or prevents transfer. Practice should alternate focused drills with meaningful text application.

## 12. Skill decay and review

Do not assume a skill disappears after a fixed number of days.

Use review states:
- current;
- due for review;
- evidence ageing;
- reassessment suggested.

The review schedule should be based on skill importance, last demonstrated date, confidence and prior retention evidence. Initial schedules can be rules-based and later calibrated.

## 13. Learner-facing presentation

The UI should show:
- what the skill means;
- current state;
- confidence;
- evidence supporting the state;
- what improved;
- what needs more practice;
- a concrete next action.

Avoid:
- opaque overall typing IQ;
- universal letter grades;
- false precision such as 87.43% mastery;
- permanent beginner/intermediate/expert labels;
- public comparison as the default;
- finger-technique claims from key events.

## 14. Governance and versioning

- Skill definitions are versioned content/domain data.
- Proficiency model changes require a version increment.
- Historical observations remain immutable.
- Recalculated profiles retain the model version and can be compared to prior model outputs.
- Deprecated skills remain resolvable for historical records.
- Changes to thresholds require validation against representative synthetic and consented data.

## 15. Acceptance criteria

The skill model is ready for implementation only when:
1. every v1 skill has a stable ID and definition;
2. every skill has an observable evidence contract;
3. no skill claims an unobservable physical behaviour;
4. proficiency states have measurable evidence requirements;
5. confidence is separate from proficiency;
6. diagnostics can produce a profile without permanent labels;
7. adaptive recommendations can consume the profile without ML;
8. history and model versions are preserved;
9. curriculum and assessment content map to the same skill IDs;
10. learner-facing explanations are defined.

## 16. Open decisions

1. Calibrate exact mastery thresholds using pilot evidence; do not invent universal thresholds now.
2. Determine minimum effective sample sizes for individual characters, transitions and longer tasks.
3. Decide which language-specific skill families are in v1 after target language scope is finalised.
4. Validate retention review intervals through pilot data.
5. Decide whether the first release includes a public-facing skill heatmap or only private analytics.
6. Determine how much task-difficulty adjustment is reliable enough for cross-task comparisons.
7. Confirm learner self-report fields for technique without turning them into measured scores.

## 17. Implementation handoff

Implement the skill registry and observation schema only after:
- the canonical typing engine and task metadata are stable;
- the first-release skill catalogue is approved;
- evidence contracts and test fixtures exist;
- proficiency rules are written as deterministic functions;
- all learner-facing states have accessible explanations.

Do not build adaptive AI or machine-learning recommendations before this model is operational and producing trustworthy observations.
