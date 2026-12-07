# TS-ADAPT-001 — Adaptive Practice and Recommendation Engine

**Status:** Draft specification  
**Version:** 0.1.0  
**Initial approach:** Deterministic, rules-based, explainable

## 1. Purpose

Select the next useful practice activity from evidence, curriculum prerequisites, learner goals and recent activity. Adaptation should reduce wasted repetition while avoiding unstable recommendations based on one short session.

## 2. Inputs

- canonical skill evidence and confidence;
- recent and historical results;
- task/content familiarity;
- current curriculum objectives and prerequisites;
- learner-selected goals and preferred session length;
- available content and language/layout compatibility;
- accessibility and input preferences;
- recent recommendation exposure and learner feedback.

## 3. Recommendation priorities

1. Address a demonstrated prerequisite gap.
2. Target a persistent weakness with adequate evidence.
3. Reinforce a recently introduced skill using spaced practice.
4. Balance weak-skill practice with broader fluency.
5. Offer transfer/domain application after foundational readiness.
6. Offer learner choice and free practice.

A single poor attempt must not trigger a drastic curriculum reset.

## 4. Rules-based v1

Each recommendation has:
- target skill/objective;
- evidence supporting it;
- confidence and recency;
- reason shown to learner;
- activity and content version;
- expected duration range;
- alternatives;
- dismissal/snooze state;
- recommendation-policy version.

Rules:
- insufficient evidence → recommend a short diagnostic/check, not a deficiency label;
- low confidence → gather more evidence;
- repeated weakness across comparable sessions → targeted intervention;
- improvement after intervention → vary task and test transfer;
- recent mastery evidence → reduce redundant drills and schedule later retention;
- learner dismissal → respect it and avoid immediate identical re-prompting;
- unavailable content → choose a valid alternative, never a broken task.

## 5. Practice composition

A suggested session can combine:
- warm-up/retrieval;
- targeted practice;
- mixed practice;
- applied task;
- optional reflection.

Do not force every session to contain every element. Let learners choose a short or extended session.

## 6. Anti-patterns

Do not:
- optimise only for WPM;
- repeat the same weak-key drill indefinitely;
- use streak loss or guilt;
- gate essential content behind engagement mechanics;
- infer motivation or disability;
- use opaque AI-generated difficulty without validation;
- claim mastery from a single result.

## 7. Evaluation

Evaluate recommendation usefulness through:
- learner acceptance/dismissal;
- completion and repeat engagement;
- comparable skill evidence before/after;
- transfer and delayed retention;
- perceived relevance;
- repetition fatigue and content diversity.

Do not equate clicks with learning. Keep policy deterministic and versioned until sufficient representative data supports a validated alternative.
