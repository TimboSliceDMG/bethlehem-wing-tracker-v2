import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test.describe('Bethlehem Wing Tracker Smoke & A11y', () => {
  test('renders cleanly with zero runtime errors and supports views, filters, and spinner modal', async ({
    page,
  }) => {
    const pageErrors: string[] = [];
    page.on('pageerror', (err) => pageErrors.push(err.message));

    await page.goto('/');

    await expect(
      page.getByRole('heading', { name: /bethlehem wing tracker/i })
    ).toBeVisible();

    // Switch List -> Rankings -> List
    await page.getByRole('button', { name: 'Rankings' }).click();
    await expect(page.getByText(/leaderboard/i).first()).toBeVisible();
    await page.getByRole('button', { name: 'List' }).click();

    // Open and close Pick Spot spinner modal
    await page.getByRole('button', { name: 'Pick Spot' }).click();
    await expect(page.getByRole('heading', { name: /tonight's wing picker/i })).toBeVisible();
    await page.getByRole('button', { name: 'Close spinner' }).click();
    await expect(page.getByRole('heading', { name: /tonight's wing picker/i })).toBeHidden();

    // Filter by Wing Night day pill and reset
    await page.getByRole('button', { name: 'Thu', exact: true }).click();
    await page.getByRole('button', { name: 'All', exact: true }).first().click();

    expect(pageErrors).toEqual([]);
  });

  test('passes automated axe accessibility scan with zero serious or critical violations', async ({
    page,
  }) => {
    // Settle GSAP stagger entrances so axe measures final rendered contrast
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    await expect(
      page.getByRole('heading', { name: /bethlehem wing tracker/i })
    ).toBeVisible();

    const results = await new AxeBuilder({ page }).analyze();
    const blocking = results.violations.filter(
      (v) => v.impact === 'serious' || v.impact === 'critical'
    );

    if (blocking.length > 0) {
      const summary = blocking
        .map((v) => `${v.id} (${v.impact}): ${v.description} [${v.nodes.length} nodes]`)
        .join('\n');
      expect(blocking, `Accessibility violations found:\n${summary}`).toEqual([]);
    }
  });
});
