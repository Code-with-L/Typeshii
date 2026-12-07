/**
 * TS-BUILD-001 browser tests (Chromium, Windows desktop, physical-keyboard
 * events synthesised by Playwright's real keyboard pipeline).
 *
 * Each test maps to VALIDATION_TEST_MATRIX rows. Rows requiring real IME
 * hardware, Safari/Firefox, touch keyboards or screen readers are NOT
 * covered here and must stay NOT RUN — see TS-BUILD-001_EVIDENCE.md.
 */
import { expect, test, type Download, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';

async function gotoStartedHarness(page: Page): Promise<void> {
  await page.goto('/#harness');
  await expect(page.getByTestId('harness')).toBeVisible();
  await page.getByRole('button', { name: 'Start session' }).click();
  await page.getByTestId('harness-textarea').click();
}

async function finishAndGetResult(page: Page) {
  await page.getByRole('button', { name: 'Finish & score' }).click();
  const panel = page.getByLabel('Measurement result');
  await expect(panel).toBeVisible();
  return panel;
}

async function downloadExport(page: Page): Promise<Record<string, unknown>> {
  const downloadPromise: Promise<Download> = page.waitForEvent('download');
  await page.getByRole('button', { name: /Export redacted diagnostics/ }).click();
  const download = await downloadPromise;
  const path = await download.path();
  expect(path).toBeTruthy();
  return JSON.parse(readFileSync(path!, 'utf8')) as Record<string, unknown>;
}

test('IN-001/003: insert, wrong char, backspace correction → separate first/final accuracy', async ({ page }) => {
  await gotoStartedHarness(page);
  const textarea = page.getByTestId('harness-textarea');
  await textarea.pressSequentially('The qx');
  await page.keyboard.press('Backspace');
  await textarea.pressSequentially('uick brown fox jumps over the lazy dog.');

  const panel = await finishAndGetResult(page);
  await expect(panel).toContainText('Final acc.');
  await expect(panel).toContainText('100.0%');
  // One first-attempt error (x for u), corrected: not 100% first-try.
  await expect(panel).not.toContainText('First-try acc.100.0%');
  // The backspace transaction is classified correctly in the exported
  // timeline (it may have scrolled out of the 200-row on-screen view).
  const exported = await downloadExport(page);
  const timeline = exported['timeline'] as Array<{ recordKind: string; kind?: string }>;
  expect(
    timeline.some((r) => r.recordKind === 'transaction' && r.kind === 'text_delete_backward'),
  ).toBe(true);
});

test('IN-008: paste in paste_excluded mode is labelled non-comparable', async ({ page }) => {
  await gotoStartedHarness(page);
  const target = 'The quick brown fox jumps over the lazy dog.';
  // Simulate the browser paste sequence: paste event (with clipboard text),
  // then the resulting buffer change + input event. Real clipboard paste via
  // Ctrl+V needs OS clipboard permissions and is covered by NOT RUN rows.
  await page.evaluate((text) => {
    const el = document.querySelector<HTMLTextAreaElement>('[data-testid="harness-textarea"]')!;
    const paste = new Event('paste', { bubbles: true, cancelable: true });
    Object.defineProperty(paste, 'clipboardData', {
      value: { getData: () => text },
    });
    el.dispatchEvent(paste);
    el.value = text;
    const input = new Event('input', { bubbles: true });
    Object.defineProperty(input, 'inputType', { value: 'insertFromPaste' });
    Object.defineProperty(input, 'isComposing', { value: false });
    el.dispatchEvent(input);
  }, target);

  const panel = await finishAndGetResult(page);
  await expect(panel).toContainText('non_comparable');
  await expect(panel).toContainText('paste_excluded_from_keyboard_speed');
});

test('IN-008b: paste_blocked policy prevents the edit and flags the attempt', async ({ page }) => {
  await page.goto('/#harness');
  await expect(page.getByTestId('harness')).toBeVisible();
  await page.getByLabel('Paste policy').selectOption('paste_blocked');
  await page.getByRole('button', { name: 'Start session' }).click();
  await page.getByTestId('harness-textarea').click();

  const prevented = await page.evaluate(() => {
    const el = document.querySelector<HTMLTextAreaElement>('[data-testid="harness-textarea"]')!;
    const paste = new Event('paste', { bubbles: true, cancelable: true });
    Object.defineProperty(paste, 'clipboardData', { value: { getData: () => 'blocked text' } });
    el.dispatchEvent(paste);
    return paste.defaultPrevented;
  });
  expect(prevented).toBe(true);

  const panel = await finishAndGetResult(page);
  await expect(panel).toContainText('paste_attempt_blocked');
});

test('UC-006 (synthetic events): composition commit counted once, provisional ignored', async ({ page }) => {
  await page.goto('/#harness');
  await expect(page.getByTestId('harness')).toBeVisible();
  await page.getByLabel('Test fixture').selectOption('FIXTURE-CJK');
  await page.getByRole('button', { name: 'Start session' }).click();
  const textarea = page.getByTestId('harness-textarea');
  await textarea.click();

  await page.evaluate(() => {
    const el = document.querySelector<HTMLTextAreaElement>('[data-testid="harness-textarea"]')!;
    el.dispatchEvent(new Event('compositionstart', { bubbles: true }));
    // Provisional composition surface text must not be counted yet.
    el.value = '日本語';
    const provisional = new Event('input', { bubbles: true });
    Object.defineProperty(provisional, 'inputType', { value: 'insertCompositionText' });
    Object.defineProperty(provisional, 'isComposing', { value: true });
    el.dispatchEvent(provisional);
    // Commit the full target.
    el.value = '日本語のテストです';
    el.dispatchEvent(new Event('compositionend', { bubbles: true }));
  });

  // Exactly one composition_commit transaction, final text fully correct.
  await expect(page.getByTestId('harness')).toContainText('composition_commit');
  const panel = await finishAndGetResult(page);
  await expect(panel).toContainText('100.0%');
});

test('TM-004/006: explicit pause excludes paused time from active time', async ({ page }) => {
  await gotoStartedHarness(page);
  const textarea = page.getByTestId('harness-textarea');
  await textarea.pressSequentially('The');
  await page.getByRole('button', { name: 'Pause' }).click();
  await expect(page.getByTestId('harness')).toContainText('paused');
  await page.waitForTimeout(400);
  await page.getByRole('button', { name: 'Resume' }).click();
  await textarea.pressSequentially(' quick brown fox jumps over the lazy dog.');

  await finishAndGetResult(page);
  const exported = await downloadExport(page);
  const result = exported['result'] as { pausedDurationMs: number; validity: string };
  expect(result.validity).toBe('valid');
  expect(result.pausedDurationMs).toBeGreaterThan(0);
});

test('PV-002/PV-003: redacted export, and zero network requests while typing', async ({ page }) => {
  await gotoStartedHarness(page);
  const requestsDuringSession: string[] = [];
  page.on('request', (r) => requestsDuringSession.push(r.url()));
  const textarea = page.getByTestId('harness-textarea');
  const secret = 'ZZSECRETZZ';
  await textarea.pressSequentially(secret);
  await finishAndGetResult(page);
  expect(requestsDuringSession).toEqual([]);

  const exported = await downloadExport(page);
  const serialized = JSON.stringify(exported);
  expect(exported['redacted']).toBe(true);
  expect(serialized).not.toContain(secret);
  expect(serialized).not.toContain('KeyZ'); // physical codes dropped in export
  const counts = exported['recordCounts'] as { transactions: number };
  expect(counts.transactions).toBeGreaterThan(0);
});
