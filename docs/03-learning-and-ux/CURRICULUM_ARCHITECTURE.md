# TS-CURRICULUM-001 — Canonical Learning Curriculum Architecture

**Status:** Draft specification  
**Version:** 1.0-draft  
**Date:** 2026-12-05  
**Depends on:** `LEARNING_MODEL.md`, `SKILL_MODEL.md`, `SKILL_CATALOGUE_V1.md`, `TYPING_ENGINE.md`, `TYPING_ENGINE_BROWSER_VALIDATION.md`  
**Scope:** Product-level curriculum structure and progression policy. This is not a final lesson-content library or validated pedagogical intervention.

## 1. Purpose

Define a coherent, extensible learning system that takes a learner from first contact with touch typing to reliable, adaptable professional keyboard use. The curriculum must serve beginners without trapping experienced typists in elementary material, and must connect instruction, targeted practice, realistic application, assessment, retention and transfer.

The curriculum is a structured route through learning opportunities, not a compulsory linear course. Learners should understand why an activity is recommended and retain meaningful control over what they practise.

## 2. Governing principles

1. **Evidence before placement:** use a short, low-friction diagnostic and progressively gather evidence rather than demanding a long entrance exam.
2. **Teach, practise, apply, verify:** instruction, practice, assessment and real-world application are distinct activity types.
3. **Skills are canonical:** every objective and activity maps to IDs in `SKILL_CATALOGUE_V1.md`; curriculum content must not create a parallel skill taxonomy.
4. **Accuracy before reckless speed:** early instruction prioritises controlled, accurate movement; speed development follows stable execution without imposing a universal accuracy gate.
5. **Progress by evidence:** no stage is unlocked solely by WPM, time spent, lesson count or a single percentage.
6. **Varied practice:** combine focused drills with words, phrases, prose and domain tasks; do not keep learners in repetitive weak-key loops.
7. **Transfer is explicit:** practice success on familiar drills is not proof of performance on unfamiliar or natural text.
8. **Retention is explicit:** immediate performance and delayed evidence are distinct.
9. **Difficulty is multidimensional:** typing challenge must not be confused with reading comprehension or specialist knowledge.
10. **Accessibility is not misconduct:** alternative input methods and assistive technology must remain usable; report what kind of input was measured rather than invalidating the learner.
11. **No false observation:** lessons may teach finger placement and ergonomics, but browser typing events cannot verify finger, posture, gaze or physical fatigue.
12. **Learner agency:** allow skip, review, alternative practice and goal-based routes, with clear consequences where evidence is insufficient.

## 3. Curriculum architecture

The model contains six related entities:

| Entity | Meaning | Example |
|---|---|---|
| Learning path | A goal-oriented collection of modules | Complete Foundations |
| Stage | Broad capability horizon | Development |
| Module | A coherent skill cluster | Home-row control |
| Lesson | An instructional experience | Learn the F and J anchors |
| Exercise | A reusable practice task | Home-row sequence drill |
| Assessment | A controlled evidence-gathering task | Unfamiliar home-row passage |

A practice session is a learner-initiated or recommended sequence of exercises. It is not itself a lesson. A diagnostic is an assessment programme used for placement and profile updates.

### 3.1 Five product environments

The curriculum operates across the five product environments already defined:

- **Discover:** diagnostic, focused checks, placement and reassessment.
- **Learn:** structured lessons and guided practice.
- **Improve:** targeted, varied practice driven by evidence.
- **Apply:** natural, academic, business, code, command-line and numeric tasks.
- **Verify:** unfamiliar tasks, delayed review, transfer and endurance checks.

These are experience contexts, not a requirement for five top-level navigation tabs. One activity may contribute to more than one environment, but its primary purpose must be explicit.

## 4. Learner journeys and placement

### 4.1 Beginner route

