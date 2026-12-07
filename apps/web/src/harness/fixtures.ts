/**
 * Synthetic harness fixtures (TS-BUILD-001 Slice F).
 * All texts are synthetic/original test material — never learner content.
 * `matrixRef` ties each fixture to VALIDATION_TEST_MATRIX scenarios.
 */
import type { ComparisonMode } from '@typeshii/engine';

export interface HarnessFixture {
  id: string;
  label: string;
  description: string;
  targetText: string;
  comparisonMode: ComparisonMode;
  matrixRef: string;
}

export const HARNESS_FIXTURES: HarnessFixture[] = [
  {
    id: 'FIXTURE-BASIC',
    label: 'Basic Latin sentence',
    description: 'Plain insertion, backspace and completion behaviour.',
    targetText: 'The quick brown fox jumps over the lazy dog.',
    comparisonMode: 'prose',
    matrixRef: 'IN-001…003, IN-010',
  },
  {
    id: 'FIXTURE-CORRECTABLE',
    label: 'Corrections exercise',
    description: 'Type it, make a deliberate error, backspace and correct it.',
    targetText: 'typing accuracy matters more than speed',
    comparisonMode: 'prose',
    matrixRef: 'IN-003, TV-102 pattern',
  },
  {
    id: 'FIXTURE-CODE',
    label: 'Exact code (multiline)',
    description: 'Exact comparison: indentation, spacing and line breaks count. Press Enter per line.',
    targetText: 'function total(items) {\n  return items.reduce((sum, x) => sum + x, 0);\n}',
    comparisonMode: 'exact',
    matrixRef: 'IN-005 (replace), exact policy',
  },
  {
    id: 'FIXTURE-COMBINING',
    label: 'Decomposed accents',
    description: 'Target uses decomposed sequences (e + combining marks). Each must count as ONE grapheme.',
    targetText: 'cafe\u0301 re\u0301sume\u0301 nai\u0308ve fac\u0327ade',
    comparisonMode: 'exact',
    matrixRef: 'UC-002, TV-303',
  },
  {
    id: 'FIXTURE-EMOJI',
    label: 'Emoji ZWJ / modifier / flag',
    description: 'Modifier emoji, ZWJ family sequence and a regional-indicator flag — one grapheme each.',
    targetText: 'I 👍🏽 this 👨‍👩‍👧‍👦 family 🇰🇪 trip',
    comparisonMode: 'prose',
    matrixRef: 'UC-003, UC-004, UC-005',
  },
  {
    id: 'FIXTURE-CJK',
    label: 'Japanese (IME target)',
    description: 'For IME composition testing with a Japanese input method (UC-006).',
    targetText: '日本語のテストです',
    comparisonMode: 'exact',
    matrixRef: 'UC-006',
  },
  {
    id: 'FIXTURE-LONG',
    label: 'Long passage (performance)',
    description: 'Longer synthetic passage for input-latency / long-session behaviour (PF-002).',
    targetText:
      'A validation harness exists to make the invisible visible. Every keystroke that reaches the text area is observed, reconciled against the buffer that actually changed, and turned into a transaction that a deterministic scoring core can consume. If the browser rewrites the text, if an input method composes a character from several events, if the learner pauses to think, or if the tab is hidden mid-word, the harness records what happened without counting the same character twice. That discipline is what allows a typing score to mean the same thing on every device, and it is why the measurement layer is built before any curriculum, dashboard, or account system. Speed is easy to count badly; accuracy is easy to claim falsely; the useful work is making both mean exactly what the documentation says they mean, on every key press, every time.',
    comparisonMode: 'prose',
    matrixRef: 'PF-002, PF-003',
  },
];
