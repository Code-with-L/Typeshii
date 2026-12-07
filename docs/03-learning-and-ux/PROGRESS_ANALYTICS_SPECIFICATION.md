# TS-ANALYTICS-001 — Progress Analytics and Learner Insights

**Status:** Draft specification  
**Version:** 0.1.0

## 1. Product objective

Analytics should help learners understand what changed, why it changed and what to do next. It is not a vanity dashboard or leaderboard.

## 2. Core views

### Overview
- recent practice time and completed sessions;
- current learning objective;
- next recommended action;
- recent speed/accuracy trend;
- areas with insufficient evidence.

### Performance
- net/raw WPM and CPM;
- first-attempt/final accuracy;
- completion and correction profile;
- timing stability;
- task type and comparability filters.

### Skill profile
- canonical skill dimensions;
- proficiency state and evidence confidence separately;
- last assessed date;
- evidence count/quality;
- suggested next check.

### History
- chronological sessions;
- task, duration and content version;
- metrics and quality flags;
- ability to inspect why two results are or are not comparable.

### Domain profile
- general prose, academic, business, code, command-line and numeric work;
- separate domain results, not a forced universal ranking.

## 3. Metric definitions

Use TS-ENGINE-001 as the sole formula authority. Analytics must not recompute metrics with alternate formulas. Store exact values and measurement-policy versions; round only for display.

## 4. Trend rules

- Require multiple observations before drawing a trend line.
- Compare like with like; label qualified comparisons.
- Show sample size and date range.
- Do not extrapolate from one session.
- Avoid smoothing that hides meaningful variation.
- Distinguish no data, insufficient data and zero performance.
- Do not rank learners against an unvalidated population.

## 5. Dashboard information hierarchy

The first screen should answer:
1. What have I been working on?
2. What is improving?
3. What needs attention?
4. What is the next useful action?

Avoid dense charts above the fold. Use accessible tables or textual summaries as alternatives to visual charts.

## 6. Privacy and data controls

- Raw passage text is not retained by default.
- Session metrics and evidence are retained according to the data lifecycle policy.
- Learners can export their records and request deletion.
- Analytics events should be minimised, purpose-limited and documented.
- No keystroke biometrics, advertising profiles or sale of learner data.

## 7. Acceptance criteria

- Metrics trace to canonical definitions.
- Charts disclose comparison limitations.
- Empty/loading/error states are designed.
- Keyboard and screen-reader users can interpret all information.
- Learners can reach the underlying session evidence.
- No opaque composite typing score is used.