A learner with little or no touch-typing experience is offered a guided Foundations path:
1. Understand the keyboard, home position and visual key landmarks.
2. Learn a small set of keys at a time.
3. Practise reaching and returning without rushing.
4. Combine keys into common sequences and words.
5. Introduce spaces, word boundaries and basic punctuation.
6. Build reliable short-form prose.
7. Expand to capitals, punctuation, numbers and symbols.
8. Move into varied text and longer sessions.
9. Verify performance on unfamiliar material.
10. Select a goal-oriented specialist path.

Instruction about finger mapping is presented as guidance. The product must not claim to have detected the learner's actual finger use.

### 4.2 Experienced-typist route

A learner who already types can:
- take a compact diagnostic;
- optionally choose a goal (general speed, accuracy, code, academic writing, numeric entry, endurance);
- skip lessons for which sufficiently strong, recent evidence exists;
- enter targeted practice or Apply directly;
- receive optional checks where evidence is weak or old.

Skipping is not a permanent exemption. A learner can return to a skipped module, and the system may suggest a short verification task when the evidence is stale or context-limited.

### 4.3 Diagnostic placement

The initial diagnostic should be short enough to avoid discouraging beginners. It should progressively sample:
- common prose and basic character coverage;
- word boundaries and spaces;
- capitalisation and punctuation;
- number/symbol entry where relevant to the learner's goal;
- a short sustained sample;
- optional domain samples.

Do not require every learner to complete every domain sample. A diagnostic result contains:
- measured dimensions and task context;
- demonstrated strengths;
- candidate development priorities;
- confidence and evidence sufficiency;
- recommended starting module or practice action;
- optional next checks.

Placement is provisional and revisable. It must not assign a permanent beginner/intermediate/expert identity.

## 5. Stage architecture

Stages describe increasing breadth and reliability, not fixed WPM bands.

### Stage A — Foundations
**Purpose:** establish a workable, accurate basis for deliberate keyboard use.

Typical content:
- keyboard orientation and home-position instruction;
- home-row keys and anchors;
- controlled reaches to upper and lower rows;
- common letters and simple sequences;
- spaces and word boundaries;
- short words and simple sentences;
- error awareness and correction.

Exit evidence:
- sufficient observations across foundational character/word tasks;
- evidence that basic input accuracy is developing or reliable;
- ability to complete short, varied tasks without relying solely on one memorised drill;
- no requirement for a universal speed threshold.

### Stage B — Development
**Purpose:** broaden coverage and improve fluency across common writing patterns.

Typical content:
- full alphabet coverage;
- common bigrams/trigrams and transitions;
- capitalisation and punctuation;
- common word patterns;
- longer sentences and paragraphs;
- deliberate rhythm and pause control;
- number-row introduction.

Exit evidence:
- broad character coverage;
- repeated evidence across sequence, word and prose tasks;
- accuracy and timing profile sufficient for the learner's selected next goal;
- evidence from more than one session or task context where feasible.

### Stage C — Proficiency
**Purpose:** produce reliable typing across varied everyday material.

Typical content:
- punctuation-rich prose;
- numbers and symbols;
- mixed-case and formatted text;
- academic and business writing;
- code and command-line text where selected;
- longer sessions;
- adaptation to unfamiliar passages.

Exit evidence:
- reliable performance in relevant task families;
- sufficient task-range evidence for the learner's goals;
- demonstrated control across both familiar and unfamiliar material;
- sustained performance assessed separately from short-burst speed.

### Stage D — Mastery
**Purpose:** maintain adaptable, durable, high-quality performance across relevant contexts.

Typical content:
- specialist domain practice;
- sustained professional tasks;
- challenging symbol and punctuation patterns;
- unfamiliar material and transfer checks;
- delayed retention checks;
- learner-defined development goals.

Mastery is skill- and domain-specific, not a global badge. It requires multiple suitable observations, adequate sample size, more than one context where feasible, strong confidence, and delayed evidence when retention is relevant. A learner can be highly proficient in prose while still developing in code or numeric entry.

## 6. Learning paths

Paths are selectable goal-oriented sequences. The initial release should support the following conceptual paths; the first release need not ship every specialist lesson in full.

