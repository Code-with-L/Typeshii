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
    id: 'EX-QUICK-01',
    version: 1,
    title: 'Quick test: focused minds',
    summary: 'A short general-English passage for the dashboard quick test.',
    targetText: 'Great ideas come from focused minds, and focused minds type without hesitation.',
    skillTargets: ['TS-SK-FLU-001', 'TS-SK-ACC-001'],
    domain: 'general',
    comparisonMode: 'prose',
    estimatedSeconds: 15,
  }),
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
  // Independent-practice variants used as lesson checks (Phase 3). Each is a
  // fresh instance of the same skill at comparable difficulty — never the
  // guided text repeated, so the check measures the skill, not memory.
  practice({
    id: 'EX-FOUND-003B',
    version: 1,
    title: 'Independent: first home-row keys',
    summary: 'A fresh home-row pattern without prompts. Same small key set, new order.',
    targetText: 'k d f j a l s d k f j s a d l k j f d s',
    skillTargets: ['TS-SK-KBD-001', 'TS-SK-ACC-001'],
    domain: 'foundations',
    comparisonMode: 'exact',
    estimatedSeconds: 20,
    lessonId: 'LES-FOUND-003',
  }),
  practice({
    id: 'EX-FOUND-004',
    version: 1,
    title: 'Home-row words',
    summary: 'Real words using only home-row letters, so transitions — not just keys — get practised.',
    targetText: 'glad flag salad glass flask falls glad salad',
    skillTargets: ['TS-SK-KBD-001', 'TS-SK-FLU-003'],
    domain: 'foundations',
    comparisonMode: 'exact',
    estimatedSeconds: 20,
    lessonId: 'LES-FOUND-004',
  }),
  practice({
    id: 'EX-FOUND-004B',
    version: 1,
    title: 'Independent: home-row words',
    summary: 'Another home-row word set in a new order.',
    targetText: 'sag flag glass salad falls flask glad',
    skillTargets: ['TS-SK-KBD-001', 'TS-SK-FLU-003'],
    domain: 'foundations',
    comparisonMode: 'exact',
    estimatedSeconds: 20,
    lessonId: 'LES-FOUND-004',
  }),
  practice({
    id: 'EX-FOUND-005B',
    version: 1,
    title: 'Independent: upper-row words',
    summary: 'Fresh upper-row words, independently typed.',
    targetText: 'you try right quiet power write your report with effort',
    skillTargets: ['TS-SK-KBD-002', 'TS-SK-ACC-001'],
    domain: 'foundations',
    comparisonMode: 'exact',
    estimatedSeconds: 25,
    lessonId: 'LES-FOUND-005',
  }),
  practice({
    id: 'EX-FOUND-006B',
    version: 1,
    title: 'Independent: lower-row words',
    summary: 'A second lower-row set, without the guided examples.',
    targetText: 'busy jazz voyage vivid zoom value',
    skillTargets: ['TS-SK-KBD-003', 'TS-SK-ACC-001'],
    domain: 'foundations',
    comparisonMode: 'exact',
    estimatedSeconds: 20,
    lessonId: 'LES-FOUND-006',
  }),
  practice({
    id: 'EX-FOUND-007',
    version: 1,
    title: 'Combining every row',
    summary: 'One sentence using letters from all three rows — the rows stop being separate exercises.',
    targetText: 'we can type every letter with care and quiet confidence',
    skillTargets: ['TS-SK-ACC-001', 'TS-SK-FLU-002'],
    domain: 'foundations',
    comparisonMode: 'exact',
    estimatedSeconds: 25,
    lessonId: 'LES-FOUND-007',
  }),
  practice({
    id: 'EX-FOUND-007B',
    version: 1,
    title: 'Independent: mixed rows',
    summary: 'Mixed-row sentence, typed independently.',
    targetText: 'a quick expert can move between every row without losing rhythm',
    skillTargets: ['TS-SK-ACC-001', 'TS-SK-FLU-002'],
    domain: 'foundations',
    comparisonMode: 'exact',
    estimatedSeconds: 25,
    lessonId: 'LES-FOUND-007',
  }),
  practice({
    id: 'EX-FOUND-008B',
    version: 1,
    title: 'Independent: spaces & boundaries',
    summary: 'Fresh boundaries to place deliberately, one space at a time.',
    targetText: 'one space after each word keeps the whole sentence readable and clear',
    skillTargets: ['TS-SK-ACC-002', 'TS-SK-ACC-005'],
    domain: 'foundations',
    comparisonMode: 'exact',
    estimatedSeconds: 25,
    lessonId: 'LES-FOUND-008',
  }),
  practice({
    id: 'EX-FOUND-009B',
    version: 1,
    title: 'Independent: common words',
    summary: 'Common words in a new order — fluency without memorising a list.',
    targetText: 'people at work take time to get the right words in the right order',
    skillTargets: ['TS-SK-FLU-002', 'TS-SK-FLU-003'],
    domain: 'foundations',
    comparisonMode: 'exact',
    estimatedSeconds: 25,
    lessonId: 'LES-FOUND-009',
  }),
  practice({
    id: 'EX-FOUND-010B',
    version: 1,
    title: 'Independent: short sentences',
    summary: 'Unfamiliar short sentences, typed without guidance.',
    targetText: 'short sentences help new typists build steady accuracy step by step',
    skillTargets: ['TS-SK-FLU-001', 'TS-SK-ACC-001'],
    domain: 'foundations',
    comparisonMode: 'exact',
    estimatedSeconds: 25,
    lessonId: 'LES-FOUND-010',
  }),
  practice({
    id: 'EX-FOUND-011B',
    version: 1,
    title: 'Independent: correcting mistakes',
    summary: 'Type naturally. If you make an error, choose whether to correct it — both choices are measured honestly.',
    targetText: 'correcting a mistake is part of typing; your final text shows the recovery you made',
    skillTargets: ['TS-SK-ACC-001', 'TS-SK-ACC-005'],
    domain: 'foundations',
    comparisonMode: 'prose',
    estimatedSeconds: 30,
    lessonId: 'LES-FOUND-011',
  }),
];

