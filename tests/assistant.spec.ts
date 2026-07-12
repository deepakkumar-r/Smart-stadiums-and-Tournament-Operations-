import { test, expect } from '@playwright/test';
import { mockApiInsights } from './mocks';

test.describe('Operations Assistant', () => {
  test.beforeEach(async ({ page }) => {
    await mockApiInsights(page);
  });

  test('page loads', async ({ page }) => {
    await page.goto('/operations-assistant');
    await expect(
      page.getByRole('heading', {
        name: 'Stadium Command Assistant',
      })
    ).toBeVisible();
  });

  test('shows assistant brief and snapshot context', async ({ page }) => {
    await page.goto('/operations-assistant');
    await expect(page.getByText('Operational response boundary')).toBeVisible();
    await expect(page.getByText('Dashboard context')).toBeVisible();
  });

  test('can send operational questions and receive mock AI responses', async ({ page }) => {
    await page.goto('/operations-assistant');

    // Fill in a question
    const textarea = page.getByPlaceholder(/Ask about gates/i);
    await textarea.fill('Why is Gate C becoming crowded?');

    // Click send
    const sendButton = page.getByRole('button', { name: /Send to StadiumPilot AI/i });
    await sendButton.click();

    // Verify response loads
    await expect(page.getByText('Operations assistant analyzed gate pressure and recommends reassigning marshals.')).toBeVisible();
    await expect(page.getByText('Priority Elevated')).toBeVisible();
  });

  test('can clear conversation back to welcome message', async ({ page }) => {
    await page.goto('/operations-assistant');

    // Send a message first
    const textarea = page.getByPlaceholder(/Ask about gates/i);
    await textarea.fill('Hello AI assistant');
    await page.getByRole('button', { name: /Send to StadiumPilot AI/i }).click();

    // Verify message is there
    await expect(page.getByText('Hello AI assistant')).toBeVisible();

    // Clear conversation
    await page.getByRole('button', { name: /Clear conversation/i }).click();

    // Verify message is gone, and welcome message remains
    await expect(page.getByText('Hello AI assistant')).not.toBeVisible();
    await expect(page.getByText('Stadium command assistant online')).toBeVisible();
  });
});