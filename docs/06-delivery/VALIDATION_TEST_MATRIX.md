# Validation Test Matrix — Typing Engine and First Slice

**Status:** Required execution checklist  
**Important:** All rows begin as NOT RUN. Update only with actual evidence.

## 1. Core editing operations

| ID | Scenario | Expected behaviour | Status |
|---|---|---|---|
| IN-001 | Insert one character | One committed insertion | NOT RUN |
| IN-002 | Insert multi-character text | Buffer diff reconciles correctly | NOT RUN |
| IN-003 | Backspace one grapheme | Deletion recorded; deletion itself not added to raw insert count | NOT RUN |
| IN-004 | Delete forward | Correct range removal | NOT RUN |
| IN-005 | Select and replace | Before/after buffer and selection reconcile | NOT RUN |
| IN-006 | Move cursor and edit earlier text | Alignment quality assessed; unsupported first-attempt attribution suppressed | NOT RUN |
| IN-007 | Undo/redo | Buffer remains authoritative; duplicate event counting avoided | NOT RUN |
| IN-008 | Paste | Explicit task policy applied and labelled | NOT RUN |
| IN-009 | Rapid typing | Event ordering and timestamps remain deterministic | NOT RUN |
| IN-010 | Empty submission | No division by zero; metrics null where denominator is zero | NOT RUN |

## 2. Unicode and composition

| ID | Scenario | Expected behaviour | Status |
|---|---|---|---|
| UC-001 | Basic Latin | Correct grapheme count | NOT RUN |
| UC-002 | Combining accent | One extended grapheme cluster where Unicode rules specify | NOT RUN |
| UC-003 | Emoji modifier sequence | Correct grapheme count | NOT RUN |
| UC-004 | Zero-width-joiner emoji | Correct grapheme count | NOT RUN |
| UC-005 | Regional indicator flags | Correct grapheme count | NOT RUN |
| UC-006 | Japanese IME composition | Provisional composition excluded; committed text counted once | NOT RUN |
| UC-007 | Chinese Pinyin composition | Commit/cancel handled without double count | NOT RUN |
| UC-008 | Korean composition | Composition lifecycle handled correctly | NOT RUN |
| UC-009 | Dead-key accent | Final inserted grapheme reconciles | NOT RUN |
| UC-010 | Official GraphemeBreakTest | Selected Unicode version passes conformance corpus | NOT RUN |

## 3. Timing and lifecycle

| ID | Scenario | Expected behaviour | Status |
|---|---|---|---|
| TM-001 | First insertion | Session active clock begins | NOT RUN |
| TM-002 | Short inter-key gap | Gap counted | NOT RUN |
| TM-003 | Gap over configured threshold | Excess idle time excluded per policy | NOT RUN |
| TM-004 | Explicit pause | Pause duration excluded | NOT RUN |
| TM-005 | Tab/window hidden | Session interrupted/paused per policy | NOT RUN |
| TM-006 | Resume | Timing continues without counting pause | NOT RUN |
| TM-007 | Trailing idle | Not counted | NOT RUN |
| TM-008 | Wall-clock change | Monotonic elapsed time unaffected | NOT RUN |
| TM-009 | Refresh/recovery | Recovery state is safe and accurately labelled | NOT RUN |

## 4. Browser and device matrix

Initial target matrix from TS-ENGINE-002; actual support is determined by execution evidence.

| Platform | Browser/input | Status |
|---|---|---|
| Windows 11 x64 | Chrome, physical keyboard | NOT RUN |
| Windows 11 ARM64 | Edge/Chrome, physical keyboard | NOT RUN |
| macOS | Safari and Chrome, physical keyboard | NOT RUN |
| iOS/iPadOS | Safari, touch keyboard | NOT RUN |
| Android | Chrome, touch keyboard | NOT RUN |
| Firefox desktop | Physical keyboard | NOT RUN |
| Windows non-US layout | Physical keyboard | NOT RUN |
| IME environment | Japanese/Chinese/Korean as available | NOT RUN |
| Screen reader | NVDA or VoiceOver | NOT RUN |

## 5. Privacy and performance

| ID | Scenario | Expected behaviour | Status |
|---|---|---|---|
| PV-001 | Inspect console/logs | No raw typed text | NOT RUN |
| PV-002 | Export diagnostics | Text redacted by default | NOT RUN |
| PV-003 | Network inspection | No per-keystroke requests | NOT RUN |
| PF-001 | Lower-tier device typing | Measured input-to-render latency recorded | NOT RUN |
| PF-002 | Long passage | No material input degradation | NOT RUN |
| PF-003 | Large event history | Bounded memory and rendering | NOT RUN |

## 6. Evidence record template

For every executed test capture:
- test ID;
- date;
- commit;
- OS/device;
- browser/version;
- keyboard/input method;
- exact procedure;
- expected result;
- actual result;
- pass/fail;
- screenshot/log/trace reference with typed text redacted;
- defect ID and severity.

Do not mark a test passed because it passed in a unit test if the row requires browser/device evidence.