export const ALL_TASKS: ContentTask[] = [...DIAGNOSTIC_TASKS, ...PRACTICE_TASKS];

export function taskById(id: string): ContentTask | undefined {
  return ALL_TASKS.find((t) => t.id === id);
}

/**
 * The twelve Foundations lessons (FOUNDATIONS_LESSON_BLUEPRINTS), Phase 3.
 * Shared lesson contract: objective → instruction → demonstration → guided
 * practice → independent check → feedback → next step. Lessons 001/002 use
 * knowledge checks (there is nothing meaningful to time yet); 012 is a
 * guided review of the learner's own results. Finger guidance is taught as
 * convention — never presented as observed (TS-D-007).
 */
export interface LessonQuestion {
  prompt: string;
  options: string[];
  answerIndex: number;
  explanation: string;
}

export interface FoundationLesson {
  id: string;
  title: string;
  objective: string;
  concepts: string[];
  instruction: string;
  demonstration: string;
  /** Show the US QWERTY guidance keyboard during instruction. */
  keyboardDemo?: boolean;
  guidedExerciseId?: string;
  checkExerciseId?: string;
  checkQuestions?: LessonQuestion[];
  /** Special review lesson (reads the learner's latest result). */
  isReview?: boolean;
}

export const FOUNDATION_LESSONS: FoundationLesson[] = [
  {
    id: 'LES-FOUND-001',
    title: 'Understanding the keyboard',
    objective: 'Recognise the main keyboard regions and that layouts differ.',
    concepts: ['Letter area', 'Number row', 'Modifiers (Shift, Ctrl, Alt)', 'Punctuation & symbol keys', 'Layout variation'],
    instruction:
      'A keyboard is organised into regions with different jobs. The letter area holds A–Z, the number row holds digits and shifted symbols, and modifier keys like Shift change what other keys produce. The same physical keyboard can generate different characters under a different operating-system layout — TypeShii measures the text you actually produce, so your layout choice affects guidance, never correctness.',
    demonstration:
      'Use the guidance keyboard below: the middle rows are letter keys, the top row is numbers and symbols, and the wide bottom keys are Shift and Space. In practice tasks the next expected key is highlighted — that is a teaching aid, not a measurement of your hands.',
    keyboardDemo: true,
    checkQuestions: [
      {
        prompt: 'Which region contains the letters A to Z on a US QWERTY keyboard?',
        options: ['The number row', 'The letter area', 'The navigation cluster'],
        answerIndex: 1,
        explanation: 'Letters live in the three main letter rows. The number row is for digits and shifted symbols.',
      },
      {
        prompt: 'What does the Shift key do?',
        options: ['Deletes text', 'Changes case and symbols for other keys', 'Moves the caret to the end'],
        answerIndex: 1,
        explanation: 'Shift is a modifier: held with another key it produces capitals and shifted symbols such as ! or ?.',
      },
      {
        prompt: 'Two people use the same physical keyboard but different OS layouts. What differs for TypeShii?',
        options: ['Nothing — keyboards are universal', 'The characters a key press generates can differ', 'Only the colour of the keys'],
        answerIndex: 1,
        explanation: 'Physical position and generated character are different things. TypeShii scores the generated text and treats layout diagrams as guidance.',
      },
    ],
  },
  {
    id: 'LES-FOUND-002',
    title: 'Finding the home position',
    objective: 'Understand the F/J anchors and home row as a reference point — guidance, not something the browser can observe.',
    concepts: ['Home row', 'F and J tactile bumps', 'Return-to-home concept', 'Guidance vs observation'],
    instruction:
      'Conventional touch typing rests fingers on the home row: left index finger finds F, right index finger finds J — the two keys with small tactile bumps on many keyboards. Between reaches, fingers return to this row, giving every movement a known starting point. This is a recommended technique to learn, presented as guidance. A web browser receives characters and timing; it cannot see your hands, fingers, posture or gaze, and TypeShii never claims otherwise.',
    demonstration:
      'On the guidance keyboard below, F (left middle) and J (right middle) are marked with a dot — the conventional anchor keys. Try locating them on your own keyboard by feel before the next lesson.',
    keyboardDemo: true,
    checkQuestions: [
      {
        prompt: 'Why do F and J have small bumps on many keyboards?',
        options: ['Decoration', 'So fingers can find the home position by touch', 'To make them louder'],
        answerIndex: 1,
        explanation: 'The bumps are tactile landmarks for the left and right index fingers in the home position.',
      },
      {
        prompt: 'Can TypeShii tell from typing whether you used the recommended finger?',
        options: ['Yes, from the key code', 'No — browser events show text and timing, not fingers', 'Yes, if you type fast enough'],
        answerIndex: 1,
        explanation: 'Keyboard events carry key meaning/position and timing, never which finger pressed. Finger guidance is instructional, not observed.',
      },
      {
        prompt: 'What is the home row for, in conventional technique?',
        options: ['A place to rest between reaches and return to', 'The fastest row, always', 'Only for the letter E'],
        answerIndex: 0,
        explanation: 'Home row is the repeatable starting reference each reach departs from and returns to.',
      },
    ],
  },
  {
    id: 'LES-FOUND-003',
    title: 'First home-row keys',
    objective: 'Enter a small home-row set accurately.',
    concepts: ['Home-row keys A S D F G H J K L', 'Small sets first', 'Accuracy before speed'],
    instruction:
      'Start small: a few home-row keys typed accurately beat the whole alphabet typed carelessly. Conventional assignment places A/S/D/F under the left fingers and J/K/L under the right, with G/H reached by index fingers. Follow the guidance keyboard if it helps, disable it if it distracts — hints are yours to control. There is no speed threshold in this lesson.',
    demonstration:
      'Guided practice below uses isolated keys, then short patterns, then varied sequences. The check afterwards uses a new order of the same keys.',
    guidedExerciseId: 'EX-FOUND-003',
    checkExerciseId: 'EX-FOUND-003B',
  },
  {
    id: 'LES-FOUND-004',
    title: 'Building home-row patterns',
    objective: 'Combine keys into short sequences with controlled transitions.',
    concepts: ['Transitions matter', 'Short sequences', 'Varied order'],
    instruction:
      'Fluent typing is mostly transitions: the move between one key and the next. Knowing where keys are is only half the skill — the other half is moving between them without hesitation or error. This lesson practises home-row keys inside real short words, in varied orders, so the patterns transfer to text instead of a single memorised drill.',
    demonstration:
      'Guided practice uses home-row words such as “glad” and “flask”. The independent check shuffles a fresh set.',
    guidedExerciseId: 'EX-FOUND-004',
    checkExerciseId: 'EX-FOUND-004B',
  },
  {
    id: 'LES-FOUND-005',
    title: 'Reaching to the upper row',
    objective: 'Practise upper-row coverage while staying controlled.',
    concepts: ['Upper-row reaches', 'Controlled movement', 'Return to home row'],
    instruction:
      'Upper-row letters (Q W E R T Y U I O P) are reached from the home row and return again. Keep the movement small and deliberate at first: accuracy on the target key matters more than covering the whole row quickly. If a word goes wrong, slow down for that word rather than pushing through.',
    demonstration:
      'Guided words mix new upper-row letters with home-row keys you already know. The check uses different words with the same coverage.',
    guidedExerciseId: 'EX-FOUND-005',
    checkExerciseId: 'EX-FOUND-005B',
  },
  {
    id: 'LES-FOUND-006',
    title: 'Reaching to the lower row',
    objective: 'Practise lower-row coverage in words and short sequences.',
    concepts: ['Lower-row reaches', 'Z X C V B N M', 'Controlled movement'],
    instruction:
      'Lower-row letters (Z X C V B N M) sit below the home row, mostly for the index and middle fingers. They appear less often in English, which is exactly why deliberate practice helps: unfamiliar reaches are where hesitation and wrong-row errors happen. Short words keep the focus on the reach itself.',
    demonstration:
      'Guided practice works through lower-row words such as “vivid” and “zoom”. The check is a fresh set in a new order.',
    guidedExerciseId: 'EX-FOUND-006',
    checkExerciseId: 'EX-FOUND-006B',
  },
  {
    id: 'LES-FOUND-007',
    title: 'Combining the letter rows',
    objective: 'Use broad letter coverage in words and phrases.',
    concepts: ['All letter rows', 'Mixed reaches', 'Short phrases'],
    instruction:
      'Isolated rows are training wheels. Real typing mixes every row in one word and one breath. This lesson combines home, upper and lower rows in a single sentence so reaches become automatic transitions rather than separate exercises. Read for accuracy first; fluency follows.',
    demonstration:
      'One guided sentence uses the full alphabet area. The check is a different mixed-row sentence.',
    guidedExerciseId: 'EX-FOUND-007',
    checkExerciseId: 'EX-FOUND-007B',
  },
  {
    id: 'LES-FOUND-008',
    title: 'Spaces & word boundaries',
    objective: 'Enter spaces consistently and preserve word boundaries.',
    concepts: ['Spaces are text', 'Word boundaries', 'Rhythm: word–space–word'],
    instruction:
      'Spaces are real characters in TypeShii’s counting — and in your reader’s experience. Missing or doubled spaces are boundary errors, distinct from letter errors, and they make otherwise correct words wrong. Build the rhythm deliberately: finish the word, one space, start the next word.',
    demonstration:
      'Guided practice is one flowing sentence where every boundary counts. The check uses a new sentence with the same demand.',
    guidedExerciseId: 'EX-FOUND-008',
    checkExerciseId: 'EX-FOUND-008B',
  },
  {
    id: 'LES-FOUND-009',
    title: 'Common words & patterns',
    objective: 'Build fluency in frequent words without memorising one passage.',
    concepts: ['Frequent words', 'Common transitions', 'Varied order'],
    instruction:
      'A large share of everyday text is frequent words in familiar patterns. Practising those patterns builds fluency — but only if the order varies, otherwise you memorise a passage instead of learning the words. Expect shuffled sets followed by sentences, mimicking how the skill will be used.',
    demonstration:
      'Guided practice shuffles common words into a sentence. The check reshuffles a comparable set.',
    guidedExerciseId: 'EX-FOUND-009',
    checkExerciseId: 'EX-FOUND-009B',
  },
  {
    id: 'LES-FOUND-010',
    title: 'Short sentences',
    objective: 'Apply letters and spaces in coherent sentences.',
    concepts: ['Continuous text', 'Sentence control', 'Accuracy in context'],
    instruction:
      'Continuous text is the real test: letters, spaces and word patterns must hold together while you think about meaning. Sentences here are short and neutral on purpose — the task measures typing, not reading comprehension or vocabulary. Use the independent check to see whether accuracy survives without prompts.',
    demonstration:
      'Guided sentences come first, then an unfamiliar sentence set as the check.',
    guidedExerciseId: 'EX-FOUND-010',
    checkExerciseId: 'EX-FOUND-010B',
  },
  {
    id: 'LES-FOUND-011',
    title: 'Correcting mistakes',
    objective: 'Understand how corrections affect first-attempt vs final accuracy.',
    concepts: ['First-attempt accuracy', 'Final accuracy', 'Corrected errors', 'Backspace is not an insertion'],
    instruction:
      'TypeShii reports two accuracies because they answer two questions. First-attempt accuracy records your first character at each position — a later correction does not erase it. Final accuracy judges the text you leave behind. Deleting with Backspace removes characters but adds none; the replacement character you type counts as activity. Correcting mistakes is good, professional typing — this lesson makes the trade-off visible instead of punishing it.',
    demonstration:
      'In the guided passage, correct naturally with Backspace and watch both accuracies in your result. The check passage is yours to handle your preferred way.',
    guidedExerciseId: 'EX-FOUND-011',
    checkExerciseId: 'EX-FOUND-011B',
  },
  {
    id: 'LES-FOUND-012',
    title: 'Your first progress review',
    objective: 'Read separate speed, accuracy and confidence measures — no single score.',
    concepts: ['Speed ≠ accuracy ≠ completion', 'Samples, not labels', 'One test ≠ mastery'],
    instruction:
      'You now have evidence, not a verdict. A short test is a sample taken under specific conditions: its passage, length and familiarity all matter, and a single high score never establishes mastery. Read your latest result the way TypeShii computes it — raw speed, net speed, first-attempt accuracy, final accuracy and completion as separate facts, with sample size stated. Then choose one concrete next action.',
    demonstration:
      'The review step below shows your latest session (or a clearly-labelled example if you have none yet). Try explaining, in your own words, why raw and net differ for that session.',
    isReview: true,
  },
];
