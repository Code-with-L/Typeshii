# TS-ENGINE-001 — Golden Test Vectors

**Document ID:** TS-ENGINE-001-TV  
**Version:** 0.1.0  
**Status:** Proposed fixtures; implement as executable tests after scoring contract approval.

These vectors make the TS-ENGINE-001 policy testable. All rates below assume exactly 60 seconds of active time unless otherwise stated. Character counts refer to grapheme clusters, not UTF-16 code units.

## 1. Formula fixtures

| ID | Inserted graphemes (I) | Correct final target graphemes (C) | Final buffer graphemes | Active seconds | Expected raw WPM | Expected net WPM | Expected raw CPM | Expected net CPM |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| TV-001 | 300 | 300 | 300 | 60 | 60.0 | 60.0 | 300 | 300 |
| TV-002 | 301 | 300 | 300 | 60 | 60.2 | 60.0 | 301 | 300 |
| TV-003 | 300 | 299 | 300 | 60 | 60.0 | 59.8 | 300 | 299 |
| TV-004 | 150 | 150 | 150 | 30 | 60.0 | 60.0 | 300 | 300 |
| TV-005 | 0 | 0 | 0 | 0 | null | null | null | null |
| TV-006 | 100 | 80 | 100 | 60 | 20.0 | 16.0 | 100 | 80 |

## 2. Accuracy fixtures

### TV-101 — clean passage
- Target: `cat`
- First committed sequence: `c`, `a`, `t`
- Final buffer: `cat`
- First-attempt correct: 3 / 3
- Final correct: 3 / 3
- Final entered: 3
- Expected first-attempt accuracy: 100%
- Expected final accuracy: 100%
- Expected completion: 100%

### TV-102 — corrected substitution
- Target: `cat`
- First committed sequence at target positions: `c`, `x`, `t`
- Correction sequence: delete `x`, insert `a`
- Final buffer: `cat`
- Inserted graphemes: 4
- First-attempt correct: 2 / 3
- Final correct: 3
- Final entered: 3
- Expected first-attempt accuracy: 66.666…%
- Expected final accuracy: 100%
- Expected completion: 100%
- Expected corrected errors: 1

### TV-103 — uncorrected substitution
- Target: `cat`
- Final buffer: `cxt`
- Inserted graphemes: 3
- First-attempt correct: 2 / 3
- Final correct: 2
- Final entered: 3
- Expected first-attempt accuracy: 66.666…%
- Expected final accuracy: 66.666…%
- Expected completion: 66.666…%

### TV-104 — incomplete but accurate prefix
- Target: `typing`
- Final buffer: `typ`
- First-attempt correct: 3 / 3
- Final correct: 3
- Final entered: 3
- Target length: 6
- Expected first-attempt accuracy: 100%
- Expected final accuracy: 100%
- Expected completion: 50%

This vector ensures accuracy is not confused with completion.

### TV-105 — extra insertion
- Target: `cat`
- Final buffer: `cats`
- First-attempt correct target positions: 3 / 3
- Final correct target graphemes: 3
- Final entered graphemes: 4
- Expected final accuracy: 75%
- Expected completion: 100%
- Extra insertion count: 1

## 3. Timing fixtures

Assume the active-gap cap is 5,000 ms.

| ID | Committed input times (ms) | Expected active time contribution |
|---|---|---:|
| TV-201 | 0, 500, 1000 | 1,000 ms |
| TV-202 | 0, 4,000, 8,000 | 8,000 ms |
| TV-203 | 0, 8,000 | 5,000 ms |
| TV-204 | 0, 30,000 | 5,000 ms |
| TV-205 | 0, pause at 2,000, resume, input at 10,000 | 2,000 ms before pause; post-resume timing starts with resumed committed input |
| TV-206 | 0, 500, then page hidden | no time after hidden transition is counted |

The implementation must define event ordering at equal timestamps and use a monotonic clock. Do not count a trailing idle interval after the last committed input.

## 4. Unicode fixtures

| ID | Text | Expected grapheme count | Notes |
|---|---|---:|---|
| TV-301 | `a` | 1 | Basic Latin |
| TV-302 | `é` (precomposed) | 1 | Single code point, one grapheme |
| TV-303 | `e` + combining acute accent | 1 | Multiple code points, one grapheme |
| TV-304 | `👨‍👩‍👧‍👦` | 1 | Emoji ZWJ sequence under extended grapheme rules |
| TV-305 | `👍🏽` | 1 | Emoji plus modifier |
| TV-306 | `क्‍ष` | segmentation-library-dependent under pinned UAX version | Must match pinned Unicode conformance data |
| TV-307 | `A B` | 3 | Space counts |
| TV-308 | `a\nb` | 3 only when newline is required task text | Newline policy is task-configured |

Do not hard-code expected grapheme counts for complex scripts without checking the pinned Unicode version and official test data. TV-306 intentionally requires conformance-driven expected output.

## 5. Input operation fixtures

| ID | Operation | Raw inserted count effect | Final accuracy effect |
|---|---|---|---|
| TV-401 | Insert one grapheme | +1 | Depends on target alignment |
| TV-402 | Backspace one grapheme | +0 | Re-evaluate final buffer |
| TV-403 | Delete forward one grapheme | +0 | Re-evaluate final buffer |
| TV-404 | Replace selection with two graphemes | +2 | Re-evaluate final buffer |
| TV-405 | Paste in `paste_excluded` mode | +0 keyboard-entry count; record paste count separately | Final buffer still evaluated |
| TV-406 | IME composition updates | +0 while provisional | No final effect until commit |
| TV-407 | IME composition commit of two graphemes | +2 exactly once | Evaluate committed buffer |
| TV-408 | Cancel IME composition | +0 | No committed text effect |
| TV-409 | Undo | +0 by itself | Re-evaluate actual buffer |
| TV-410 | Redo restoring two inserted graphemes | Count according to canonical committed insertion diff; never double count | Re-evaluate actual buffer |

## 6. Determinism fixtures

For every fixture:
- same target;
- same ordered canonical event stream;
- same task configuration;
- same Unicode version;
- same measurement-policy version;

must yield byte-for-byte equivalent canonical metric values (excluding generated IDs and wall-clock timestamps).

## 7. Implementation note

These fixtures are a contract, not a substitute for Unicode's official segmentation conformance tests or cross-browser tests. Add the Unicode test data for the pinned version to the engine test suite. For input operations, preserve both event metadata and before/after text snapshots in test fixtures so reconciliation behaviour can be verified.
