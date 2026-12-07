/**
 * TS-BUILD-002 Workstream C — browser editing scenarios.
 * Canonical IDs (VALIDATION_TEST_MATRIX.md):
 *  IN-004 delete forward · IN-005 select and replace · IN-007 undo/redo.
 *
 * All interactions are real keyboard events (Playwright keyboard pipeline)
 * against the harness textarea in free-editing mode — sequential scored
 * mode intentionally locks the caret, so these scenarios configure `free`,
 * where first-attempt accuracy is unavailable by design (and asserted null).
 */
import { expect, test, type Download, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';

const TARGET = 'typing accuracy matters more than speed'; // 39 graphemes

async function startFreeHarness(page: Page): Promise<void> {
  await page.goto('/#harness');
  await expect(page.getByTestId('harness')).toBeVisible();
  await page.getByLabel('Test fixture').selectOption('FIXTURE-CORRECTABLE');
  await page.getByLabel('Editing mode').selectOption('free');
  await page.getByRole('button', { name: 'Start session' }).click();
  await page.getByTestId('harness-textarea').click();
}

async function textareaLength(page: Page): Promise<number> {
  return page.evaluate(() => {
    const el = document.querySelector<HTMLTextAreaElement>('[data-testid="harness-textarea"]');
    return el ? [...el.value].length : -1;
  });
}

interface ExportedResult {
  insertedGraphemes: number;
  finalEnteredGraphemes: number;
  correctFinalGraphemes: number;
  firstAttemptAccuracy: number | null;
  finalAccuracy: number | null;
  errors: { deletions: number; insertions: number; replacementCount: number };
  flags: string[];
}
interface ExportedTxn {
  recordKind: string;
  kind?: string;
  deletedGraphemeCount?: number;
  insertedGraphemeCount?: number;
}

async function finishAndExport(page: Page): Promise<{
  result: ExportedResult;
  timeline: ExportedTxn[];
}> {
  await page.getByRole('button', { name: 'Finish & score' }).click();
  await expect(page.getByLabel('Measurement result')).toBeVisible();
  const downloadPromise: Promise<Download> = page.waitForEvent('download');
  await page.getByRole('button', { name: /Export redacted diagnostics/ }).click();
  const download = await downloadPromise;
  const path = await download.path();
  const parsed = JSON.parse(readFileSync(path!, 'utf8')) as {
    result: ExportedResult;
    timeline: ExportedTxn[];
  };
  return { result: parsed.result, timeline: parsed.timeline };
}

function transactions(timeline: ExportedTxn[]): ExportedTxn[] {
  return timeline.filter((r) => r.recordKind === 'transaction');
}

test('IN-004: forward-delete removes the correct range, deletions never count as insertions', async ({ page }) => {
  await startFreeHarness(page);
  const textarea = page.getByTestId('harness-textarea');
  await textarea.pressSequentially(TARGET);
  expect(await textareaLength(page)).toBe(39);

  // Caret to before the 'p' of "speed" (39 − 4), then forward-delete twice.
  for (let i = 0; i < 4; i++) await page.keyboard.press('ArrowLeft');
  await page.keyboard.press('Delete');
  await page.keyboard.press('Delete');
  expect(await textareaLength(page)).toBe(37);

  const { result, timeline } = await finishAndExport(page);
  expect(result.finalEnteredGraphemes).toBe(37);
  expect(result.correctFinalGraphemes).toBe(37); // two clean omissions, no substitutions
  expect(result.errors.deletions).toBe(2);
  expect(result.insertedGraphemes).toBe(39); // deletions added nothing
  expect(result.firstAttemptAccuracy).toBeNull(); // free mode: unavailable by design

  const forwardDeletes = transactions(timeline).filter(
    (t) => t.kind === 'text_delete_forward',
  );
  expect(forwardDeletes.length).toBe(2);
  expect(forwardDeletes.every((t) => t.deletedGraphemeCount === 1 && t.insertedGraphemeCount === 0)).toBe(true);
});

test('IN-005: select-and-replace reconciles buffer+selection in a single transaction', async ({ page }) => {
  await startFreeHarness(page);
  const textarea = page.getByTestId('harness-textarea');
  await textarea.pressSequentially(TARGET);

  // Select the last 4 characters ("peed") with Shift+ArrowLeft.
  await page.keyboard.down('Shift');
  for (let i = 0; i < 4; i++) await page.keyboard.press('ArrowLeft');
  await page.keyboard.up('Shift');
  await expect(page.getByTestId('harness')).toContainText('selection 35–39');

  // Typing the replacement over the selection: the first character is a
  // delete+insert replacement transaction. ("fast" deliberately shares no
  // prefix with the selected "peed" — an identical first char would make
  // the grapheme diff legitimately deletion-only.)
  await textarea.pressSequentially('fast');
  expect(await textareaLength(page)).toBe(39);

  const { result, timeline } = await finishAndExport(page);
  expect(result.errors.replacementCount).toBe(1);
  expect(result.finalEnteredGraphemes).toBe(39);
  // "speed" → "sfast": s matches; f/a/s/t substitute p/e/e/d ⇒ 35 of 39 correct.
  expect(result.correctFinalGraphemes).toBe(35);
  expect(result.firstAttemptAccuracy).toBeNull();

  const replacements = transactions(timeline).filter(
    (t) => t.deletedGraphemeCount === 4 && t.insertedGraphemeCount === 1,
  );
  expect(replacements).toHaveLength(1);
});

test('IN-007: undo then redo restores the buffer without double-counting', async ({ page }) => {
  await startFreeHarness(page);
  const textarea = page.getByTestId('harness-textarea');
  await textarea.pressSequentially('typing');
  expect(await textareaLength(page)).toBe(6);

  // Undo: try the platform-standard shortcuts, verify by buffer state.
  // Undo granularity is browser-defined (Chromium grouped the rapid
  // "typing" inserts and removed 3 chars in one step), so assert shrink —
  // not exactly one character — and derive accounting from the actual step.
  let afterUndoLength = 6;
  for (const key of ['Control+z', 'Meta+z']) {
    await page.keyboard.press(key);
    await page.waitForTimeout(200);
    const len = await textareaLength(page);
    if (len < 6) {
      afterUndoLength = len;
      break;
    }
  }
  expect(afterUndoLength, 'undo shortcut shrank the buffer').toBeLessThan(6);

  // Redo: Chromium/Firefox use Ctrl+Shift+Z (or Ctrl+Y); WebKit/macOS Cmd+Shift+Z.
  let redone = false;
  for (const key of ['Control+Shift+z', 'Control+y', 'Meta+Shift+z', 'Meta+y']) {
    await page.keyboard.press(key);
    await page.waitForTimeout(200);
    if ((await textareaLength(page)) === 6) {
      redone = true;
      break;
    }
  }
  expect(redone, 'redo shortcut restored buffer to 6 chars').toBe(true);

  await textarea.pressSequentially(' accuracy matters more than speed');
  const { result, timeline } = await finishAndExport(page);
  expect(result.finalEnteredGraphemes).toBe(39);
  expect(result.correctFinalGraphemes).toBe(39);
  expect(result.finalAccuracy).toBe(100);
  // Inserted accounting: 6 initial + (6 − afterUndo) redo-restored + 33 remaining.
  // Undo itself adds 0; redo counts exactly the restored graphemes once.
  expect(result.insertedGraphemes).toBe(6 + (6 - afterUndoLength) + 33);

  const txns = transactions(timeline);
  // Somewhere after the first 6 inserts there is a deletion-only txn (undo)
  // followed later by an insertion txn (redo) — kinds may vary by browser
  // (historyUndo/historyRedo vs inferred), counts must not.
  const undoIdx = txns.findIndex(
    (t, i) => i >= 6 && (t.deletedGraphemeCount ?? 0) >= 1 && (t.insertedGraphemeCount ?? 0) === 0,
  );
  expect(undoIdx).toBeGreaterThanOrEqual(0);
  const redo = txns.slice(undoIdx + 1).find((t) => (t.insertedGraphemeCount ?? 0) >= 1);
  expect(redo).toBeTruthy();
});
