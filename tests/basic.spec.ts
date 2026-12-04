import { test, expect } from '@playwright/test';

test('homepage has correct title', async ({ page }) => {
  await page.goto('http://localhost:3000');
  await expect(page).toHaveTitle(/SIAC-ES/);
});

test('login page is accessible', async ({ page }) => {
  await page.goto('http://localhost:3000/login');
  await expect(page.locator('h1')).toContainText('Iniciar Sesión');
});
