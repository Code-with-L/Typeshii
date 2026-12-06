/**
 * Learner-facing content (Phase 2/3 subset of TS-CONTENT-001).
 *
 * Every passage here is original TypeShii text written for this project —
 * no third-party copy. Provenance is recorded per task per
 * CURRICULUM_CONTENT_SCHEMA / CONTENT_ARCHITECTURE §10. Status is `draft`:
 * editorial/pedagogical pilot review is scheduled for Phase 9, so durations
 * and difficulty labels are estimates, not calibrated claims.
 */
import type { ComparisonMode, PastePolicy } from '@typeshii/engine';

export type TaskKind = 'diagnostic' | 'practice';

export interface ContentTask {
  id: string;
  version: number;
  kind: TaskKind;
  title: string;
  summary: string;
  targetText: string;
  skillTargets: string[];
  domain: 'general' | 'foundations' | 'academic' | 'business' | 'code' | 'command-line' | 'numeric';
  comparisonMode: ComparisonMode;
  pastePolicy: PastePolicy;
  /** Advisory only (seconds). Never a pass/fail rule. */
  estimatedSeconds: number;
  /** Below this active time a diagnostic result is an insufficient sample. */
  minActiveDurationMs?: number;
  lessonId?: string;
  provenance: {
    source: string;
    licence: string;
    reviewStatus: string;
  };
}

const original = (reviewStatus = 'Draft — pending editorial pilot (Phase 9)') => ({
  source: 'Original TypeShii text, written for TypeShii.',
  licence: 'TypeShii original content (no third-party material).',
  reviewStatus,
});

export const DIAGNOSTIC_TASKS: ContentTask[] = [
  {
    id: 'DIA-GEN-01',
    version: 1,
    kind: 'diagnostic',
    title: 'General prose baseline',
    summary:
      'A short, familiar paragraph. Types naturally; correcting a mistake with backspace is fine and is measured separately from your first attempt.',
    targetText:
      'A good workspace lets you focus on one task at a time. When the desk is clear and the screen shows only what matters, attention stays on the words instead of drifting to notifications. Small, steady habits add up: you sit down, start with a simple plan, and work through the list without rushing. By the end of the session, visible progress is proof that calm, consistent effort beats brief bursts of energy.',
    skillTargets: ['TS-SK-FLU-001', 'TS-SK-ACC-001'],
    domain: 'general',
    comparisonMode: 'prose',
    pastePolicy: 'paste_excluded',
    estimatedSeconds: 60,
    minActiveDurationMs: 5_000,
    provenance: original(),
  },
  {
    id: 'DIA-WORD-01',
    version: 1,
    kind: 'diagnostic',
    title: 'Common words & boundaries',
    summary:
      'Common words with spaces between them. This sample checks word-boundary accuracy as much as letter accuracy.',
    targetText:
      'the time people work day way man world life hand part child eye woman place week case point government company system program question night play power',
    skillTargets: ['TS-SK-FLU-002', 'TS-SK-ACC-002'],
    domain: 'general',
    comparisonMode: 'prose',
    pastePolicy: 'paste_excluded',
    estimatedSeconds: 30,
    minActiveDurationMs: 5_000,
    provenance: original(),
  },
  {
    id: 'DIA-PUN-01',
    version: 1,
    kind: 'diagnostic',
    title: 'Capitals & punctuation check',
    summary:
      'Capitals, commas, a quotation and numbers in one short passage. Exact case and punctuation count.',
    targetText:
      "On Tuesday, Dr. Patel asked Maya to review the report; it had 12 charts, 3 tables, and a short summary. 'Please check the dates,' she said, 'and send the final copy before noon tomorrow.'",
    skillTargets: ['TS-SK-ACC-003', 'TS-SK-ACC-004', 'TS-SK-KBD-004'],
    domain: 'general',
    comparisonMode: 'prose',
    pastePolicy: 'paste_excluded',
    estimatedSeconds: 40,
    minActiveDurationMs: 5_000,
    provenance: original(),
  },
];

const practice = (task: Omit<ContentTask, 'kind' | 'pastePolicy' | 'provenance'>): ContentTask => ({
  ...task,
  kind: 'practice',
  pastePolicy: 'paste_excluded',
  provenance: original(),
});