| Path ID | Path | Intended learner | Core coverage |
|---|---|---|---|
| PATH-FOUNDATIONS | Foundations | New typists | Position guidance, key coverage, sequences, words, basic prose |
| PATH-GENERAL | General typing | Most learners | Accuracy, fluency, rhythm, punctuation, varied prose |
| PATH-ACCURACY | Accuracy and control | Learners with recurring errors | Error patterns, transitions, controlled prose, correction |
| PATH-FLUENCY | Fluency and rhythm | Learners with stable basics | Common sequences, phrase flow, timing control, speed development |
| PATH-PROFESSIONAL | Professional writing | Keyboard-heavy workers | Business prose, email-like text, reports, long-form tasks |
| PATH-ACADEMIC | Academic and research | Students/researchers | Formal prose, citations/punctuation patterns, technical vocabulary |
| PATH-CODE | Programming | Developers | Identifiers, operators, brackets, indentation-sensitive snippets, code-like text |
| PATH-CLI | Command line | Technical users | Paths, flags, shell punctuation, commands and structured tokens |
| PATH-NUMERIC | Numbers and symbols | Data-entry and finance-oriented users | Digits, decimals, separators, currency-like and structured numeric strings |
| PATH-ENDURANCE | Sustained performance | Experienced typists | Long-form tasks, pacing, drift and recovery |
| PATH-TRANSFER | Transfer and verification | All learners | Unfamiliar material, varied domains, retention checks |

Paths may share modules and exercises. A learner should not have to complete duplicate instruction merely because two paths share a skill.

## 7. Module map and prerequisite graph

Prerequisites express instructional dependencies, not arbitrary locks. A prerequisite can be satisfied by a lesson completion, direct assessment evidence or an approved bypass.

| Module ID | Module | Primary skill targets | Prerequisite |
|---|---|---|---|
| MOD-ORIENTATION | Keyboard orientation | `TS-SK-KBD-001` (instructional context only) | None |
| MOD-HOME-ROW | Home-row control | `TS-SK-KBD-001`, `TS-SK-ACC-001` | Orientation |
| MOD-UPPER-ROW | Upper-row reaches | `TS-SK-KBD-002`, `TS-SK-ACC-001` | Home-row introduction |
| MOD-LOWER-ROW | Lower-row reaches | `TS-SK-KBD-003`, `TS-SK-ACC-001` | Home-row introduction |
| MOD-SEQUENCES | Common sequences | `TS-SK-FLU-003`, `TS-SK-RHY-001` | Initial key coverage |
| MOD-WORDS | Words and boundaries | `TS-SK-ACC-002`, `TS-SK-FLU-002` | Sequences |
| MOD-PROSE | Sentences and prose | `TS-SK-FLU-001`, accuracy skills | Words |
| MOD-CAPITALS | Capitalisation | `TS-SK-ACC-003` | Basic prose |
| MOD-PUNCTUATION | Punctuation | `TS-SK-ACC-004` | Basic prose |
| MOD-NUMBERS | Number row | `TS-SK-KBD-004` | Basic character coverage |
| MOD-SYMBOLS | Modifiers and symbols | `TS-SK-KBD-005` | Number-row introduction; relevant layout |
| MOD-RHYTHM | Timing and pauses | `TS-SK-RHY-001`, `TS-SK-RHY-002` | Words and short prose |
| MOD-ACADEMIC | Academic text | `TS-SK-DOM-001` | Prose and punctuation |
| MOD-BUSINESS | Business text | `TS-SK-DOM-002` | Prose and punctuation |
| MOD-CODE | Code typing | `TS-SK-DOM-003` | Symbols and punctuation |
| MOD-CLI | Command-line text | `TS-SK-DOM-004` | Symbols and punctuation |
| MOD-NUMERIC | Numeric entry | `TS-SK-DOM-005` | Numbers and relevant separators |
| MOD-ENDURANCE | Sustained typing | `TS-SK-END-001` | Prose or chosen domain basics |
| MOD-TRANSFER | Unfamiliar text | `TS-SK-TRN-001` | At least one relevant applied task |
| MOD-RETENTION | Delayed review | `TS-SK-RET-001` | Prior demonstrated skill evidence |

