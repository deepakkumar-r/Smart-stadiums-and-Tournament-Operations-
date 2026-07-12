import { test, expect } from '@playwright/test';
import { mockApiInsights } from './mocks';

test.describe('Reports', () => {
  test.beforeEach(async ({ page }) => {
    await mockApiInsights(page);
  });

  test('loads report studio and renders generated report data', async ({ page }) => {
    await page.goto('/reports');

    // Heading should be visible
    await expect(
      page.getByRole('heading', {
        name: 'AI Operations Report Studio',
      })
    ).toBeVisible();

    // Verify mock content is rendered in the report card after loading
    await expect(page.getByText('Professional stadium operations briefing')).toBeVisible();
    await expect(page.getByText('North Gate is under watch while other gates are currently stable.')).toBeVisible();
    await expect(page.getByText('Volunteer Deployment Summary')).toBeVisible();
  });

  test('generate report and export buttons are functional', async ({ page }) => {
    await page.goto('/reports');

    // Wait for buttons to render
    const generateButton = page.getByRole('button', { name: /Generate Report/i });
    await expect(generateButton).toBeVisible();

    // Verify other export buttons exist
    await expect(page.getByRole('button', { name: /Copy/i })).toBeVisible();
    await expect(page.getByRole('button', { name: /JSON/i })).toBeVisible();
    await expect(page.getByRole('button', { name: /Export PDF/i })).toBeVisible();
  });
});