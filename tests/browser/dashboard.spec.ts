/**
 * Dashboard (mockup direction) regression tests: stats/milestones are
 * computed from real stored sessions — never placeholder values.
 */
import { expect, test } from '@playwright/test';
import { DIAGNOSTIC_TASKS } from '../../apps/web/src/content';

test('quick test on dashboard populates real stats and milestones', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByText('Master touch typing.')).toBeVisible();
  await expect(page.getByLabel('Quick typing test')).toBeVisible();
  // Empty state first: no fabricated numbers.
  await expect(page.locator('.stat-card').first()).toContainText('—');

  await page.getByLabel('Quick test passage').selectOption('DIA-WORD-01');
  await page.getByRole('button', { name: 'Start quick test' }).click();
  const workspaceInput = page.locator('.typing-input');
  await expect(workspaceInput).toBeEnabled({ timeout: 15_000 });
  const target = DIAGNOSTIC_TASKS.find((t) => t.id === 'DIA-WORD-01')!.targetText;
  await workspaceInput.pressSequentially(target);

  // Workspace auto-completes at full length → results view.
  await expect(page.getByLabel('Session results')).toBeVisible();

  await page.getByRole('button', { name: 'Dashboard' }).click();
  await expect(page.getByText('Master touch typing.')).toBeVisible();
  // First stat card now shows a real number instead of the placeholder.
  await expect(page.locator('.stat-card').first()).not.toContainText('—');
  await expect(page.locator('.stat-card').first()).toContainText('WPM');
  // Milestone earned from the real session.
  await expect(page.getByLabel('Milestones')).toContainText('First session');
  await expect(page.getByLabel('Milestones')).toContainText('Earned');
  // Recent activity lists the completed quick test.
  await expect(page.getByLabel('Recent activity')).toContainText('Common words & boundaries');
});

test('sidebar theme toggle switches to Chalk and back', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('Use Chalk light theme').click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'chalk');
  await page.getByLabel('Use Obsidian dark theme').click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'obsidian');
});