**Catalogue alignment note:** the module table uses the draft canonical skill IDs from `SKILL_CATALOGUE_V1.md`. If an ID is renamed or split, update the catalogue, curriculum mapping and traceability together. No new skill ID may be silently invented here.

### 7.1 Dependency behaviour

- Orientation is recommended, not a hard gate for experienced learners.
- Home-row instruction precedes reach instruction in the beginner route.
- Upper- and lower-row modules can be taken in either order after initial home-row introduction.
- Sequence and word work can overlap once a useful character set is introduced.
- Domain modules require only relevant foundational capabilities, not completion of every general module.
- Endurance is offered when the learner can already complete the chosen task type; do not force a long test on a beginner.
- Transfer and retention checks can be scheduled after relevant learning, and should use fresh or calibrated content.
- Prerequisite bypass requires adequate evidence, not merely a learner clicking “skip”.

## 8. Lesson design contract

Every instructional lesson follows a consistent but adaptable structure:

1. **Objective:** one or a small number of observable outcomes.
2. **Relevance:** explain where the skill appears in real typing.
3. **Instruction:** concise explanation, including key or pattern guidance.
4. **Demonstration:** show the intended movement/pattern in a visual or textual demonstration; do not imply the browser sees the learner's fingers.
5. **Guided practice:** short, low-pressure exercises with optional hints.
6. **Independent practice:** learner performs without step-by-step prompting.
7. **Feedback:** explain observed output, errors and progress in context.
8. **Check:** short assessment or evidence sample, not necessarily a pass/fail gate.
9. **Reflection and next step:** summarise the skill and offer a suitable continuation.

Lessons may omit or combine sections when pedagogically appropriate, but must retain a clear objective and evidence of learning. Do not force every lesson into a long wizard.

### 8.1 Lesson types

- Concept/instruction lesson
- Key or pattern introduction
- Guided technique lesson
- Strategy lesson (accuracy, rhythm, correction)
- Applied-domain lesson
- Review lesson
- Assessment briefing

## 9. Exercise taxonomy

Exercises are reusable, parameterised practice units.

| Type | Purpose | Example |
|---|---|---|
| Character/key | Introduce or isolate a small character set | Home-row keys |
| Reach/zone | Practise key coverage | Upper-row reach |
| Transition | Improve character sequences | Common bigrams |
| Word | Apply patterns in words | Frequent words |
| Phrase/sentence | Develop contextual flow | Short sentences |
| Prose | Apply in natural text | Paragraph |
| Punctuation | Practise punctuation patterns | Quotation marks and commas |
| Number | Practise digits and separators | Dates and decimals |
| Symbol | Practise modifiers and symbols | Brackets and operators |
| Code | Apply technical patterns | Short code excerpt |
| Command-line | Practise commands and paths | Shell command sequence |
| Numeric-entry | Practise structured numeric content | Tabular values |
| Endurance | Assess sustained performance | Long passage |
| Transfer | Test unfamiliar material | Unseen prose or domain sample |
| Retention | Reassess after delay | Fresh calibrated exercise |

An exercise must declare whether it is instruction, practice, assessment or a hybrid. A task used for mastery evidence must have controlled scoring and appropriate quality flags.

## 10. Difficulty model

Difficulty is a vector, not one opaque number. Content and exercise metadata should separately describe:

- **Character-set breadth:** how many and which keys/characters are required.
- **Sequence rarity:** frequency or familiarity of character transitions, where language data supports this.
- **Text complexity:** sentence structure and linguistic complexity.
- **Punctuation density:** frequency and variety of punctuation.
- **Formatting complexity:** line breaks, indentation, tabs, structured layout.
- **Length:** target grapheme count and expected duration.
- **Domain familiarity:** general, academic, business, code, command-line, numeric.
- **Layout demand:** keyboard layout and required modifiers.
- **Language/script:** language and writing system.
- **Task constraints:** exactness, correction policy, paste policy, allowed editing.

