import { expect, test } from '@playwright/test';

test('redirects unauthenticated users to login', async ({ page }) => {
  await page.goto('/dashboard');
  await expect(page).toHaveURL(/\/login$/);
  await expect(page.getByText('Sign in to Khelgaon')).toBeVisible();
});

test('admin login flow reaches dashboard', async ({ page }) => {
  await page.goto('/admin/login');

  await page.getByLabel('Username').fill('superAdmin');
  await page
    .getByLabel('Password')
    .fill(process.env.E2E_ADMIN_PASSWORD ?? 'superAdmin123');
  await page.getByRole('button', { name: /sign in/i }).click();

  await expect(page).toHaveURL(/\/dashboard$/);
  await expect(
    page.getByRole('heading', { name: 'Dashboard' }),
  ).toBeVisible();
});