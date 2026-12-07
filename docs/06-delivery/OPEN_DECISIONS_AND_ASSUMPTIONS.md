# Open Decisions and Assumptions Register

**Status:** Active register as of 2026-12-07

## Blocking before full implementation

| ID | Open item | Why it matters | Resolution evidence |
|---|---|---|---|
| OD-01 | Unicode segmentation library/version | Determines canonical character counts | Candidate review + official conformance suite |
| OD-02 | Browser input support matrix | Determines reliable task/device scope | Executed harness results |
| OD-03 | Edit alignment/first-attempt attribution | Determines accuracy metric availability | Deterministic test vectors across edit operations |
| OD-04 | Timing idle threshold | Affects WPM and comparability | Pilot timing study |
| OD-05 | Supported languages/scripts/layouts | Affects content, segmentation and UI | Explicit v1 product scope |
| OD-06 | Authentication provider | Affects account lifecycle/security | Cost/security/feature comparison and integration PoC |
| OD-07 | Hosting/deployment provider | Affects region, cost, reliability and backups | Deployment PoC and operating-cost estimate |
| OD-08 | Physical schema/API | Needed for implementation contracts | Migration and OpenAPI proof |
| OD-09 | Initial content rights | Needed before publication | Per-passage provenance/licence evidence |
| OD-10 | Privacy retention and age policy | Legal and trust requirement | Data inventory and qualified legal review |

## Important but calibratable

| ID | Open item | Validation |
|---|---|---|
| OD-11 | Mastery thresholds and minimum evidence | Learner pilot and outcome analysis |
| OD-12 | Diagnostic length and branching | Beginner/experienced usability study |
| OD-13 | Lesson pacing and content quantity | Foundations pilot |
| OD-14 | Recommendation thresholds | Controlled usability and learning outcome evaluation |
| OD-15 | Performance budgets | Device benchmark |
| OD-16 | RPO/RTO and availability targets | Costed operational design |
| OD-17 | Monetisation beyond free core | Separate product decision; no dark patterns |

## Assumptions to challenge

- A coherent platform will be more valuable than disconnected drills; validate through user research.
- Learners want detailed analytics; validate whether they understand and use them.
- One initial language/layout scope is sufficient; validate target-market needs.
- A modular monolith remains appropriate for the first release; revisit only with evidence.
- No ML is required for initial adaptation; rules-based recommendations are adequate to prove value.

## Decision policy

Do not block all engineering on non-critical content polish. Do block measurement implementation on unresolved character segmentation, input handling and scoring semantics. Use prototypes to reduce uncertainty; document any bounded fallback before production coding.
