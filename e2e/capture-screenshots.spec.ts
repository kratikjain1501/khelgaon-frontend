import { test } from '@playwright/test';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const outputDir = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '../../docs/screenshots',
);

const publicPages = [
  { name: '01-home', path: '/' },
  { name: '02-sports', path: '/sports' },
  { name: '03-fee-structure', path: '/fee-structure' },
  { name: '04-about', path: '/about' },
  { name: '05-press-note', path: '/press-note' },
  { name: '06-contact', path: '/contact' },
  { name: '07-enroll', path: '/enroll' },
  { name: '08-bookings', path: '/bookings' },
  { name: '09-login', path: '/login' },
  { name: '10-admin-login', path: '/admin/login' },
];

test.describe('Client document screenshots', () => {
  test('capture public pages', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });

    for (const { name, path: route } of publicPages) {
      await page.goto(route);
      await page.waitForLoadState('networkidle');
      await page.waitForTimeout(800);
      await page.screenshot({
        path: path.join(outputDir, `${name}.png`),
        fullPage: true,
      });
    }
  });

  test('capture admin pages', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });

    await page.goto('/admin/login');
    await page.getByLabel(/username/i).fill('superAdmin');
    await page.getByLabel(/password/i).fill('superAdmin123');
    await page.getByRole('button', { name: /sign in|login/i }).click();
    await page.waitForURL(/dashboard/);
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(1000);

    const adminPages = [
      { name: '11-dashboard', path: '/dashboard' },
      { name: '12-manage-bookings', path: '/manage/bookings' },
      { name: '13-manage-enrollments', path: '/manage/enrollments' },
      { name: '14-manage-sports', path: '/manage/sports' },
      { name: '15-workflow-actions', path: '/manage/workflow-actions' },
    ];

    for (const { name, path: route } of adminPages) {
      await page.goto(route);
      await page.waitForLoadState('networkidle');
      await page.waitForTimeout(1000);
      await page.screenshot({
        path: path.join(outputDir, `${name}.png`),
        fullPage: true,
      });
    }
  });
});
