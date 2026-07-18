import { test, expect } from '@playwright/test';
import { mockApiInsights } from './mocks';

test.describe('Navigation', () => {
  test.beforeEach(async ({ page }) => {
    await mockApiInsights(page);
  });

  test('UI-driven navigation works across all main screens via sidebar', async ({ page }) => {
    // Start at dashboard
    await page.goto('/');
    await expect(page).toHaveURL('/');
    await expect(page.getByRole('heading', { name: 'Stadium Operations Command Center' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Dashboard' })).toHaveAttribute('aria-current', 'page');

    // Navigate to AI Operations Assistant
    await page.getByRole('link', { name: 'AI Operations Assistant' }).click();
    await expect(page).toHaveURL(/operations-assistant/);
    await expect(page.getByRole('heading', { name: 'Stadium Command Assistant' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'AI Operations Assistant' })).toHaveAttribute('aria-current', 'page');

    // Navigate to Reports
    await page.getByRole('link', { name: 'Reports' }).click();
    await expect(page).toHaveURL(/reports/);
    await expect(page.getByRole('heading', { name: 'AI Operations Report Studio' })).toBeVisible();

    // Navigate to Settings
    await page.getByRole('link', { name: 'Settings' }).click();
    await expect(page).toHaveURL(/settings/);
    await expect(page.getByRole('heading', { name: 'Operations Control Center' })).toBeVisible();

    // Navigate back to Dashboard
    await page.getByRole('link', { name: 'Dashboard' }).click();
    await expect(page).toHaveURL('/');
    await expect(page.getByRole('heading', { name: 'Stadium Operations Command Center' })).toBeVisible();
  });
});