Do not collapse all dimensions into a single difficulty value until a validated calibration model exists. Do not make reading comprehension a hidden prerequisite for typing progress. Where possible, compare typing performance using text with controlled linguistic complexity or learner-selected familiarity.

## 11. Progression and mastery policy

### 11.1 Completion is not mastery

Track separately:
- lesson viewed/completed;
- exercise attempted/completed;
- objective evidence gathered;
- skill proficiency state;
- confidence;
- stage/path progression.

A learner may complete a lesson while a skill remains Developing. A learner may also demonstrate a skill without completing the corresponding lesson.

### 11.2 Evidence-based advancement

For a module or stage transition, consider:
- relevant skill proficiency;
- confidence and sample sufficiency;
- recency;
- performance across more than one task type;
- whether evidence is familiar or unfamiliar;
- quality flags and input modality;
- learner's selected goal.

Exact numeric thresholds and minimum samples remain open until pilot validation. No universal WPM or accuracy threshold is specified here.

### 11.3 Mastery

Mastery follows `SKILL_MODEL.md`:
- skill-specific criteria;
- adequate sample size;
- multiple sessions;
- varied contexts where feasible;
- no severe unresolved critical component weakness;
- delayed reassessment when retention is relevant;
- confidence reported separately from proficiency.

Mastery may be granted per skill or domain. Avoid a single platform-wide “mastery score”.

### 11.4 Review and regression

- Skill evidence can age; it does not automatically decay on a fixed schedule.
- Review recommendations use skill importance, evidence recency, confidence and observed retention.
- A weaker new observation should not immediately erase prior proficiency.
- Maintain evidence history and use trend-aware updates.
- A skill may be marked “review suggested” without demoting proficiency.
- Reassessment should use a fresh or appropriately calibrated task.

## 12. Adaptive practice policy

The v1 recommender is rules-based and explainable.

Inputs:
- learner goal and selected path;
- skill proficiency and confidence;
- evidence recency and sample sufficiency;
- recent task types and repetition;
- difficulty dimensions;
- accessibility and input preferences;
- recent session duration and learner-selected time budget.

Selection policy:
1. Identify the highest-value eligible skill or goal.
2. Confirm prerequisites or evidence-based bypass.
3. Choose an exercise matching the desired skill and difficulty.
4. Check repetition history and recent variety.
5. Alternate focused practice with contextual application.
6. Respect learner time budget and allow deferral.
7. Explain why the activity is recommended and what evidence it may produce.

Do not optimise only for WPM. Do not prescribe the same weak-key drill indefinitely. A typical recommendation sequence may be: focused transition drill → word/phrase application → short prose → later unfamiliar check. This is a pattern, not a mandatory sequence.

## 13. Content governance and quality

All content must have:
- unique stable ID;
- version and publication status;
- language/script and supported keyboard layout;
- skill targets and objective;
- task type and difficulty vector;
- expected duration/length;
- source/provenance and licence;
- author/reviewer and review date;
- accessibility notes;
- scoring and measurement-policy compatibility;
- freshness/retirement status.

Passages must not be copied from copyrighted works without permission or a valid licence. Prefer original commissioned content, public-domain sources verified for the relevant jurisdiction, permissively licensed content with attribution where required, or user-provided text under an explicit privacy policy. Keep provenance at passage level.

Avoid passages that introduce unnecessary sensitive, discriminatory, inflammatory or distressing content. Professional text should be authentic enough to transfer, but should not require specialist knowledge to understand the typing task.

## 14. Analytics and curriculum quality

Measure curriculum quality, not only learner performance:
- diagnostic completion and abandonment;
- lesson start/completion and return rates;
- exercise completion and repeat patterns;
- objective evidence gained;
- skill progression with confidence;
- transfer performance;
- delayed retention evidence;
- content difficulty calibration;
- learner-reported clarity and usefulness;
- accessibility issues;
- recommendation acceptance, deferral and override.

