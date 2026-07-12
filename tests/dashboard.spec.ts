import { test, expect } from '@playwright/test';
import { mockApiInsights } from './mocks';

test.describe('Dashboard', () => {
  test.beforeEach(async ({ page }) => {
    await mockApiInsights(page);
  });

  test('loads successfully', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveTitle(/Stadium/i);
  });

  test('shows AI Insight button', async ({ page }) => {
    await page.goto('/');
    await expect(
      page.getByRole('button', {
        name: /Generate AI Insights/i,
      })
    ).toBeVisible();
  });

  test('shows dashboard metrics', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByText('Crowd Density', { exact: true })).toBeVisible();
  });

  test('generates hero AI insights when button is clicked', async ({ page }) => {
    await page.goto('/');

    // Verify initial state
    const button = page.getByRole('button', { name: /Generate AI Insights/i });
    await expect(button).toBeVisible();
    await expect(page.getByText('No AI recommendation has been generated yet')).toBeVisible();

    // Click to generate
    await button.click();

    // Verify button changes text to indicate loading/success and mock recommendation is displayed
    await expect(page.getByText('North Gate queue pressure is elevated; keep monitoring concourse density.')).toBeVisible();
    await expect(page.getByRole('button', { name: /Generate New AI Insights/i })).toBeVisible();
  });
});