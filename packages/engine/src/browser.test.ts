// @vitest-environment jsdom
/**
 * Textarea adapter tests (TS-ENGINE-002): the post-input buffer is the
 * source of truth; composition is counted once on commit; paste policy is
 * honoured; blur/hidden pauses. Real-browser/device validation remains the
 * Phase 0 manual matrix — jsdom proves the reconciliation logic only.
 */
import { afterEach, describe, expect, it } from 'vitest';
import {
  attachTextareaAdapter,
  TypingSession,
  type RawDiagnosticEvent,
  type TransactionDiagnostic,
} from './index.js';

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

describe('TS-BUILD-001 adapter diagnostics telemetry', () => {
  function setupTelemetry(targetText = 'cat') {
    nowMs = 0;
    document.body.innerHTML = '<textarea id="t2" aria-label="typing"></textarea>';
    const textarea = document.getElementById('t2') as HTMLTextAreaElement;
    const session = new TypingSession({
      sessionId: 'telemetry-test',
      taskId: 'telemetry-task',
      targetText,
      comparisonMode: 'prose',
      pastePolicy: 'paste_excluded',
      createdAtMs: 0,
    });
    session.markReady();
    const transactions: TransactionDiagnostic[] = [];
    const rawEvents: RawDiagnosticEvent[] = [];
    const handle = attachTextareaAdapter(textarea, session, {
      now: () => nowMs,
      onTransactionDiagnostic: (e) => transactions.push(e),
      onRawDiagnosticEvent: (e) => rawEvents.push(e),
    });
    handles.push(handle);
    return { textarea, session, transactions, rawEvents };
  }

  function beforeInput(textarea: HTMLTextAreaElement, inputType: string, data?: string) {
    const event = new Event('beforeinput', { bubbles: true, cancelable: true });
    Object.defineProperty(event, 'inputType', { value: inputType });
    Object.defineProperty(event, 'data', { value: data ?? null });
    Object.defineProperty(event, 'isComposing', { value: false });
    textarea.dispatchEvent(event);
  }

  function typeWithBeforeInput(textarea: HTMLTextAreaElement, value: string, inputType = 'insertText') {
    beforeInput(textarea, inputType, value);
    browserType(textarea, value, inputType);
  }

  it('transaction records carry counts/selection/kind — and no typed text', () => {
    const { textarea, transactions, rawEvents } = setupTelemetry();
    typeWithBeforeInput(textarea, 'c');
    nowMs = 100;
    typeWithBeforeInput(textarea, 'cx');
    nowMs = 200;
    typeWithBeforeInput(textarea, 'c', 'deleteContentBackward');

    expect(transactions).toHaveLength(3);
    expect(transactions.map((t) => t.insertedGraphemeCount)).toEqual([1, 1, 0]);
    expect(transactions.map((t) => t.deletedGraphemeCount)).toEqual([0, 0, 1]);
    expect(transactions.map((t) => t.afterGraphemeCount)).toEqual([1, 2, 1]);
    expect(transactions[0]!.inputType).toBe('insertText');
    expect(transactions[2]!.inputType).toBe('deleteContentBackward');
    expect(transactions[2]!.kind).toBe('text_delete_backward');
    expect(transactions.every((t) => t.applied)).toBe(true);
    expect(transactions.every((t) => t.seq === t.seq)).toBe(true);
    // Selection after each edit is at the caret (end of buffer here).
    expect(transactions[1]!.selectionAfter?.start).toBe(2);

    // Raw-event stream saw beforeinput/input pairs with metadata only.
    expect(rawEvents.filter((e) => e.type === 'beforeinput')).toHaveLength(3);
    expect(rawEvents.filter((e) => e.type === 'input')).toHaveLength(3);
    expect(rawEvents.find((e) => e.type === 'beforeinput')!.dataGraphemeCount).toBe(1);

    // Redaction by construction: no record carries text payloads.
    for (const record of [...transactions, ...rawEvents]) {
      for (const forbidden of ['data', 'text', 'value', 'insertedText', 'bufferText']) {
        expect(record).not.toHaveProperty(forbidden);
      }
    }
    expect(JSON.stringify(transactions)).not.toContain('"cx"');
  });

  it('keydown/keyup diagnostics expose code+category, never the character', () => {
    const { textarea, rawEvents } = setupTelemetry();
    textarea.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'q', code: 'KeyQ', bubbles: true }),
    );
    textarea.dispatchEvent(
      new KeyboardEvent('keyup', { key: 'q', code: 'KeyQ', bubbles: true }),
    );
    const down = rawEvents.find((e) => e.type === 'keydown');
    const up = rawEvents.find((e) => e.type === 'keyup');
    expect(down).toMatchObject({ code: 'KeyQ', keyCategory: 'printable' });
    expect(up).toMatchObject({ code: 'KeyQ', keyCategory: 'printable' });
    expect(JSON.stringify(rawEvents)).not.toContain('"key":"q"');
  });

  it('composition: provisional updates produce raw records but no transactions; commit counts once', async () => {
    const { textarea, transactions, rawEvents } = setupTelemetry('café');
    typeWithBeforeInput(textarea, 'ca');
    textarea.dispatchEvent(new Event('compositionstart', { bubbles: true }));
    textarea.value = 'café';
    const update = new Event('input', { bubbles: true });
    Object.defineProperty(update, 'inputType', { value: 'insertCompositionText' });
    Object.defineProperty(update, 'isComposing', { value: true });
    textarea.dispatchEvent(update);
    expect(transactions).toHaveLength(1); // only 'ca' so far
    nowMs = 500;
    textarea.dispatchEvent(new Event('compositionend', { bubbles: true }));
    await Promise.resolve();
    await Promise.resolve();
    expect(rawEvents.some((e) => e.type === 'compositionstart')).toBe(true);
    expect(rawEvents.some((e) => e.type === 'compositionend')).toBe(true);
    expect(transactions).toHaveLength(2);
    expect(transactions[1]).toMatchObject({
      kind: 'composition_commit',
      insertedGraphemeCount: 2,
      applied: true,
    });
  });

  it('paste telemetry: transaction records paste volume separately', () => {
    const { textarea, session, transactions } = setupTelemetry();
    const paste = new Event('paste', { bubbles: true, cancelable: true });
    Object.defineProperty(paste, 'clipboardData', { value: { getData: () => 'cat' } });
    textarea.dispatchEvent(paste);
    nowMs = 100;
    browserType(textarea, 'cat', 'insertFromPaste');
    expect(transactions).toHaveLength(1);
    expect(transactions[0]).toMatchObject({
      kind: 'paste_insert',
      pasteGraphemeCount: 3,
      insertedGraphemeCount: 3,
    });
    expect(session.finish(100).pasteInsertedGraphemes).toBe(3);
  });
});