Do not treat engagement time, streaks or lesson count as learning outcomes. Do not use analytics to create manipulative pressure.

## 15. Accessibility and inclusion

- Full keyboard operation for product UI.
- Screen-reader-compatible instructions and feedback.
- No colour-only distinction of correct/incorrect states.
- Adjustable text size and readable passage layout.
- Reduced motion support.
- Learner-controlled sound and visual feedback.
- Clear handling of screen readers, speech input, switch input, on-screen keyboards and IMEs.
- Distinguish physical keyboard performance from general text-entry performance where the input method is known; do not shame or exclude alternative input.
- Do not require a visual keyboard animation to understand a lesson.
- Provide non-colour cues and textual equivalents for finger/key guidance.

## 16. V1 scope recommendation

**V1 should ship:**
- short diagnostic and placement;
- Foundations path;
- General typing path;
- Accuracy and fluency practice;
- punctuation/capitalisation basics;
- number and symbol introduction;
- Apply library with general prose and a small curated set of professional samples;
- unfamiliar transfer checks;
- basic delayed review scheduling;
- transparent progress explanations.

**V1 should be limited or staged:**
- Code and command-line paths: initial curated exercise sets, expand after validation.
- Academic/business paths: small, well-reviewed content sets.
- Endurance: optional for learners with adequate foundations.
- Additional keyboard layouts and languages: only after segmentation, comparison, content and layout validation.
- Advanced adaptation: rules-based only.

**Defer:**
- AI-generated live curriculum as an authority;
- opaque personalised difficulty models;
- public leaderboards as a learning requirement;
- certificates claiming formal proficiency;
- large-scale user-generated passage marketplace;
- mandatory social or competitive mechanics.

## 17. Open decisions and validation plan

1. Confirm v1 languages and writing systems.
2. Select supported keyboard layouts for initial release.
3. Calibrate exact progression thresholds and minimum evidence samples in a pilot.
4. Validate lesson lengths and diagnostic abandonment.
5. Confirm content licensing and editorial review process.
6. Validate difficulty metadata against observed task performance.
7. Decide how learner-selected goals influence default path ordering.
8. Determine which professional domain samples are essential for v1.
9. Validate retention intervals and transfer task equivalence.
10. Decide whether technique self-report is collected and how it is explained.

## 18. Acceptance criteria

The curriculum architecture is ready for implementation planning when:
- all lesson/exercise/assessment concepts are distinct;
- every module maps to canonical skill IDs;
- prerequisite and bypass rules are documented;
- beginner and experienced-typist journeys are defined;
- stages do not depend on fixed WPM bands;
- progression separates completion, proficiency and confidence;
- difficulty dimensions are explicit;
- adaptive recommendations are explainable and varied;
- content metadata and provenance are mandatory;
- accessibility and alternative input are addressed;
- v1 scope and open validation decisions are visible.

## 19. Implementation handoff

Before implementation:
1. approve the v1 skill catalogue and language/layout scope;
2. create a small representative content set for Foundations, General, Accuracy, Fluency and Apply;
3. validate lesson and exercise schemas with actual content;
4. prototype diagnostic placement and evidence-based bypass;
5. calibrate task difficulty and scoring using the canonical typing engine;
6. run moderated usability tests with beginners and experienced typists;
7. only then baseline progression rules and implement the curriculum engine.

Do not begin by creating hundreds of lessons or a complex recommendation service. Prove the curriculum model with a small, diverse, measurable content set first.


## Content production specification

The production pipeline, editorial standards, content rights, quality assurance and content administration model are defined in `CONTENT_ARCHITECTURE.md` (TS-CONTENT-001). The proposed launch inventory is in `INITIAL_CONTENT_INVENTORY.md`; Foundations instructional blueprints are in `FOUNDATIONS_LESSON_BLUEPRINTS.md`.
