# TypeShii Initial Content Inventory — V1 Launch Set

**Status:** Draft production inventory  
**Version:** 1.0-draft  
**Date:** 2026-12-05  
**Parent:** `CONTENT_ARCHITECTURE.md`

## 1. Purpose and sizing philosophy

This inventory defines a realistic first content release, not a promise that all listed content is already authored. The objective is to prove the complete learning loop with a small, varied, high-quality library before scaling.

Counts below are proposed minimum planning targets. They should be adjusted after usability and content pilots. A single exercise template can generate multiple controlled variants, but variants must be difficulty-bounded and reproducible.

## 2. V1 content package targets

| Content family | Proposed minimum | Release priority | Notes |
|---|---:|---|---|
| Diagnostic tasks | 8–12 | P0 | Short modular samples; not every learner takes all |
| Foundations lessons | 12 | P0 | Concise, objective-led |
| Foundations exercise templates | 24 | P0 | Controlled keys through short prose |
| General practice templates | 20 | P0 | Words, phrases, prose, transitions |
| Accuracy interventions | 8 | P0 | Different error patterns and contexts |
| Fluency/rhythm interventions | 8 | P0 | No speed-only pressure |
| Capitalisation/punctuation lessons | 4 | P0 | Two lesson clusters plus practice |
| Number/symbol lessons | 4 | P1 | Introduce after basic coverage |
| Applied passages | 30 | P1 | General, academic, business, code, CLI, numeric |
| Transfer assessment passages | 12 | P0 | Fresh/unfamiliar controlled pool |
| Retention assessment passages | 8 | P1 | Calibrated alternatives |
| Endurance passages | 6 | P1 | Optional and staged |
| Feedback explanation patterns | 25 | P0 | Reusable, evidence-based copy |
| Hint patterns | 20 | P0 | Learner-controlled |

These are inventory targets, not a reason to ship thin or repetitive content. If quality is not achieved, reduce breadth and disclose what is available.

## 3. Diagnostic inventory

Diagnostic tasks should be modular and progressively offered. Proposed task IDs:

| ID | Task | Purpose | Primary skill references |
|---|---|---|---|
| DIA-GEN-01 | Short familiar prose | Initial general baseline | `TS-SK-FLU-001`, `TS-SK-ACC-001` |
| DIA-WORD-01 | Common word sample | Word and boundary evidence | `TS-SK-FLU-002`, `TS-SK-ACC-002` |
| DIA-PUN-01 | Capitalisation and punctuation | Case/punctuation check | `TS-SK-ACC-003`, `TS-SK-ACC-004` |
| DIA-TRANS-01 | Character transition sample | Transition fluency | `TS-SK-FLU-003` |
| DIA-RHY-01 | Short timing sample | Timing evidence if sample adequate | `TS-SK-RHY-001`, `TS-SK-RHY-002` |
| DIA-NUM-01 | Number sample | Optional number-row evidence | `TS-SK-KBD-004`, `TS-SK-DOM-005` |
| DIA-SYM-01 | Symbol sample | Optional modifier/symbol evidence | `TS-SK-KBD-005` |
| DIA-END-01 | Short sustained sample | Optional sustained performance baseline | `TS-SK-END-001` |
| DIA-ACA-01 | Academic sample | Goal-selected domain placement | `TS-SK-DOM-001` |
| DIA-BIZ-01 | Business sample | Goal-selected domain placement | `TS-SK-DOM-002` |
| DIA-CODE-01 | Code sample | Goal-selected domain placement | `TS-SK-DOM-003` |
| DIA-CLI-01 | Command-line sample | Goal-selected domain placement | `TS-SK-DOM-004` |

Do not force all twelve tasks into one diagnostic. A first-time learner should receive a short entry sample and then learn. Domain diagnostics are opt-in or goal-driven.

## 4. Foundations lesson inventory

