# TS-ACCESS-001 — Accessibility and Input Modality

**Status:** Draft specification  
**Target:** WCAG 2.2 AA, subject to audit

## 1. Principle

Typing mastery must be usable by people with different devices, input methods, vision, hearing, motor abilities and learning preferences. Do not assume every learner uses a physical keyboard or can perform the same timed task.

## 2. Input modalities

Support and test, where technically feasible:
- physical keyboard;
- mobile/tablet on-screen keyboard;
- screen-reader-mediated text entry;
- speech-to-text;
- switch and alternative input;
- IME/composition input;
- paste where task policy permits.

Label modality only when reliably known or explicitly selected. Do not imply that assistive text entry measures physical keyboard speed.

## 3. Task modes

Distinguish:
- **keyboard skill assessment:** evaluates physical keyboard text-entry performance; requires a compatible keyboard and clear instructions.
- **general text-entry practice:** permits alternative input and evaluates text-entry outcomes.
- **instructional content:** must remain accessible regardless of timed keyboard-task compatibility.

A learner may use the product without completing a physical-keyboard benchmark.

## 4. Interaction requirements

- All navigation and controls keyboard accessible.
- Visible focus indicators.
- Semantic headings, labels and status announcements.
- No colour-only communication.
- Contrast meeting WCAG 2.2 AA.
- Respect reduced motion.
- Responsive zoom/reflow and text resizing.
- Touch targets sized appropriately.
- No forced time limits for instructional content.
- Timed tasks disclose limits and offer untimed practice alternatives.
- Error feedback must not rely solely on colour or sound.
- Avoid announcing every keystroke through assistive technology; provide controlled feedback summaries.

## 5. Typing workspace

- Native input control where appropriate.
- Clear accessible name and instructions.
- Avoid stealing focus unexpectedly.
- Do not reset cursor/selection during typing.
- Offer a non-visual way to understand progress.
- Virtual keyboard is optional and must not obscure text or focus.
- Learner can disable sound, animation and live feedback.

## 6. Validation

Test with:
- keyboard-only navigation;
- NVDA and at least one other screen reader;
- VoiceOver on Apple platforms;
- browser zoom/reflow;
- high contrast/forced colours;
- reduced motion;
- mobile touch keyboard;
- IME composition;
- speech input where available.

Automated accessibility scans are necessary but insufficient. Record actual manual test results; do not claim conformance before audit.
