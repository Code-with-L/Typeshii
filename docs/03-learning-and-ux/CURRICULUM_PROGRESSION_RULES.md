# TypeShii Curriculum Progression and Placement Rules

**Status:** Draft policy  
**Version:** 1.0-draft  
**Date:** 2026-12-05  
**Parent specification:** `CURRICULUM_ARCHITECTURE.md`

## 1. Purpose

Translate the curriculum architecture into deterministic, explainable learner placement and progression behaviour. Numeric cut-offs are intentionally not invented before pilot validation.

## 2. Separate state dimensions

Never collapse these into one status:

- **Activity status:** not started, in progress, completed, abandoned.
- **Objective evidence:** absent, emerging, sufficient, strong, stale, invalid/degraded.
- **Skill proficiency:** Not assessed, Introduced, Developing, Reliable, Mastered.
- **Confidence:** Low, Moderate, High.
- **Path progress:** available, recommended, active, paused, completed.
- **Review state:** current, due for review, evidence ageing, reassessment suggested.

Lesson completion is not proof of skill proficiency. Skill proficiency is not proof of transfer across all domains.

## 3. Placement rules

### 3.1 First-time learner

1. Explain what the diagnostic measures and its limits.
2. Offer a short initial sample.
3. If the learner struggles or stops, provide a Foundations entry point rather than blocking access.
4. Gather more evidence naturally during early lessons.
5. Update placement as evidence accumulates.

### 3.2 Experienced learner

1. Offer a compact diagnostic and goal selection.
2. Use only valid, sufficiently representative evidence to bypass a module.
3. If evidence is insufficient, offer a short optional check or allow the learner to start the module.
4. Never force completion of foundational lessons merely to satisfy a linear course structure.
5. Preserve a visible route back to foundational material.

### 3.3 Placement confidence

- Low confidence: recommend a conservative starting point and explain the uncertainty.
- Moderate confidence: allow a recommended route with optional checks.
- High confidence: permit evidence-based bypass for relevant modules.
- Confidence must not be inferred from a single high-speed test.

## 4. Prerequisite satisfaction

A prerequisite is satisfied by one of:
- completion of the specified lesson;
- a current skill profile meeting the specified proficiency and confidence conditions;
- a valid assessment explicitly mapped as an equivalent;
- an authorised curriculum rule for an alternative route.

The system must record which path satisfied the prerequisite. A manual learner override may allow practice, but must not fabricate mastery evidence.

## 5. Module completion

A module may be marked complete when:
- required instructional content has been completed or validly bypassed;
- required practice opportunities have been attempted;
- any mandatory module check has produced valid evidence;
- no unresolved technical quality flag invalidates the completion decision.

Module completion does not automatically set all target skills to Reliable or Mastered.

## 6. Stage progression

Stage transitions use a policy evaluation across the relevant skill set.

A stage recommendation should consider:
- coverage of the stage's required skills;
- proficiency and confidence;
- evidence sample size and recency;
- more than one task context where feasible;
- learner goal;
- accessibility and measurement quality.

The learner may explore later-stage activities where safe and useful, even if the recommended stage has not been completed. Do not use artificial locks to force lesson consumption.

## 7. Mastery eligibility

A skill can become eligible for Mastered only when all required evidence conditions in `SKILL_MODEL.md` are met. The mastery evaluator must be skill-specific and versioned.

Do not hard-code a universal WPM threshold, a universal accuracy percentage, or a universal number of sessions. Calibrate per skill/task family using pilot data.

## 8. Recommendation selection

Priority order:
1. learner-selected immediate goal;
2. critical foundational gap blocking that goal;
3. skill with repeated, high-confidence evidence of weakness;
4. skill whose evidence is ageing and matters to the goal;
5. transfer or retention check due;
6. optional enrichment.

Tie-breakers:
- recent repetition (prefer variety);
- time budget;
- task familiarity;
- accessibility constraints;
- learner preference;
- content availability and quality.

Every recommendation must state:
- why it is suggested;
- skill(s) targeted;
- estimated duration;
- what the learner will practise;
- what evidence it may add;
- alternative action or defer option.

## 9. Repetition and variety guardrails

- Avoid recommending the same exercise repeatedly when an equivalent alternative exists.
- Alternate isolated drills with contextual words, phrases and prose.
- Use a short focused drill only when it has a clear target and a stopping condition.
- Reassess using fresh content where familiarity would inflate performance.
- Learner overrides are data for improving recommendations, not disobedience.

## 10. Retention and review

Review scheduling should be rules-based initially and use:
- importance of the skill to the learner's goal;
- date and quality of last evidence;
- confidence;
- prior retention observations;
- whether recent practice was narrow or varied.

A review reminder is not a claim that skill has decayed. A skill remains at its last supported state until new evidence justifies a change. Avoid punitive streak loss or urgency language.

## 11. Input modality and evidence comparability

- Record input modality only when reliably known.
- Do not infer physical keyboard use from text alone.
- Alternative input remains valid for general text-entry practice.
- Do not compare speech input, on-screen keyboard and physical keyboard speed as if they were equivalent.
- A modality change may require a separate comparison cohort or a qualification on the result.
- IME/composition or degraded event reconciliation must be reflected in evidence quality flags.

## 12. Failure and edge cases

- **Incomplete diagnostic:** assign a provisional route; do not label the learner.
- **No valid score:** retain the attempt record with a quality flag; do not create zero proficiency.
- **Strong speed, weak accuracy:** recommend controlled accuracy work without hiding speed.
- **Strong familiar text, weak unfamiliar text:** prioritise transfer, not more memorised drills.
- **Strong prose, weak symbols:** recommend only the relevant symbol/domain module.
- **Old evidence:** request a review when relevant; do not automatically demote.
- **Accessibility input:** keep practice available and qualify physical-keyboard claims.
- **Learner skips lesson:** allow practice; distinguish self-directed activity from verified proficiency.
- **Content withdrawn:** preserve historical result references and offer an equivalent current activity.

## 13. Auditability

Each progression decision should record:
- policy version;
- inputs and evidence references;
- prerequisite resolution;
- decision outcome;
- explanation code/text;
- timestamp;
- any override and reason.

Do not store opaque recommendation outcomes without enough information to explain them later.

## 14. Validation scenarios

Before release, test at least:
1. complete beginner enters Foundations;
2. experienced typist bypasses home-row lessons with sufficient evidence;
3. fast but inaccurate typist receives accuracy-focused practice;
4. strong prose but weak symbols learner enters symbol work without repeating all foundations;
5. strong familiar passage but weak unseen passage learner receives transfer work;
6. learner with low confidence is not over-promoted;
7. learner with stale evidence receives review suggestion without automatic demotion;
8. learner using assistive input can practise without false physical keyboard claims;
9. learner defers a recommendation and selects an alternative;
10. content version changes do not rewrite historical evidence.

## 15. Release gate

Progression logic is ready for production only after:
- policy rules are implemented as deterministic, versioned functions;
- test fixtures cover all scenarios above;
- representative pilot data supports thresholds;
- explanations are understandable to learners;
- accessibility and modality behaviour is validated;
- no stage or mastery rule depends on WPM alone.
