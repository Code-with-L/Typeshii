/**
 * TS-BUILD-002 Workstream B — REAL clipboard paste (IN-008 proof path).
 *
 * Unlike the TS-BUILD-001 synthetic paste-event tests, this spec:
 *  1. grants clipboard permissions (where the browser supports it),
 *  2. writes known text with `navigator.clipboard.writeText`,
 *  3. focuses the harness textarea and presses an actual **Ctrl+V**,
 *  4. verifies policy handling on the resulting real input events.
 *
 * Chromium is the primary evidence path. Firefox/WebKit attempt the same
 * flow; if the platform refuses clipboard APIs, the test skips **with the
 * exact reason recorded** (never silently passed) and the synthetic-event
 * tests in harness.spec.ts remain the fallback evidence for those engines.
 */
import { expect, test, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';

const PASTE_TEXT = 'The quick brown fox jumps over the lazy dog.';

async function startHarness(page: Page, pastePolicy: string): Promise<void> {
  await page.goto('/#harness');
  await expect(page.getByTestId('harness')).toBeVisible();
  if (pastePolicy !== 'paste_excluded') {
    await page.getByLabel('Paste policy').selectOption(pastePolicy);
  }
  await page.getByRole('button', { name: 'Start session' }).click();
  await page.getByTestId('harness-textarea').click();
}

interface PasteAttempt {
  /** Clipboard write succeeded and a paste shortcut was actually dispatched. */
  dispatched: boolean;
  /** Text actually arrived in the textarea (false when blocked, or unsupported). */
  landed: boolean;
  reason?: string;
}

async function attemptRealPaste(
  page: Page,
  browserName: string,
  text: string,
): Promise<PasteAttempt> {
  // Permissions (Chromium/WebKit support this in Playwright; Firefox may refuse).
  try {
    await page.context().grantPermissions(['clipboard-read', 'clipboard-write'], {
      origin: 'http://127.0.0.1:5173',
    });
  } catch {
    // Fall through and let the write attempt produce the authoritative error.
  }
  try {
    await page.evaluate(async (t) => {
      await navigator.clipboard.writeText(t);
    }, text);
  } catch (err) {
    return { dispatched: false, landed: false, reason: `clipboard.writeText failed: ${String(err)}` };
  }
  await page.getByTestId('harness-textarea').click();
  await page.keyboard.press('Control+v');
  await page.waitForTimeout(300);
  const readValue = () =>
    page.evaluate(
      () =>
        document.querySelector<HTMLTextAreaElement>('[data-testid="harness-textarea"]')?.value ?? '',
    );
  if ((await readValue()).length > 0) return { dispatched: true, landed: true };
  // macOS-style browsers use Meta; try once before declaring a platform limit.
  await page.keyboard.press('Meta+v');
  await page.waitForTimeout(300);
  if ((await readValue()).length > 0) return { dispatched: true, landed: true };
  return {
    dispatched: true,
    landed: false,
    reason: `clipboard write succeeded but Ctrl+V/Meta+V produced no input in ${browserName} (headless platform limitation — or paste was blocked by policy)`,
  };
}

async function finishAndExport(page: Page) {
  await page.getByRole('button', { name: 'Finish & score' }).click();
  await expect(page.getByLabel('Measurement result')).toBeVisible();
  const downloadPromise = page.waitForEvent('download');
  await page.getByRole('button', { name: /Export redacted diagnostics/ }).click();
  const download = await downloadPromise;
  const path = await download.path();
  return JSON.parse(readFileSync(path!, 'utf8')) as {
    result: {
      insertedGraphemes: number;
      pasteInsertedGraphemes: number;
      comparability: string;
      flags: string[];
      pasteAttempts: number;
    };
    timeline: Array<Record<string, unknown>>;
  };
}

test('real clipboard paste under paste_excluded: labelled, never counted as keyboard speed', async ({
  page,
  browserName,
}) => {
  await startHarness(page, 'paste_excluded');
  const attempt = await attemptRealPaste(page, browserName, PASTE_TEXT);
  test.skip(!attempt.dispatched, `REAL CLIPBOARD NOT RUN in ${browserName}: ${attempt.reason}`);
  test.skip(
    attempt.dispatched && !attempt.landed && browserName !== 'chromium',
    `REAL CLIPBOARD NOT RUN in ${browserName}: ${attempt.reason}`,
  );
  expect(attempt.landed, `paste landed via ${browserName} clipboard: ${attempt.reason}`).toBe(true);

  const exported = await finishAndExport(page);
  expect(exported.result.pasteInsertedGraphemes).toBeGreaterThan(0);
  expect(exported.result.insertedGraphemes).toBe(0);
  expect(exported.result.comparability).toBe('non_comparable');
  expect(JSON.stringify(exported)).not.toContain('quick brown');
});

test('real clipboard paste under paste_blocked: edit prevented and attempt flagged', async ({
  page,
  browserName,
}) => {
  await startHarness(page, 'paste_blocked');
  const attempt = await attemptRealPaste(page, browserName, PASTE_TEXT);
  test.skip(!attempt.dispatched, `REAL CLIPBOARD NOT RUN in ${browserName}: ${attempt.reason}`);
  if (browserName !== 'chromium') {
    // If no paste event was observed, the platform shortcut produced no
    // paste at all — that is NOT RUN evidence, not a blocked-policy pass.
    const harnessText = await page.getByTestId('harness').innerText();
    if (!harnessText.includes('PASTE-BLOCKED')) {
      test.skip(
        true,
        `REAL CLIPBOARD NOT RUN in ${browserName}: no paste event observed (${attempt.reason ?? 'no PASTE-BLOCKED timeline record'})`,
      );
    }
  }

  // Blocked: the paste must not have landed in the textarea at all.
  const value = await page.evaluate(
    () => document.querySelector<HTMLTextAreaElement>('[data-testid="harness-textarea"]')?.value ?? '',
  );
  expect(value).toBe('');

  const exported = await finishAndExport(page);
  expect(exported.result.pasteAttempts).toBeGreaterThanOrEqual(1);
  expect(exported.result.flags).toContain('paste_attempt_blocked');
  expect(JSON.stringify(exported)).not.toContain('quick brown');
});
