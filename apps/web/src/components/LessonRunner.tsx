/**
 * Foundations lesson runner (Phase 3, FOUNDATIONS_LESSON_BLUEPRINTS).
 *
 * Flow per lesson: objective & instruction → demonstration → guided
 * practice → independent check (fresh typing, or knowledge questions for
 * lessons 001/002, or a results review for 012) → feedback → completion.
 * Lesson completion is recorded separately from skill proficiency — typing
 * a check produces evidence; it does not award mastery (Phase 5 owns that).
 */
import { useMemo, useState } from 'react';
import type { MeasurementResult } from '@typeshii/engine';
import {
  FOUNDATION_LESSONS,
  taskById,
  type ContentTask,
  type FoundationLesson,
} from '../content';
import { fmtPercent, fmtWpm } from '../format';
import { recommendNext } from '../recommend';
import type { LessonProgressRecord, Prefs } from '../storage';
import { TypingWorkspace } from './TypingWorkspace';
import { VirtualKeyboard } from './VirtualKeyboard';

interface Props {
  lesson: FoundationLesson;
  prefs: Prefs;
  progress: Record<string, LessonProgressRecord>;
  latestResult: MeasurementResult | null;
  onExitToPractice: () => void;
  onOpenLesson: (lesson: FoundationLesson) => void;
  onOpenTask: (task: ContentTask) => void;
  onMarkComplete: (lessonId: string, evidence: string) => void;
}

type Step = 'instruction' | 'guided' | 'check' | 'complete';

