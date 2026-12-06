/**
 * Deterministic final-text alignment (TS-ENGINE-001 §15.1).
 *
 * The final learner grapheme sequence is aligned against the target with an
 * edit-distance (Levenshtein) alignment. Costs: match 0, substitution 1,
 * deletion 1, insertion 1. Ties are broken by the fixed priority
 * match > substitution > deletion > insertion, so the same input always
 * produces the same alignment in every implementation.
 *
 * This runs once at completion (never per keystroke). For very large
 * inputs the O(n·m) table is guarded: beyond MAX_ALIGNMENT_CELLS cells a
 * positional alignment is used and flagged `degraded` by the caller.
 * TypeShii v1 passages are short enough that this guard should never trip;
 * it exists so a pathological paste cannot freeze the browser.
 */

export type AlignmentStepKind =
  | 'match'
  | 'substitution'
  | 'deletion'
  | 'insertion';

export interface AlignmentStep {
  kind: AlignmentStepKind;
  targetIndex: number | null;
  finalIndex: number | null;
}

export interface AlignmentResult {
  steps: AlignmentStep[];
  /** Final graphemes aligned as exact matches to target positions. */
  correctFinalGraphemes: number;
  substitutions: number;
  insertions: number;
  deletions: number;
  /** targetIndex → final grapheme aligned to it (match or substitution). */
  finalByTargetIndex: Map<number, string>;
  /** True when the positional fallback was used instead of edit-distance. */
  degraded: boolean;
}

export const MAX_ALIGNMENT_CELLS = 2_500_000;

function positionalAlign(target: string[], final: string[]): AlignmentResult {
  const steps: AlignmentStep[] = [];
  const finalByTargetIndex = new Map<number, string>();
  let correct = 0;
  let substitutions = 0;
  let insertions = 0;
  let deletions = 0;
  const shared = Math.min(target.length, final.length);
  for (let i = 0; i < shared; i++) {
    const isMatch = target[i] === final[i];
    steps.push({
      kind: isMatch ? 'match' : 'substitution',
      targetIndex: i,
      finalIndex: i,
    });
    finalByTargetIndex.set(i, final[i]!);
    if (isMatch) correct++;
    else substitutions++;
  }
  for (let i = shared; i < target.length; i++) {
    steps.push({ kind: 'deletion', targetIndex: i, finalIndex: null });
    deletions++;
  }
  for (let i = shared; i < final.length; i++) {
    steps.push({ kind: 'insertion', targetIndex: null, finalIndex: i });
    insertions++;
  }
  return {
    steps,
    correctFinalGraphemes: correct,
    substitutions,
    insertions,
    deletions,
    finalByTargetIndex,
    degraded: true,
  };
}

/**
 * Align `final` graphemes to `target` graphemes deterministically.
 * Sequences are expected already comparison-prepared (see graphemes.ts).
 */
export function alignSequences(target: string[], final: string[]): AlignmentResult {
  const n = target.length;
  const m = final.length;

  if ((n + 1) * (m + 1) > MAX_ALIGNMENT_CELLS) {
    return positionalAlign(target, final);
  }

  // dp[i][j] = cost of aligning target[0..i) with final[0..j).
  const dp: number[][] = Array.from({ length: n + 1 }, (_, i) => {
    const row = new Array<number>(m + 1).fill(0);
    row[0] = i;
    return row;
  });
  for (let j = 0; j <= m; j++) dp[0]![j] = j;

  for (let i = 1; i <= n; i++) {
    for (let j = 1; j <= m; j++) {
      const substitutionCost = target[i - 1] === final[j - 1] ? 0 : 1;
      dp[i]![j] = Math.min(
        dp[i - 1]![j - 1]! + substitutionCost, // match / substitution
        dp[i - 1]![j]! + 1, // deletion (target grapheme omitted)
        dp[i]![j - 1]! + 1, // insertion (extra final grapheme)
      );
    }
  }

  // Backtrack with the fixed tie-break priority:
  // match > substitution > deletion > insertion.
  const reversed: AlignmentStep[] = [];
  const finalByTargetIndex = new Map<number, string>();
  let correct = 0;
  let substitutions = 0;
  let insertions = 0;
  let deletions = 0;

  let i = n;
  let j = m;
  while (i > 0 || j > 0) {
    const current = dp[i]![j]!;
    if (i > 0 && j > 0 && target[i - 1] === final[j - 1] && dp[i - 1]![j - 1]! === current) {
      reversed.push({ kind: 'match', targetIndex: i - 1, finalIndex: j - 1 });
      finalByTargetIndex.set(i - 1, final[j - 1]!);
      correct++;
      i--; j--;
    } else if (
      i > 0 && j > 0 &&
      dp[i - 1]![j - 1]! + 1 === current
    ) {
      reversed.push({ kind: 'substitution', targetIndex: i - 1, finalIndex: j - 1 });
      finalByTargetIndex.set(i - 1, final[j - 1]!);
      substitutions++;
      i--; j--;
    } else if (i > 0 && dp[i - 1]![j]! + 1 === current) {
      reversed.push({ kind: 'deletion', targetIndex: i - 1, finalIndex: null });
      deletions++;
      i--;
    } else if (j > 0 && dp[i]![j - 1]! + 1 === current) {
      reversed.push({ kind: 'insertion', targetIndex: null, finalIndex: j - 1 });
      insertions++;
      j--;
    } else {
      // Unreachable if dp is consistent; degrade to positional to stay safe.
      return positionalAlign(target, final);
    }
  }

  return {
    steps: reversed.reverse(),
    correctFinalGraphemes: correct,
    substitutions,
    insertions,
    deletions,
    finalByTargetIndex,
    degraded: false,
  };
}
