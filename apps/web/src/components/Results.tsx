/**
 * Session result screen. Speed, accuracy and completion stay separate
 * (TS-D-005) — there is no composite score. Every number carries its task
 * context and measurement version underneath.
 */
import type { MeasurementResult } from '@typeshii/engine';
import type { ContentTask } from '../content';
import { fmtDuration, fmtInt, fmtPercent, fmtWpm } from '../format';
import { recommendNext } from '../recommend';

interface Props {
  result: MeasurementResult;
  task: ContentTask;
  allTasks: ContentTask[];
  onRetry: (task: ContentTask) => void;
  onOpenTask: (task: ContentTask) => void;
  onHome: () => void;
}

function flagExplanation(flag: string): string | null {
  switch (flag) {
    case 'paste_excluded_from_keyboard_speed':
      return 'Pasted text was detected: it is excluded from keyboard-entry speed and this result is marked non-comparable.';
    case 'paste_attempt_blocked':
      return 'A paste attempt was blocked by this task\u2019s policy (nothing was inserted).';
    case 'paste_attempted_blocked_policy':
      return 'Paste reached the text despite the blocked policy; the result is marked non-comparable.';
    case 'metadata_degraded':
      return 'Some browser input metadata was unavailable; scoring used the actual text buffer (the reliable source).';
    case 'alignment_degraded_positional':
      return 'The text was too large for exact alignment, so a positional comparison was used and this result is marked measurement_degraded.';
    case 'first_attempt_unavailable_nonsequential_edit':
      return 'A mid-text edit made first-attempt attribution unreliable, so first-attempt accuracy is unavailable for this session.';
    case 'first_attempt_unavailable_free_edit':
      return 'Free-editing tasks do not produce a comparable first-attempt score.';
    case 'paused_focus_lost':
      return 'Focus left the typing surface, so the session paused (paused time is excluded from active time).';
    case 'paused_visibility_hidden':
      return 'The page was hidden, so the session paused (hidden time is excluded).';
    case 'paused_explicit':
      return 'You paused this session; paused time is excluded from active time.';
    case 'transaction_out_of_range':
      return 'An input operation could not be reconciled with the text buffer and was rejected.';
    default:
      return null;
  }
}