export function LessonRunner({
  lesson,
  prefs,
  progress,
  latestResult,
  onExitToPractice,
  onOpenLesson,
  onOpenTask,
  onMarkComplete,
}: Props) {
  const guidedTask = lesson.guidedExerciseId ? taskById(lesson.guidedExerciseId) : undefined;
  const checkTask = lesson.checkExerciseId ? taskById(lesson.checkExerciseId) : undefined;
  const hasMcq = !!lesson.checkQuestions && lesson.checkQuestions.length > 0;

  const needsReview = lesson.isReview === true;
  const steps: Step[] = useMemo(() => {
    const list: Step[] = ['instruction'];
    if (guidedTask) list.push('guided');
    if (checkTask || hasMcq || needsReview) list.push('check');
    list.push('complete');
    return list;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lesson.id]);

  const [stepIndex, setStepIndex] = useState(0);
  const [attemptKey, setAttemptKey] = useState(0);
  const [guidedResult, setGuidedResult] = useState<MeasurementResult | null>(null);
  const [checkResult, setCheckResult] = useState<MeasurementResult | null>(null);
  const [mcqCorrect, setMcqCorrect] = useState(0);
  const [markedComplete, setMarkedComplete] = useState(
    () => progress[lesson.id] !== undefined,
  );

  const step = steps[Math.min(stepIndex, steps.length - 1)]!;
  const lessonIndex = FOUNDATION_LESSONS.findIndex((l) => l.id === lesson.id);
  const nextLesson = lessonIndex >= 0 && lessonIndex < FOUNDATION_LESSONS.length - 1
    ? FOUNDATION_LESSONS[lessonIndex + 1]
    : undefined;

  function advance() {
    setAttemptKey((k) => k + 1);
    setStepIndex((i) => Math.min(i + 1, steps.length - 1));
  }

  function evidenceSummary(): string {
    const parts: string[] = [];
    if (guidedResult) {
      parts.push(
        `Guided ${guidedResult.taskId}: net ${fmtWpm(guidedResult.netWpm)} wpm, first-attempt ${fmtPercent(guidedResult.firstAttemptAccuracy)}, final ${fmtPercent(guidedResult.finalAccuracy)}, completion ${fmtPercent(guidedResult.completion)}`,
      );
    }
    if (checkResult) {
      parts.push(
        `Check ${checkResult.taskId}: net ${fmtWpm(checkResult.netWpm)} wpm, first-attempt ${fmtPercent(checkResult.firstAttemptAccuracy)}, final ${fmtPercent(checkResult.finalAccuracy)}, completion ${fmtPercent(checkResult.completion)}`,
      );
    }
    if (hasMcq) parts.push(`Knowledge check: ${lesson.checkQuestions!.length} questions answered`);
    if (needsReview) parts.push('Progress review completed');
    return parts.join(' · ') || 'Lesson completed';
  }

  function handleMarkComplete() {
    onMarkComplete(lesson.id, evidenceSummary());
    setMarkedComplete(true);
  }

  return (
    <section className="lesson-runner" aria-label={`Lesson: ${lesson.title}`}>
      <div className="lesson-head">
        <div>
          <p className="eyebrow">
            Foundations · {lesson.id}
            {markedComplete ? ' · completed ✓' : ''}
          </p>
          <h1>{lesson.title}</h1>
          <p className="lede">{lesson.objective}</p>
        </div>
        <button type="button" className="btn btn-ghost" onClick={onExitToPractice}>
          ← All lessons
        </button>
      </div>

      <ol className="stepper" aria-label="Lesson steps">
        {steps.map((s, i) => (
          <li
            key={s}
            className={
              i === stepIndex ? 'stepper-item is-current' : i < stepIndex ? 'stepper-item is-done' : 'stepper-item'
            }
            aria-current={i === stepIndex ? 'step' : undefined}
          >
            {stepLabel(s)}
          </li>
        ))}
      </ol>

      {step === 'instruction' && (
        <div className="panel lesson-instruction">
          <h2>Instruction</h2>
          <ul className="concept-list">
            {lesson.concepts.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
          <p>{lesson.instruction}</p>
          <div className="demo-box">
            <h3>Demonstration</h3>
            <p>{lesson.demonstration}</p>
          </div>
          {lesson.keyboardDemo && <VirtualKeyboard nextChar={undefined} />}
          <div className="button-row">
            <button type="button" className="btn btn-primary btn-large" onClick={advance}>
              {guidedTask ? 'Start guided practice' : 'Go to check'}
            </button>
          </div>
        </div>
      )}

      {step === 'guided' && guidedTask && (
        <>
          {guidedResult === null ? (
            <TypingWorkspace
              key={`${guidedTask.id}-${attemptKey}`}
              task={guidedTask}
              prefs={prefs}
              onExit={() => setStepIndex(0)}
              onComplete={(result) => setGuidedResult(result)}
            />
          ) : (
            <TypingFeedback
              title="Guided practice complete"
              result={guidedResult}
              continueLabel="Continue to independent check"
              onContinue={advance}
              onRetry={() => {
                setGuidedResult(null);
                setAttemptKey((k) => k + 1);
              }}
            />
          )}
        </>
      )}

      {step === 'check' && checkTask && (
        <>
          {checkResult === null ? (
            <TypingWorkspace
              key={`${checkTask.id}-${attemptKey}`}
              task={checkTask}
              prefs={prefs}
              onExit={() => setStepIndex(guidedTask ? 1 : 0)}
              onComplete={(result) => setCheckResult(result)}
            />
          ) : (
            <TypingFeedback
              title="Independent check complete"
              result={checkResult}
              continueLabel="Finish lesson"
              onContinue={advance}
              onRetry={() => {
                setCheckResult(null);
                setAttemptKey((k) => k + 1);
              }}
            />
          )}
        </>
      )}

      {step === 'check' && hasMcq && (
        <McqCheck
          lesson={lesson}
          onDone={(correct) => {
            setMcqCorrect(correct);
            advance();
          }}
        />
      )}

      {step === 'check' && needsReview && (
        <ReviewStep
          latestResult={latestResult}
          onOpenTask={onOpenTask}
          onContinue={advance}
        />
      )}

      {step === 'complete' && (
        <div className="panel lesson-complete">
          <h2>Lesson complete ✓</h2>
          <p>
            <strong>Objective:</strong> {lesson.objective}
          </p>
          <p className="muted">
            Evidence gathered this time: {evidenceSummary()}
            {hasMcq ? ` (${mcqCorrect} questions eventually correct)` : ''}
          </p>
          <p className="muted">
            Completing a lesson is not the same as mastering its skill —
            proficiency is built from repeated evidence over time (Phase 5).
            You can redo this lesson any time.
          </p>
          <div className="button-row">
            {!markedComplete ? (
              <button type="button" className="btn btn-primary btn-large" onClick={handleMarkComplete}>
                Mark lesson complete
              </button>
            ) : (
              <span className="notice-inline" role="status">
                ✓ Recorded complete on this device
              </span>
            )}
            {nextLesson && (
              <button
                type="button"
                className="btn btn-ghost btn-large"
                onClick={() => onOpenLesson(nextLesson)}
              >
                Next: {nextLesson.title} →
              </button>
            )}
            <button type="button" className="btn btn-ghost btn-large" onClick={onExitToPractice}>
              Back to lessons
            </button>
          </div>
        </div>
      )}
    </section>
  );
}

function stepLabel(step: Step): string {
  switch (step) {
    case 'instruction':
      return 'Learn';
    case 'guided':
      return 'Guided practice';
    case 'check':
      return 'Check';
    case 'complete':
      return 'Complete';
  }
}

function TypingFeedback({
  title,
  result,
  continueLabel,
  onContinue,
  onRetry,
}: {
  title: string;
  result: MeasurementResult;
  continueLabel: string;
  onContinue: () => void;
  onRetry: () => void;
}) {
  return (
    <div className="panel lesson-feedback" role="status">
      <h2>{title}</h2>
      <p>
        Net <strong>{fmtWpm(result.netWpm)} wpm</strong> · Raw{' '}
        {fmtWpm(result.rawWpm)} wpm · First-attempt{' '}
        {fmtPercent(result.firstAttemptAccuracy)} · Final{' '}
        {fmtPercent(result.finalAccuracy)} · Completion{' '}
        {fmtPercent(result.completion)}
      </p>
      <p className="muted">
        {result.errors.correctedErrors !== null
          ? `${result.errors.correctedErrors} first-attempt error(s) corrected along the way. `
          : ''}
        {result.validity === 'insufficient_sample'
          ? 'This sample was short, so treat the numbers as a rough sense-check only. '
          : ''}
        Falling short here is information, not failure — retrying is built in.
      </p>
      <div className="button-row">
        <button type="button" className="btn btn-primary" onClick={onContinue}>
          {continueLabel}
        </button>
        <button type="button" className="btn btn-ghost" onClick={onRetry}>
          Retry this exercise
        </button>
      </div>
    </div>
  );
}

function McqCheck({
  lesson,
  onDone,
}: {
  lesson: FoundationLesson;
  onDone: (correctCount: number) => void;
}) {
  const questions = lesson.checkQuestions!;
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<'correct' | 'wrong' | null>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const question = questions[index]!;
  const isLast = index === questions.length - 1;

  function checkAnswer() {
    if (selected === null || feedback === 'correct') return;
    if (selected === question.answerIndex) {
      setFeedback('correct');
      setCorrectCount((c) => c + 1);
    } else {
      setFeedback('wrong');
    }
  }

  function next() {
    if (isLast) {
      onDone(correctCount);
      return;
    }
    setIndex((i) => i + 1);
    setSelected(null);
    setFeedback(null);
  }

  return (
    <div className="panel mcq">
      <h2>Knowledge check</h2>
      <p className="muted">
        Question {index + 1} of {questions.length} · no timer — this checks
        understanding, not speed.
      </p>
      <fieldset className="mcq-fieldset">
        <legend>{question.prompt}</legend>
        {question.options.map((option, i) => {
          const isSelected = selected === i;
          const showCorrect = feedback === 'correct' && i === question.answerIndex;
          const showWrong = feedback === 'wrong' && isSelected;
          return (
            <label
              key={i}
              className={[
                'mcq-option',
                isSelected ? 'is-selected' : '',
                showCorrect ? 'is-correct' : '',
                showWrong ? 'is-wrong' : '',
              ]
                .filter(Boolean)
                .join(' ')}
            >
              <input
                type="radio"
                name={`mcq-${lesson.id}-${index}`}
                checked={isSelected}
                disabled={feedback === 'correct'}
                onChange={() => {
                  setSelected(i);
                  if (feedback === 'wrong') setFeedback(null);
                }}
              />
              {option}
            </label>
          );
        })}
      </fieldset>
      {feedback === 'wrong' && (
        <p className="notice notice-warn" role="status">
          Not quite — {question.explanation} Try again.
        </p>
      )}
      {feedback === 'correct' && (
        <p className="notice" role="status">
          Correct. {question.explanation}
        </p>
      )}
      <div className="button-row">
        {feedback !== 'correct' ? (
          <button
            type="button"
            className="btn btn-primary"
            disabled={selected === null}
            onClick={checkAnswer}
          >
            Check answer
          </button>
        ) : (
          <button type="button" className="btn btn-primary" onClick={next}>
            {isLast ? 'Finish check' : 'Next question'}
          </button>
        )}
      </div>
    </div>
  );
}

function ReviewStep({
  latestResult,
  onOpenTask,
  onContinue,
}: {
  latestResult: MeasurementResult | null;
  onOpenTask: (task: ContentTask) => void;
  onContinue: () => void;
}) {
  const result = latestResult;
  const example = result === null;
  const net = result?.netWpm ?? 42.0;
  const raw = result?.rawWpm ?? 44.5;
  const firstAtt = result?.firstAttemptAccuracy ?? 93.0;
  const finalAcc = result?.finalAccuracy ?? 98.0;
  const completion = result?.completion ?? 100;

  return (
    <div className="panel lesson-review">
      <h2>Your progress review {example ? '(example)' : ''}</h2>
      {example && (
        <p className="notice">
          You have no recorded session on this device yet, so the numbers below
          are a labelled <strong>example</strong>. Take the baseline diagnostic
          and this step will show your real latest result.
        </p>
      )}
      <dl className="metric-strip review-strip">
        <div>
          <dt>Net speed</dt>
          <dd>{fmtWpm(net)} wpm</dd>
        </div>
        <div>
          <dt>Raw speed</dt>
          <dd>{fmtWpm(raw)} wpm</dd>
        </div>
        <div>
          <dt>First-attempt acc.</dt>
          <dd>{fmtPercent(firstAtt)}</dd>
        </div>
        <div>
          <dt>Final acc.</dt>
          <dd>{fmtPercent(finalAcc)}</dd>
        </div>
        <div>
          <dt>Completion</dt>
          <dd>{fmtPercent(completion)}</dd>
        </div>
      </dl>
      <p>
        Notice raw speed is higher than net speed: the difference is typing
        that was later corrected or left incorrect. Neither number is “the”
        score — they describe different things. Likewise, a short sample has
        thin evidence behind it; confidence grows with more varied sessions.
      </p>
      {result && (
        <p className="muted">
          Suggested next step from this evidence:{' '}
          <strong>{recommendNext(result, [
            taskById('EX-FOUND-010')!,
            taskById('EX-FOUND-011')!,
            taskById('EX-GEN-PROSE-01')!,
            taskById('DIA-GEN-01')!,
          ]).title}
          </strong>
          .
        </p>
      )}
      <div className="button-row">
        {example && taskById('DIA-GEN-01') && (
          <button
            type="button"
            className="btn btn-ghost"
            onClick={() => onOpenTask(taskById('DIA-GEN-01')!)}
          >
            Take the diagnostic first
          </button>
        )}
        <button type="button" className="btn btn-primary" onClick={onContinue}>
          Finish lesson
        </button>
      </div>
    </div>
  );
}
