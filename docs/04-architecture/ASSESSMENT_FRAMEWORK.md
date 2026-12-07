# TS-ASSESS-001 — Diagnostic, Assessment and Measurement Framework

**Status:** Draft specification  
**Version:** 0.1.0  
**Scope:** v1 assessment model across Discover, Learn, Improve, Apply and Verify

## 1. Purpose

Define how TypeShii gathers evidence about typing capability, places learners, evaluates progress and reports results without collapsing distinct capabilities into an opaque score.

Assessments use the canonical typing engine (TS-ENGINE-001), browser input policy (TS-ENGINE-002), skill model (TS-LEARN-001), curriculum and content versioning rules. No assessment may implement its own WPM or accuracy formula.

## 2. Assessment purposes

| Type | Purpose | Typical use | Must not be confused with |
|---|---|---|---|
| Diagnostic | Estimate current capability and identify learning needs | Entry placement | A certification exam |
| Formative | Give feedback during learning | Lesson checkpoints | A high-stakes score |
| Summative | Determine whether a defined objective has sufficient evidence | Module completion | Global mastery |
| Benchmark | Compare performance under a controlled, repeatable task | Progress comparison | Population percentile |
| Transfer | Test application to unfamiliar or changed material | Apply/Verify | Repeating a memorised passage |
| Retention | Check whether a skill remains after a delay | Follow-up assessment | Immediate post-lesson success |
| Endurance | Observe stability over a longer task | Sustained performance | A medical or fatigue diagnosis |
| Domain | Assess a defined text/task family | Code, business, academic, numeric | General typing ability |

An assessment instance must declare one primary purpose. Secondary purposes may be recorded but must not silently alter scoring.

## 3. Evidence dimensions

Report dimensions separately:
- net WPM and raw WPM;
- net CPM and raw CPM;
- first-attempt accuracy and final accuracy;
- completion;
- error and correction profile;
- timing stability and pause profile;
- key/transition/keyboard-zone evidence where supported;
- task/domain performance;
- sustained-performance trend;
- transfer and retention evidence;
- measurement quality and confidence.

A single composite "typing score" is prohibited in v1. If a summary label is shown, it must be descriptive and accompanied by the underlying dimensions.

## 4. Assessment specification

Every assessment definition must include:
- stable assessment ID and version;
- purpose and targeted skill IDs;
- learner eligibility and prerequisites;
- task mode and input policy;
- language, script and keyboard-layout assumptions;
- passage/exercise IDs and immutable versions;
- target length and permitted duration range;
- task difficulty vector;
- familiarity status (new, previously seen, repeated);
- paste, correction and navigation policy;
- scoring/measurement policy version;
- minimum evidence rules;
- interruption and degraded-measurement handling;
- feedback policy and learner-facing explanation;
- content provenance/licence;
- expiry/reassessment policy where applicable.

## 5. Comparability

Each result receives a comparability classification:

- **Directly comparable:** same measurement-policy version, compatible task type, equivalent content difficulty and length, same relevant language/layout conditions, and no material quality flags.
- **Qualified comparison:** useful trend signal but one or more controlled dimensions differ; differences are displayed.
- **Not comparable:** measurement is degraded, task conditions materially differ, or required metadata is missing.

Do not compare WPM from substantially different scripts, task types or input modalities as if they were equivalent. Cross-domain results remain useful as separate evidence.

## 6. Evidence sufficiency

A single short result may support feedback but not mastery. Evidence sufficiency is skill-specific and considers:
- sample size and target length;
- task coverage and difficulty;
- multiple sessions;
- recency;
- consistency across tasks;
- familiarity;
- measurement quality;
- delayed reassessment for retention-sensitive objectives.

The skill model's proficiency state and confidence remain distinct. Sparse evidence must produce low confidence, not an inflated proficiency claim.

## 7. Diagnostic placement

Entry diagnostic is optional. A learner may begin Foundations without taking it.

The diagnostic should:
1. explain what is measured and what is not;
2. capture a short general baseline;
3. branch only where evidence justifies targeted checks;
4. avoid over-testing already demonstrated skills;
5. return a transparent profile and suggested starting point;
6. allow the learner to choose a different starting point.

Experienced learners may bypass individual objectives only when evidence is sufficient for those objectives. Bypass is objective-specific, reversible and never treated as proof of every skill in the stage.

## 8. Integrity, fairness and accessibility

- Never claim that a browser can identify which finger was used.
- Do not penalise a learner for using assistive technology; label the input modality when it materially affects interpretation.
- Paste policy is explicit per task. Paste is not inherently misconduct.
- Do not use hidden surveillance, webcam monitoring or biometric inference.
- A task with composition/IME or browser-event degradation may be retained as practice but excluded from strict comparison.
- Allow pause/resume where the assessment purpose permits it.
- Publish clear instructions before the task begins.
- Avoid high-stakes language and unsupported certification claims.

## 9. Result lifecycle and record

Lifecycle: scheduled/available → started → active → paused/interrupted → submitted → evaluated → persisted. Abandoned, incomplete and measurement-degraded are explicit terminal/quality states.

A result records:
- learner and assessment version;
- content/exercise immutable version;
- start/end and active duration;
- input modality and declared layout where known;
- measurement policy and segmentation version;
- all reported metrics;
- skill evidence references;
- quality flags and comparability class;
- completion state;
- recommendation references;
- timestamps and audit metadata.

Results are immutable. Corrections to scoring logic create a new interpretation/version rather than silently rewriting historical evidence.

## 10. Reporting

A learner report answers:
1. What did I do?
2. What was measured?
3. What went well?
4. What needs work?
5. How reliable is this result?
6. What should I practise next?

Display speed and accuracy together but separately. Explain whether errors were corrected. Distinguish "not assessed" from "weak". Show comparison conditions and avoid false precision.

## 11. Acceptance criteria

- Every assessment maps to canonical skill IDs.
- All scoring is delegated to the canonical engine.
- Result records preserve content and policy versions.
- Comparability is calculated and visible.
- A learner can skip the entry diagnostic and still begin learning.
- Bypass requires objective-specific evidence.
- Interrupted/degraded attempts are not silently treated as completed comparable assessments.
- No population ranking or percentile is shown without a validated reference sample.
- Assistive input is not misrepresented as physical keyboard performance.

## 12. Open validation items

- Diagnostic duration and branching require user testing.
- Minimum samples and mastery gates require pilot calibration.
- Supported languages/scripts and layouts must be explicitly baselined.
- Browser/IME measurement reliability must pass TS-ENGINE-002 validation.
- Benchmark norms require a representative, consented reference sample; until then, use personal progress only.