export const PRACTICE_TASKS: ContentTask[] = [
  practice({
    id: 'EX-FOUND-003',
    version: 1,
    title: 'First home-row keys',
    summary: 'A small home-row set, one pattern at a time. Accuracy first — speed is not the goal here.',
    targetText: 'f j f j d k d k j f k d a s l a s l f d j k s a',
    skillTargets: ['TS-SK-KBD-001', 'TS-SK-ACC-001'],
    domain: 'foundations',
    comparisonMode: 'exact',
    estimatedSeconds: 25,
    lessonId: 'LES-FOUND-003',
  }),
  practice({
    id: 'EX-FOUND-005',
    version: 1,
    title: 'Reaching to the upper row',
    summary: 'Common words that reach above the home row, mixed with keys you already know.',
    targetText: 'we try power quietly with true effort you were right write your report',
    skillTargets: ['TS-SK-KBD-002', 'TS-SK-ACC-001'],
    domain: 'foundations',
    comparisonMode: 'exact',
    estimatedSeconds: 25,
    lessonId: 'LES-FOUND-005',
  }),
  practice({
    id: 'EX-FOUND-006',
    version: 1,
    title: 'Reaching to the lower row',
    summary: 'Words that reach below the home row. Keep the movement small and relaxed.',
    targetText: 'value zoom cactus vivid jazz buzz busy lazy voyage',
    skillTargets: ['TS-SK-KBD-003', 'TS-SK-ACC-001'],
    domain: 'foundations',
    comparisonMode: 'exact',
    estimatedSeconds: 20,
    lessonId: 'LES-FOUND-006',
  }),
  practice({
    id: 'EX-FOUND-008',
    version: 1,
    title: 'Spaces & word boundaries',
    summary: 'Spaces are part of the text. Notice the rhythm: word, space, word, space.',
    targetText: 'each word ends with a space and the next word begins right after it',
    skillTargets: ['TS-SK-ACC-002', 'TS-SK-ACC-005'],
    domain: 'foundations',
    comparisonMode: 'exact',
    estimatedSeconds: 20,
    lessonId: 'LES-FOUND-008',
  }),
  practice({
    id: 'EX-FOUND-009',
    version: 1,
    title: 'Common words & patterns',
    summary: 'Frequent words in varied order, so the pattern transfers instead of memorising one passage.',
    targetText: 'time and people work by day and the way of the world is a part of life',
    skillTargets: ['TS-SK-FLU-002', 'TS-SK-FLU-003'],
    domain: 'foundations',
    comparisonMode: 'exact',
    estimatedSeconds: 25,
    lessonId: 'LES-FOUND-009',
  }),
  practice({
    id: 'EX-FOUND-010',
    version: 1,
    title: 'Short sentences',
    summary: 'Short, coherent sentences. This is typing practice, not a reading test.',
    targetText: 'Clear writing begins with a clear sentence. Each word earns its place on the page.',
    skillTargets: ['TS-SK-FLU-001', 'TS-SK-ACC-001'],
    domain: 'foundations',
    comparisonMode: 'prose',
    estimatedSeconds: 25,
    lessonId: 'LES-FOUND-010',
  }),
  practice({
    id: 'EX-FOUND-011',
    version: 1,
    title: 'Correcting mistakes',
    summary:
      'Type the passage, then decide for yourself whether to correct errors with backspace. Both your first attempt and your final text are reported.',
    targetText: 'mistakes are useful evidence; a corrected error still teaches you where your fingers hesitated',
    skillTargets: ['TS-SK-ACC-001', 'TS-SK-ACC-005'],
    domain: 'foundations',
    comparisonMode: 'prose',
    estimatedSeconds: 30,
    lessonId: 'LES-FOUND-011',
  }),
  practice({
    id: 'EX-GEN-PROSE-01',
    version: 1,
    title: 'Apply: libraries',
    summary: 'Natural prose on a familiar topic. Notice how the skill transfers beyond drills.',
    targetText:
      'A library is one of the few public spaces designed for quiet work. People come to read, to study, to search for answers, and sometimes simply to sit somewhere calm. The shelves hold knowledge in a fixed order, but each visit can lead in a different direction.',
    skillTargets: ['TS-SK-FLU-001', 'TS-SK-TRN-001'],
    domain: 'general',
    comparisonMode: 'prose',
    estimatedSeconds: 50,
  }),
  practice({
    id: 'EX-ACA-01',
    version: 1,
    title: 'Apply: study summary',
    summary: 'Academic-style prose with citations habits: dates, names and formal punctuation.',
    targetText:
      'The study (2024) followed 312 students over two academic years. Participants who received weekly feedback improved their drafting accuracy, while overall writing speed remained broadly stable across both groups.',
    skillTargets: ['TS-SK-DOM-001'],
    domain: 'academic',
    comparisonMode: 'prose',
    estimatedSeconds: 45,
  }),
  practice({
    id: 'EX-BIZ-01',
    version: 1,
    title: 'Apply: meeting note',
    summary: 'Business prose: names, dates and a short action list.',
    targetText:
      'Meeting note, 7 December: Ana will circulate the budget by Friday. Ben owns the supplier check, and the team will review the draft together on Monday at 10:30.',
    skillTargets: ['TS-SK-DOM-002'],
    domain: 'business',
    comparisonMode: 'prose',
    estimatedSeconds: 35,
  }),
  practice({
    id: 'EX-CODE-01',
    version: 1,
    title: 'Apply: code snippet',
    summary: 'Exact-text code: case, spacing and line breaks count. Press Enter for each new line.',
    targetText: 'function total(items) {\n  return items.reduce((sum, x) => sum + x, 0);\n}',
    skillTargets: ['TS-SK-DOM-003', 'TS-SK-KBD-005'],
    domain: 'code',
    comparisonMode: 'exact',
    estimatedSeconds: 30,
  }),
  practice({
    id: 'EX-CLI-01',
    version: 1,
    title: 'Apply: command line',
    summary: 'Commands, flags and shell punctuation in exact text.',
    targetText: 'npm run build && git status --short --branch',
    skillTargets: ['TS-SK-DOM-004'],
    domain: 'command-line',
    comparisonMode: 'exact',
    estimatedSeconds: 20,
  }),
  practice({
    id: 'EX-NUM-01',
    version: 1,
    title: 'Apply: numeric entry',
    summary: 'Structured numbers: an invoice reference, a date, decimals and a thousands separator.',
    targetText: 'Invoice 1042 due 2026-12-07 amount 1,248.50 balance 0.00',
    skillTargets: ['TS-SK-DOM-005', 'TS-SK-KBD-004'],
    domain: 'numeric',
    comparisonMode: 'exact',
    estimatedSeconds: 25,
  }),
];

