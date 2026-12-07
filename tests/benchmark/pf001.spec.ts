/**
 * PF-001 — Input-latency benchmark (VALIDATION_TEST_MATRIX §5:
 * "Lower-tier device typing | Measured input-to-render latency recorded").
 *
 * The matrix defines NO numeric threshold, so this benchmark asserts only
 * that samples were measured and statistics are finite — budgets must be
 * set from measured evidence (QUALITY_ATTRIBUTES), never guessed.
 *
 * Methodology (repeatable, excludes startup/setup):
 *  1. Load harness, select FIXTURE-LONG, start session, focus textarea.
 *  2. Warm-up: 30 real key presses + 30 backspaces (discarded, unmeasured)
 *     so JIT/layout/code paths are warm and the buffer returns to empty.
 *  3. Measured: 200 single-key presses ('a'). Each sample is armed from
 *     INSIDE the page as one long-lived promise: an `input` listener
 *     captures that event's in-browser `timeStamp`, then resolves on the
 *     NEXT animation frame with `performance.now()` taken inside the
 *     callback. Sample = frameExec − inputTs. All timing boundaries are
 *     in-page clock reads, so Playwright/CDP transport before/after the
 *     keystroke is excluded by construction (an earlier external-roundtrip
 *     variant measured ~118 ms median of pure automation overhead and was
 *     discarded). Frame-quantised (~16 ms at 60 Hz headless).
 *  4. Statistics (count/median/p95/min/max/mean) + environment are written
 *     to `benchmark-results/pf001.json` and printed.
 *
 * Run: `npm run benchmark`
 */
import { expect, test } from '@playwright/test';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const WARMUP_PRESSES = 30;
const MEASURED_PRESSES = 200;

function median(sorted: number[]): number {
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 1
    ? sorted[mid]!
    : (sorted[mid - 1]! + sorted[mid]!) / 2;
}

test('PF-001 input latency on FIXTURE-LONG (Chromium)', async ({ page, browser }) => {
  test.setTimeout(240_000);
  await page.goto('/#harness');
  await expect(page.getByTestId('harness')).toBeVisible();
  await page.getByLabel('Test fixture').selectOption('FIXTURE-LONG');
  await page.getByRole('button', { name: 'Start session' }).click();
  const textarea = page.getByTestId('harness-textarea');
  await textarea.click();

  // Warm-up (unmeasured): type then erase, exercising the full path.
  for (let i = 0; i < WARMUP_PRESSES; i++) await page.keyboard.press('a');
  for (let i = 0; i < WARMUP_PRESSES; i++) await page.keyboard.press('Backspace');

  // Arm the in-page measurement once: each call returns a promise that
  // resolves, on the first input event after arming, with
  // (next-frame callback execution time) − (that input event's timeStamp).
  await page.evaluate(() => {
    const w = window as unknown as { __pfArm: () => Promise<number> };
    w.__pfArm = () =>
      new Promise<number>((resolve) => {
        const el = document.querySelector<HTMLTextAreaElement>(
          '[data-testid="harness-textarea"]',
        )!;
        const onInput = (e: Event) => {
          const inputTs = e.timeStamp;
          requestAnimationFrame(() => resolve(performance.now() - inputTs));
        };
        el.addEventListener('input', onInput, { once: true });
      });
  });

  const samples: number[] = [];
  for (let i = 0; i < MEASURED_PRESSES; i++) {
    // Arm first and AWAIT the registration acknowledgement (the promise
    // itself is stored in-page, not returned), so the input listener is
    // provably registered before the keystroke is dispatched. Returning
    // the pending promise from evaluate instead races the keystroke
    // against listener registration (observed: first press lost, deadlock).
    await page.evaluate(() => {
      const w = window as unknown as {
        __pfArm: () => Promise<number>;
        __pfPending: Promise<number>;
      };
      w.__pfPending = w.__pfArm();
      return true;
    });
    await page.keyboard.press('a');
    samples.push(
      await page.evaluate(() => {
        const w = window as unknown as { __pfPending: Promise<number> };
        return w.__pfPending;
      }),
    );
  }

  const sorted = [...samples].sort((a, b) => a - b);
  const stats = {
    count: samples.length,
    medianMs: median(sorted),
    p95Ms: sorted[Math.ceil(0.95 * sorted.length) - 1]!,
    minMs: sorted[0]!,
    maxMs: sorted[sorted.length - 1]!,
    meanMs: samples.reduce((a, b) => a + b, 0) / samples.length,
  };
  expect(samples).toHaveLength(MEASURED_PRESSES);
  expect(samples.every((s) => Number.isFinite(s))).toBe(true);

  const userAgent = await page.evaluate(() => navigator.userAgent);
  const report = {
    milestone: 'TS-BUILD-002',
    metric: 'PF-001 in-page: real input event timeStamp → next animation-frame callback execution (frame-quantised; CDP transport excluded by in-page arming)',
    generatedAtIso: new Date().toISOString(),
    environment: {
      browser: 'chromium (Playwright)',
      browserVersion: browser.version(),
      os: `${process.platform}/${process.arch}`,
      node: process.version,
      userAgent,
      viewport: page.viewportSize(),
    },
    fixture: 'FIXTURE-LONG',
    warmupPressesDiscarded: WARMUP_PRESSES,
    measuredPresses: MEASURED_PRESSES,
    statistics: Object.fromEntries(
      Object.entries(stats).map(([k, v]) => [k, Math.round(v * 100) / 100]),
    ),
    threshold: null,
    thresholdNote:
      'PF-001 defines measurement, not a budget. No pass/fail latency threshold is asserted; compare distributions across runs/machines recorded here.',
  };
  mkdirSync('benchmark-results', { recursive: true });
  writeFileSync(join('benchmark-results', 'pf001.json'), JSON.stringify(report, null, 2));
  console.log('PF-001 RESULT', JSON.stringify(report.statistics));
});