| Lesson ID | Working title | Objective | Target skills |
|---|---|---|---|
| LES-FOUND-001 | Understanding the keyboard | Identify key regions and task conventions | `TS-SK-KBD-001` (instructional context) |
| LES-FOUND-002 | Finding the home position | Understand home-row anchors and return concept | `TS-SK-KBD-001` |
| LES-FOUND-003 | First home-row keys | Enter a small home-row set accurately | `TS-SK-KBD-001`, `TS-SK-ACC-001` |
| LES-FOUND-004 | Building home-row patterns | Type short sequences with controlled transitions | `TS-SK-FLU-003` |
| LES-FOUND-005 | Reaching to the upper row | Practise upper-row coverage | `TS-SK-KBD-002`, `TS-SK-ACC-001` |
| LES-FOUND-006 | Reaching to the lower row | Practise lower-row coverage | `TS-SK-KBD-003`, `TS-SK-ACC-001` |
| LES-FOUND-007 | Combining the letter rows | Apply broad letter coverage in words | `TS-SK-ACC-001`, `TS-SK-FLU-002` |
| LES-FOUND-008 | Spaces and word boundaries | Enter spaces and preserve word boundaries | `TS-SK-ACC-002`, `TS-SK-ACC-005` |
| LES-FOUND-009 | Common words and patterns | Build fluency in frequent words | `TS-SK-FLU-002`, `TS-SK-FLU-003` |
| LES-FOUND-010 | Short sentences | Apply letters and spaces in context | `TS-SK-FLU-001`, `TS-SK-ACC-001` |
| LES-FOUND-011 | Correcting mistakes | Understand correction and its measurement | `TS-SK-ACC-001`, `TS-SK-ACC-005` |
| LES-FOUND-012 | Your first progress review | Interpret separate speed, accuracy and confidence measures | `TS-SK-FLU-001`, `TS-SK-ACC-001` |

Finger mapping should be taught as a conventional technique through diagrams and optional guidance. Lesson completion must not imply that the system observed the learner using the recommended fingers.

## 5. General practice template inventory

| ID | Template | Main purpose |
|---|---|---|
| EX-GEN-001 | Small character-set sequence | Controlled key introduction |
| EX-GEN-002 | Home-row sequence variation | Home-row coverage |
| EX-GEN-003 | Upper-row reach variation | Upper-row coverage |
| EX-GEN-004 | Lower-row reach variation | Lower-row coverage |
| EX-GEN-005 | Mixed-row sequence | Character transition |
| EX-GEN-006 | Common bigram set | Transition fluency |
| EX-GEN-007 | Common trigram set | Transition fluency |
| EX-GEN-008 | Frequent short words | Common word fluency |
| EX-GEN-009 | Mixed-length words | Word fluency |
| EX-GEN-010 | Word-boundary practice | Spaces and word joins |
| EX-GEN-011 | Short phrase | Contextual flow |
| EX-GEN-012 | Simple sentence | Prose application |
| EX-GEN-013 | Varied sentence set | General fluency |
| EX-GEN-014 | Short paragraph | Contextual practice |
| EX-GEN-015 | Unfamiliar short paragraph | Transfer |
| EX-GEN-016 | Accuracy-first passage | Accuracy control |
| EX-GEN-017 | Steady-rhythm passage | Timing stability |
| EX-GEN-018 | Pause-control exercise | Pause awareness |
| EX-GEN-019 | Mixed punctuation passage | Punctuation accuracy |
| EX-GEN-020 | Short sustained passage | Endurance introduction |

## 6. Accuracy intervention inventory

| ID | Intervention | Intended trigger |
|---|---|---|
| EX-ACC-001 | Repeated first-attempt character errors | Recurrent character accuracy weakness |
| EX-ACC-002 | Word-boundary repair | Spaces/word joins and splits |
| EX-ACC-003 | Capitalisation control | Case-sensitive errors |
| EX-ACC-004 | Common punctuation control | Punctuation errors |
| EX-ACC-005 | Whitespace and formatting | Repeated spaces or required line/indentation errors |
| EX-ACC-006 | Transition contrast pairs | Specific transition errors |
| EX-ACC-007 | Corrected-versus-uncorrected review | Correction pattern awareness |
| EX-ACC-008 | Accuracy in unfamiliar prose | Transfer of accuracy |

An intervention should be triggered by repeated, valid evidence, not one isolated typo. Show the learner the observed target pattern and provide a contextual application after focused practice.

## 7. Fluency and rhythm intervention inventory