export function Results({ result, task, allTasks, onRetry, onOpenTask, onHome }: Props) {
  const recommendation = recommendNext(result, allTasks);
  const explanations = result.flags
    .map((f) => flagExplanation(f))
    .filter((x): x is string => x !== null);

  return (
    <section className="results" aria-label="Session results">
      <p className="eyebrow">Result · {task.title}</p>
      <h2>Your numbers, separately</h2>
      <p className="muted">
        Speed, accuracy and completion answer different questions, so TypeShii
        never blends them into one score. ‘—’ means the value is undefined for
        this sample (for example, no active time), not literally zero.
      </p>

      {result.validity === 'insufficient_sample' && (
        <p className="notice notice-warn" role="status">
          <strong>Insufficient sample.</strong> This attempt is too short to
          compare with other sessions. It is kept in your local history for
          reference, but it is not treated as a measure of your ability.
        </p>
      )}
      {result.comparability === 'non_comparable' && (
        <p className="notice notice-warn" role="status">
          <strong>Non-comparable result.</strong> Something about how this
          text was entered (for example paste) means these speeds should not
          be compared with ordinary keyboard-entry sessions.
        </p>
      )}
      {explanations.map((text) => (
        <p className="notice" key={text} role="status">
          {text}
        </p>
      ))}

      <div className="result-grid">
        <div className="result-card result-card-primary">
          <span className="result-label">Raw speed</span>
          <span className="result-value">{fmtWpm(result.rawWpm)}<small> wpm</small></span>
          <span className="result-note">All committed typing, mistakes included</span>
        </div>
        <div className="result-card result-card-primary">
          <span className="result-label">Net speed</span>
          <span className="result-value">{fmtWpm(result.netWpm)}<small> wpm</small></span>
          <span className="result-note">Correct final text only</span>
        </div>
        <div className="result-card">
          <span className="result-label">First-attempt accuracy</span>
          <span className="result-value">{fmtPercent(result.firstAttemptAccuracy)}</span>
          <span className="result-note">
            {result.firstAttempt.available
              ? `${fmtInt(result.firstAttempt.correctPositions)} of ${fmtInt(result.firstAttempt.attemptedPositions)} first tries correct`
              : 'Unavailable for this editing pattern'}
          </span>
        </div>
        <div className="result-card">
          <span className="result-label">Final accuracy</span>
          <span className="result-value">{fmtPercent(result.finalAccuracy)}</span>
          <span className="result-note">Of the final text you left</span>
        </div>
        <div className="result-card">
          <span className="result-label">Completion</span>
          <span className="result-value">{fmtPercent(result.completion)}</span>
          <span className="result-note">
            {fmtInt(result.correctFinalGraphemes)} of {fmtInt(result.targetGraphemes)} target characters correct
          </span>
        </div>
        <div className="result-card">
          <span className="result-label">Active time</span>
          <span className="result-value">{fmtDuration(result.activeDurationMs)}</span>
          <span className="result-note">
            Wall {fmtDuration(result.wallDurationMs)} · pauses {fmtDuration(result.pausedDurationMs)} excluded
          </span>
        </div>
        <div className="result-card">
          <span className="result-label">Char rates</span>
          <span className="result-value result-value-small">
            {fmtWpm(result.rawCpm)} / {fmtWpm(result.netCpm)}<small> cpm</small>
          </span>
          <span className="result-note">Raw / net characters per minute</span>
        </div>
        <div className="result-card">
          <span className="result-label">Corrections</span>
          <span className="result-value">
            {result.errors.correctedErrors === null ? '—' : fmtInt(result.errors.correctedErrors)}
          </span>
          <span className="result-note">
            {fmtInt(result.errors.editedOutGraphemes)} characters edited out ·{' '}
            {fmtInt(result.errors.substitutions)} final substitutions
          </span>
        </div>
      </div>

      {result.timing.medianIntervalMs !== null && result.timing.coefficientOfVariation !== null && (
        <p className="notice" role="status">
          Timing: median interval between keystrokes{' '}
          {Math.round(result.timing.medianIntervalMs)} ms across{' '}
          {fmtInt(result.timing.rhythmIntervalCount)} intervals (variation{' '}
          {(result.timing.coefficientOfVariation * 100).toFixed(0)}%). Descriptive
          only — a rhythm pattern, not a judgement and not a diagnosis.
        </p>
      )}

      <div className="recommendation">
        <h3>Suggested next step</h3>
        <p>
          <strong>{recommendation.title}:</strong> {recommendation.rationale}
        </p>
        <div className="button-row">
          <button type="button" className="btn btn-primary" onClick={() => onOpenTask(recommendation.task)}>
            Start: {recommendation.task.title}
          </button>
          <button type="button" className="btn btn-ghost" onClick={() => onRetry(task)}>
            Retry this task
          </button>
          <button type="button" className="btn btn-ghost" onClick={onHome}>
            Back home
          </button>
        </div>
        <p className="muted small">
          Suggestions are starting points you can ignore or change. The full
          evidence-based skill model arrives in a later phase.
        </p>
      </div>

      <details className="tech-details">
        <summary>Measurement details (versions &amp; counts)</summary>
        <dl className="tech-list">
          <div><dt>Measurement policy</dt><dd>{result.measurementPolicyVersion}</dd></div>
          <div><dt>Segmentation</dt><dd>{result.segmentationVersion}</dd></div>
          <div><dt>Comparison</dt><dd>{result.comparisonMode} · {result.comparisonNormalisation}</dd></div>
          <div><dt>Task</dt><dd>{result.taskId} v{result.taskVersion ?? '—'}</dd></div>
          <div><dt>Inserted (keyboard)</dt><dd>{fmtInt(result.insertedGraphemes)} graphemes</dd></div>
          <div><dt>Pasted</dt><dd>{fmtInt(result.pasteInsertedGraphemes)} graphemes (excluded from speed)</dd></div>
          <div><dt>Final substitutions / insertions / omissions</dt><dd>{result.errors.substitutions} / {result.errors.insertions} / {result.errors.deletions}</dd></div>
          <div><dt>Idle time excluded (5s cap)</dt><dd>{fmtDuration(result.idleExcludedDurationMs)}</dd></div>
          <div><dt>Provenance</dt><dd>{task.provenance.source} {task.provenance.licence} {task.provenance.reviewStatus}</dd></div>
        </dl>
      </details>
    </section>
  );
}
