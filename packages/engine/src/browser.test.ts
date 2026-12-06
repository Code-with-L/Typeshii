// @vitest-environment jsdom
/**
 * Textarea adapter tests (TS-ENGINE-002): the post-input buffer is the
 * source of truth; composition is counted once on commit; paste policy is
 * honoured; blur/hidden pauses. Real-browser/device validation remains the
 * Phase 0 manual matrix — jsdom proves the reconciliation logic only.
 */
import { afterEach, describe, expect, it } from 'vitest';
import { attachTextareaAdapter, TypingSession } from './index.js';

let nowMs = 0;
const handles: Array<{ detach(): void }> = [];

function setup(targetText = 'cat', pastePolicy: 'paste_excluded' | 'paste_blocked' = 'paste_excluded') {
  nowMs = 0;
  document.body.innerHTML = '<textarea id="t" aria-label="typing"></textarea>';
  const textarea = document.getElementById('t') as HTMLTextAreaElement;
  const session = new TypingSession({
    sessionId: 'adapter-test',
    taskId: 'adapter-task',
    targetText,
    comparisonMode: 'prose',
    pastePolicy,
    createdAtMs: 0,
  });
  session.markReady();
  const handle = attachTextareaAdapter(textarea, session, { now: () => nowMs });
  handles.push(handle);
  return { textarea, session };
}

afterEach(() => {
  while (handles.length) handles.pop()?.detach();
  document.body.innerHTML = '';
});

/** Simulate the browser performing an edit, then firing `input`. */
function browserType(textarea: HTMLTextAreaElement, value: string, inputType = 'insertText') {
  textarea.value = value;
  const event = new Event('input', { bubbles: true });
  Object.defineProperty(event, 'inputType', { value: inputType });
  Object.defineProperty(event, 'isComposing', { value: false });
  textarea.dispatchEvent(event);
}

describe('textarea adapter', () => {
  it('counts from the buffer, not keydown', () => {
    const { textarea, session } = setup();
    textarea.dispatchEvent(new KeyboardEvent('keydown', { key: 'c', code: 'KeyC', bubbles: true }));
    expect(session.getBufferText()).toBe('');
    browserType(textarea, 'c');
    nowMs = 100;
    browserType(textarea, 'ca');
    nowMs = 200;
    browserType(textarea, 'cat');
    const r = session.finish(200);
    expect(r.insertedGraphemes).toBe(3);
    expect(r.finalAccuracy).toBe(100);
    expect(r.activeDurationMs).toBe(200);
  });

  it('backspace reduces the buffer without adding insertions', () => {
    const { textarea, session } = setup();
    browserType(textarea, 'cx');
    nowMs = 100;
    browserType(textarea, 'c', 'deleteContentBackward');
    nowMs = 200;
    browserType(textarea, 'ca');
    const r = session.finish(200);
    expect(r.insertedGraphemes).toBe(3); // c, x, a
    // 'x' was the first attempt at target position 1; the correction 'a'
    // ends up correctly aligned there, so it is a corrected error — while
    // first-attempt accuracy still records the original mistake.
    expect(r.errors.correctedErrors).toBe(1);
    expect(r.finalAccuracy).toBe(100);
    expect(r.completion).toBeCloseTo((2 / 3) * 100, 10);
    expect(session.getBufferText()).toBe('ca');
  });

  it('IME composition: provisional updates ignored, commit counted once', async () => {
    const { textarea, session } = setup('café', 'paste_excluded');
    nowMs = 0;
    browserType(textarea, 'ca');
    textarea.dispatchEvent(new Event('compositionstart', { bubbles: true }));
    // Provisional composition text appears in the value but must not count.
    textarea.value = 'café';
    const update = new Event('input', { bubbles: true });
    Object.defineProperty(update, 'inputType', { value: 'insertCompositionText' });
    Object.defineProperty(update, 'isComposing', { value: true });
    textarea.dispatchEvent(update);
    expect(session.getBufferText()).toBe('ca');
    nowMs = 500;
    textarea.dispatchEvent(new Event('compositionend', { bubbles: true }));
    await Promise.resolve(); // flush the commit microtask
    await Promise.resolve();
    expect(session.getBufferText()).toBe('café');
    const r = session.finish(500);
    expect(r.insertedGraphemes).toBe(4); // c, a + committed fé counted once each
    expect(r.finalAccuracy).toBe(100);
  });

  it('paste in paste_excluded mode: excluded from keyboard speed, flagged', () => {
    const { textarea, session } = setup();
    const paste = new Event('paste', { bubbles: true });
    Object.defineProperty(paste, 'clipboardData', {
      value: { getData: () => 'cat' },
    });
    textarea.dispatchEvent(paste);
    nowMs = 100;
    browserType(textarea, 'cat', 'insertFromPaste');
    const r = session.finish(100);
    expect(r.pasteInsertedGraphemes).toBe(3);
    expect(r.insertedGraphemes).toBe(0);
    expect(r.comparability).toBe('non_comparable');
  });

  it('paste_blocked: adapter prevents the edit and records the attempt', () => {
    const { textarea, session } = setup('cat', 'paste_blocked');
    const paste = new Event('paste', { bubbles: true, cancelable: true });
    Object.defineProperty(paste, 'clipboardData', {
      value: { getData: () => 'cat' },
    });
    textarea.dispatchEvent(paste);
    expect(paste.defaultPrevented).toBe(true);
    const r = session.finish(0);
    expect(r.pasteAttempts).toBe(1);
    expect(r.flags).toContain('paste_attempt_blocked');
  });

  it('blur pauses the session (explicit resume required)', () => {
    const { textarea, session } = setup();
    browserType(textarea, 'c');
    nowMs = 1000;
    textarea.dispatchEvent(new Event('blur', { bubbles: true }));
    expect(session.getState()).toBe('paused');
    // Input while paused (e.g. programmatic) is rejected by the engine.
    browserType(textarea, 'ca');
    expect(session.getBufferText()).toBe('c');
    session.resume(2000);
    nowMs = 3000;
    browserType(textarea, 'ca');
    const r = session.finish(3000);
    expect(r.timing.pausedDurationMs).toBe(1000);
    expect(r.pasteAttempts).toBe(0);
  });
});
