import { test, expect } from '@playwright/test';
import { mockApiInsights } from './mocks';

test.describe('Responsive Layout', () => {
  test.beforeEach(async ({ page }) => {
    await mockApiInsights(page);
  });

  test('hides sidebar on mobile viewport and keeps it visible on desktop', async ({ page }) => {
    // Desktop Viewport
    await page.setViewportSize({ width: 1280, height: 720 });
    await page.goto('/');
    await expect(page.locator('aside')).toBeVisible();

    // Mobile Viewport
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/');
    await expect(page.locator('aside')).toBeHidden();

    // Verify main app content is still visible on mobile
    await expect(page.getByRole('heading', { name: 'Stadium Operations Command Center' })).toBeVisible();
  });
});