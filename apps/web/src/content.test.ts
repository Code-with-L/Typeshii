/**
 * Content integrity checks (TS-CONTENT-001 §11 automated validation subset):
 * unique IDs, resolvable canonical skill references, lesson→exercise wiring,
 * well-formed knowledge questions. Human editorial review still applies.
 */
import { describe, expect, it } from 'vitest';
import {
  ALL_TASKS,
  FOUNDATION_LESSONS,
  taskById,
} from './content';

/** Canonical v1 skill catalogue (SKILL_CATALOGUE_V1.md). */
const SKILL_IDS = new Set([
  'TS-SK-ACC-001', 'TS-SK-ACC-002', 'TS-SK-ACC-003', 'TS-SK-ACC-004', 'TS-SK-ACC-005',
  'TS-SK-FLU-001', 'TS-SK-FLU-002', 'TS-SK-FLU-003',
  'TS-SK-RHY-001', 'TS-SK-RHY-002',
  'TS-SK-KBD-001', 'TS-SK-KBD-002', 'TS-SK-KBD-003', 'TS-SK-KBD-004', 'TS-SK-KBD-005',
  'TS-SK-DOM-001', 'TS-SK-DOM-002', 'TS-SK-DOM-003', 'TS-SK-DOM-004', 'TS-SK-DOM-005',
  'TS-SK-END-001', 'TS-SK-TRN-001', 'TS-SK-RET-001',
]);

describe('content integrity', () => {
  it('task IDs are unique and every skill target resolves to the catalogue', () => {
    const ids = ALL_TASKS.map((t) => t.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const task of ALL_TASKS) {
      expect(task.targetText.trim().length).toBeGreaterThan(0);
      expect(task.skillTargets.length).toBeGreaterThan(0);
      for (const skill of task.skillTargets) {
        expect(SKILL_IDS.has(skill), `${task.id} → ${skill}`).toBe(true);
      }
      expect(task.provenance.source).toContain('Original TypeShii');
    }
  });

  it('diagnostic tasks carry a minimum-sample threshold', () => {
    for (const task of ALL_TASKS.filter((t) => t.kind === 'diagnostic')) {
      expect(task.minActiveDurationMs).toBeGreaterThan(0);
    }
  });

  it('all 12 Foundations lessons exist with objectives and instruction', () => {
    expect(FOUNDATION_LESSONS).toHaveLength(12);
    for (const lesson of FOUNDATION_LESSONS) {
      expect(lesson.objective.trim().length).toBeGreaterThan(0);
      expect(lesson.instruction.trim().length).toBeGreaterThan(40);
      expect(lesson.concepts.length).toBeGreaterThan(0);
    }
    const ids = FOUNDATION_LESSONS.map((l) => l.id);
    expect(new Set(ids).size).toBe(12);
  });

  it('every lesson exercise reference resolves; guided ≠ check text', () => {
    for (const lesson of FOUNDATION_LESSONS) {
      if (lesson.guidedExerciseId) {
        expect(taskById(lesson.guidedExerciseId), lesson.id).toBeDefined();
      }
      if (lesson.checkExerciseId) {
        expect(taskById(lesson.checkExerciseId), lesson.id).toBeDefined();
      }
      if (lesson.guidedExerciseId && lesson.checkExerciseId) {
        const guided = taskById(lesson.guidedExerciseId)!;
        const check = taskById(lesson.checkExerciseId)!;
        expect(check.targetText).not.toBe(guided.targetText);
      }
    }
  });

  it('knowledge questions are well-formed with exactly one correct option', () => {
    for (const lesson of FOUNDATION_LESSONS) {
      if (!lesson.checkQuestions) continue;
      expect(lesson.checkQuestions.length).toBeGreaterThanOrEqual(2);
      for (const q of lesson.checkQuestions) {
        expect(q.prompt.trim().length).toBeGreaterThan(0);
        expect(q.options.length).toBeGreaterThanOrEqual(2);
        expect(new Set(q.options).size).toBe(q.options.length);
        expect(q.answerIndex).toBeGreaterThanOrEqual(0);
        expect(q.answerIndex).toBeLessThan(q.options.length);
        expect(q.explanation.trim().length).toBeGreaterThan(0);
      }
    }
  });

  it('lessons 001/002 end in knowledge checks; 012 is the review lesson', () => {
    const byId = (id: string) => FOUNDATION_LESSONS.find((l) => l.id === id)!;
    expect(byId('LES-FOUND-001').checkQuestions?.length).toBeGreaterThan(0);
    expect(byId('LES-FOUND-002').checkQuestions?.length).toBeGreaterThan(0);
    expect(byId('LES-FOUND-012').isReview).toBe(true);
    for (const n of [3, 4, 5, 6, 7, 8, 9, 10, 11]) {
      const lesson = byId(`LES-FOUND-${String(n).padStart(3, '0')}`);
      expect(lesson.guidedExerciseId, lesson.id).toBeDefined();
      expect(lesson.checkExerciseId, lesson.id).toBeDefined();
    }
  });

  it('no lesson copy claims finger/posture observation', () => {
    const forbidden = [/we (detected|observed|saw) your finger/i, /your fingers are (wrong|incorrect)/i, /posture (is|was) (wrong|incorrect|poor)/i];
    for (const lesson of FOUNDATION_LESSONS) {
      const text = `${lesson.instruction} ${lesson.demonstration}`;
      for (const pattern of forbidden) {
        expect(pattern.test(text), lesson.id).toBe(false);
      }
    }
  });
});
