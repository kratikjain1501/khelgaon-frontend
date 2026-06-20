import { expect, test } from '@playwright/test';

test('redirects unauthenticated users to login', async ({ page }) => {
  await page.goto('/dashboard');
  await expect(page).toHaveURL(/\/login$/);
  await expect(page.getByText('Sign in to Khelgaon')).toBeVisible();
});

test('login flow reaches dashboard', async ({ page }) => {
  await page.goto('/login');

  await page.getByLabel('Email').fill('player@khelgaon.com');
  await page.getByLabel('Password').fill('password123');
  await page.getByRole('button', { name: 'Sign in' }).click();

  await expect(page).toHaveURL(/\/dashboard$/);
  await expect(
    page.getByRole('heading', { name: 'Dashboard' }),
  ).toBeVisible();
});