| ID | Intervention | Intended trigger |
|---|---|---|
| EX-FLU-001 | Frequent word flow | Low common-word fluency |
| EX-FLU-002 | Transition flow | Weak transition evidence |
| EX-FLU-003 | Phrase grouping | Choppy phrase performance |
| EX-FLU-004 | Steady prose pacing | Timing variability |
| EX-FLU-005 | Pause awareness | Excessive or irregular pauses in task context |
| EX-FLU-006 | Controlled speed progression | Stable accuracy with fluency goal |
| EX-FLU-007 | Varied passage flow | Narrow drill performance |
| EX-FLU-008 | Short transfer fluency | Familiarity-dependent performance |

Do not prescribe speed development when accuracy evidence is unstable without explaining the trade-off and offering a controlled route.

## 8. Applied passage inventory

Proposed minimum 30 passage targets:

| Domain | Count | Content examples | Skill target |
|---|---:|---|---|
| General prose | 10 | Neutral everyday explanations and descriptions | General prose |
| Academic | 5 | Original study summaries, methods-style paragraphs, citation-like punctuation | Academic |
| Business | 5 | Meeting notes, neutral correspondence, status updates, reports | Business |
| Code | 4 | Short original snippets across common syntax patterns | Code |
| Command-line | 3 | Paths, flags, commands and shell punctuation | Command-line |
| Numeric | 3 | Structured values, decimals, dates and separators | Numeric entry |

All material must be original or appropriately licensed. Code examples should be original or use code with a compatible licence and recorded attribution. Avoid real credentials, live server addresses and actual personal information.

## 9. Transfer, retention and endurance inventory

| ID | Purpose | Content rule |
|---|---|---|
| AS-TRN-001 to 006 | Transfer | Fresh general prose at controlled difficulty |
| AS-TRN-007 to 009 | Domain transfer | Fresh academic/business/code samples |
| AS-TRN-010 to 012 | Cross-context transfer | New task formats with comparable skill targets |
| AS-RET-001 to 008 | Retention | Fresh alternatives calibrated to previously learned skills |
| AS-END-001 to 006 | Endurance | Varied long-form tasks, optional and goal-dependent |

Do not claim equivalence until pilot data supports it. Keep assessment content exposure records.

## 10. Feedback and hint inventory

Feedback patterns should be assembled from validated evidence:
- accuracy stable / improving / declining;
- speed increased while accuracy declined;
- corrections increased or decreased;
- one skill family accounts for most observed errors;
- performance differed between familiar and unfamiliar material;
- sustained performance remained stable or drifted;
- insufficient sample or degraded measurement;
- input modality limits comparison;
- recommendation rationale and alternative.

Hints should include:
- objective reminder;
- key/sequence visual;
- common error explanation;
- optional slower guided example;
- punctuation/modifier reminder;
- correction strategy;
- encouragement to return to natural text after focused drill.

Do not generate a personalised diagnosis from sparse evidence.

## 11. Launch sequencing

**Launch gate A — Core loop**
- initial diagnostic subset;
- Foundations lessons 1–8;
- core general exercise templates;
- first progress review;
- accuracy and correction explanations.

**Launch gate B — Complete beginner pathway**
- Foundations lessons 9–12;
- all 12 Foundations lessons;
- general prose and unfamiliar transfer;
- capitalisation and punctuation introduction.

**Launch gate C — Professional utility**
- number/symbol introduction;
- initial academic/business/code/CLI/numeric passages;
- selected domain checks;
- optional endurance.

The product should not claim a complete professional curriculum at gate A. Communicate content availability honestly.

## 12. Content acceptance checklist

- [ ] Unique ID and immutable version
- [ ] Clear learner objective
- [ ] Canonical skill targets
- [ ] Language, script and layout compatibility
- [ ] Difficulty vector completed
- [ ] Correct task and scoring policy
- [ ] Grapheme count and Unicode integrity checked
- [ ] Passage source and licence verified
- [ ] Editorial and pedagogical review
- [ ] Accessibility review
- [ ] Technical validation passed
- [ ] Pilot feedback considered
- [ ] Historical version and familiarity policy recorded

## 13. Open decisions

- Final initial lesson and passage counts after pilot.
- Exact language and layout scope.
- Whether a small code sample set ships at first public release.
- Assessment pool rotation and exposure policy.
- Whether content administration is a dedicated internal tool or structured repository workflow.