export const ALL_TASKS: ContentTask[] = [...DIAGNOSTIC_TASKS, ...PRACTICE_TASKS];

export function taskById(id: string): ContentTask | undefined {
  return ALL_TASKS.find((t) => t.id === id);
}

/**
 * The twelve Foundations lessons (FOUNDATIONS_LESSON_BLUEPRINTS).
 * Full guided lesson flow ships in the next stage; each lesson here maps to
 * its playable practice exercise where one exists.
 */
export interface FoundationLesson {
  id: string;
  title: string;
  objective: string;
  exerciseId?: string;
}

export const FOUNDATION_LESSONS: FoundationLesson[] = [
  { id: 'LES-FOUND-001', title: 'Understanding the keyboard', objective: 'Recognise the main keyboard regions and that layouts differ.' },
  { id: 'LES-FOUND-002', title: 'Finding the home position', objective: 'Understand the F/J anchors and home row as a reference point — guidance, not something the browser can observe.' },
  { id: 'LES-FOUND-003', title: 'First home-row keys', objective: 'Enter a small home-row set accurately.', exerciseId: 'EX-FOUND-003' },
  { id: 'LES-FOUND-004', title: 'Building home-row patterns', objective: 'Combine keys into short sequences with controlled transitions.' },
  { id: 'LES-FOUND-005', title: 'Reaching to the upper row', objective: 'Practise upper-row coverage while staying controlled.', exerciseId: 'EX-FOUND-005' },
  { id: 'LES-FOUND-006', title: 'Reaching to the lower row', objective: 'Practise lower-row coverage in words and short sequences.', exerciseId: 'EX-FOUND-006' },
  { id: 'LES-FOUND-007', title: 'Combining the letter rows', objective: 'Use broad letter coverage in words and phrases.' },
  { id: 'LES-FOUND-008', title: 'Spaces & word boundaries', objective: 'Enter spaces consistently and preserve word boundaries.', exerciseId: 'EX-FOUND-008' },
  { id: 'LES-FOUND-009', title: 'Common words & patterns', objective: 'Build fluency in frequent words without memorising one passage.', exerciseId: 'EX-FOUND-009' },
  { id: 'LES-FOUND-010', title: 'Short sentences', objective: 'Apply letters and spaces in coherent sentences.', exerciseId: 'EX-FOUND-010' },
  { id: 'LES-FOUND-011', title: 'Correcting mistakes', objective: 'Understand how corrections affect first-attempt vs final accuracy.', exerciseId: 'EX-FOUND-011' },
  { id: 'LES-FOUND-012', title: 'Your first progress review', objective: 'Read separate speed, accuracy and confidence measures — no single score.' },
];
