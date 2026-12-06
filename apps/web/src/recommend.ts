/**
 * Phase 2 explainable recommendation rules (provisional thresholds).
 *
 * These are deliberately humble: they react only to this session's engine
 * evidence, state why, and offer an alternative. They never use a WPM band
 * to place a learner, never label a person, and never create proficiency
 * from a single sample dressed up as certainty. The full skill-model
 * recommender (TS-LEARN-001 / CURRICULUM_PROGRESSION_RULES) lands in Phase 5;
 * thresholds here are marked provisional until pilot calibration (Phase 9).
 */
import type { MeasurementResult } from '@typeshii/engine';
import type { ContentTask } from './content';

export interface Recommendation {
  title: string;
  rationale: string;
  task: ContentTask;
}

export function recommendNext(
  result: MeasurementResult,
  tasks: ContentTask[],
): Recommendation {
  const byId = (id: string) => tasks.find((t) => t.id === id) ?? tasks[0]!;

  if (result.validity === 'insufficient_sample') {
    const same = tasks.find((t) => t.id === result.taskId);
    return {
      title: 'Take a longer sample',
      rationale:
        'This attempt was too short to compare fairly, so it is marked insufficient_sample rather than treated as ability. Type for a little longer next time.',
      task: same ?? byId('EX-GEN-PROSE-01'),
    };
  }

  if ((result.completion ?? 0) < 80) {
    return {
      title: 'Build the basics in Foundations',
      rationale:
        `You completed ${result.completion?.toFixed(0)}% of the target text correctly-positioned in this sample. Shorter controlled exercises will build the coverage underneath longer passages.`,
      task: byId('EX-FOUND-010'),
    };
  }

  const firstAtt = result.firstAttemptAccuracy;
  const finalAcc = result.finalAccuracy ?? 0;
  if (firstAtt !== null && firstAtt < finalAcc - 10 && (result.errors.correctedErrors ?? 0) >= 3) {
    return {
      title: 'Practise correcting deliberately',
      rationale: `Your final text was more accurate than your first attempts (${fmt(firstAtt)}% → ${fmt(result.finalAccuracy)}%), with ${result.errors.correctedErrors} corrected errors. That is good recovery — now work on making the first attempt right.`,
      task: byId('EX-FOUND-011'),
    };
  }

  if (firstAtt !== null && firstAtt < 90) {
    return {
      title: 'Accuracy-first practice',
      rationale: `First-attempt accuracy in this sample was ${fmt(firstAtt)}%. A focused accuracy exercise is suggested — speed work can follow once first attempts stabilise.`,
      task: byId('EX-FOUND-011'),
    };
  }

  if (finalAcc < 90) {
    return {
      title: 'Steady prose practice',
      rationale: `Final accuracy was ${fmt(result.finalAccuracy)}% in this sample. Short sentences keep attention on controlled, accurate input.`,
      task: byId('EX-FOUND-010'),
    };
  }

  return {
    title: 'Try unfamiliar text (Apply)',
    rationale:
      'Accuracy and completion were both strong in this sample. Unfamiliar prose checks whether the skill transfers beyond a passage you have just seen.',
    task: byId('EX-GEN-PROSE-01'),
  };
}

function fmt(v: number | null): string {
  return v === null ? '—' : `${v.toFixed(1)}%`;
}
