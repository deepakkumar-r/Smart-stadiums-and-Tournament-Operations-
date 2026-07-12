import { test, expect } from '@playwright/test';
import { mockApiInsights } from './mocks';

test.describe('Settings', () => {
  test.beforeEach(async ({ page }) => {
    await mockApiInsights(page);
  });

  test('loads settings page successfully', async ({ page }) => {
    await page.goto('/settings');
    await expect(
      page.getByRole('heading', {
        name: 'Operations Control Center',
      })
    ).toBeVisible();
  });

  test('AI controls render properly', async ({ page }) => {
    await page.goto('/settings');

    // Avoid strict mode violation by locating specific AI controls
    await expect(page.getByText('Enable AI Recommendations', { exact: true })).toBeVisible();
    await expect(page.getByText('Enable AI Operations Assistant', { exact: true })).toBeVisible();

    const recSwitch = page.getByText('Enable AI Recommendations', { exact: true }).locator('xpath=../..').getByRole('switch');
    await expect(recSwitch).toBeVisible();
    await expect(recSwitch).toHaveAttribute('aria-checked', 'true');
  });

  test('disabling AI recommendations hides them on the dashboard', async ({ page }) => {
    await page.goto('/settings');

    // Locate and toggle the AI recommendations switch to off
    const recSwitch = page.getByText('Enable AI Recommendations', { exact: true }).locator('xpath=../..').getByRole('switch');
    await recSwitch.click();
    await expect(recSwitch).toHaveAttribute('aria-checked', 'false');

    // Go to dashboard
    await page.goto('/');

    // Verify recommendations engine disabled message is shown
    await expect(page.getByText('The recommendation engine is currently disabled in Settings')).toBeVisible();
  });

  test('disabling AI assistant shows disable alert on assistant page', async ({ page }) => {
    await page.goto('/settings');

    // Locate and toggle the AI assistant switch to off
    const assistantSwitch = page.getByText('Enable AI Operations Assistant', { exact: true }).locator('xpath=../..').getByRole('switch');
    await assistantSwitch.click();
    await expect(assistantSwitch).toHaveAttribute('aria-checked', 'false');

    // Go to assistant
    await page.goto('/operations-assistant');

    // Verify disabled alert message is visible
    await expect(page.getByText('The AI Operations Assistant is currently disabled in Settings')).toBeVisible();
  });

  test('can restore settings to defaults', async ({ page }) => {
    await page.goto('/settings');

    // Change a setting
    const recSwitch = page.getByText('Enable AI Recommendations', { exact: true }).locator('xpath=../..').getByRole('switch');
    await recSwitch.click();
    await expect(recSwitch).toHaveAttribute('aria-checked', 'false');

    // Click restore defaults button
    await page.getByRole('button', { name: /Restore Default Settings/i }).click();

    // Verify setting reverted to true
    await expect(recSwitch).toHaveAttribute('aria-checked', 'true');
  });
});