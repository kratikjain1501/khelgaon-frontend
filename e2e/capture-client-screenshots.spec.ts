import { test } from '@playwright/test';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const screenshotDir = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '../../docs/client-deliverable/screenshots',
);

const publicPages = [
  { name: '01-home', path: '/' },
  { name: '02-sports', path: '/sports' },
  { name: '03-enroll', path: '/enroll' },
  { name: '04-bookings', path: '/bookings' },
  { name: '05-fee-structure', path: '/fee-structure' },
  { name: '06-press-note', path: '/press-note' },
  { name: '07-about', path: '/about' },
  { name: '08-contact', path: '/contact' },
  { name: '09-gallery', path: '/gallery' },
  { name: '10-admin-login', path: '/admin/login' },
] as const;

test.describe('Client deliverable screenshots', () => {
  test('capture public pages', async ({ page }) => {
    test.setTimeout(120_000);

    await page.setViewportSize({ width: 1440, height: 900 });

    for (const entry of publicPages) {
      await page.goto(entry.path, { waitUntil: 'networkidle' });
      await page.waitForTimeout(800);
      await page.screenshot({
        path: path.join(screenshotDir, `${entry.name}.png`),
        fullPage: true,
      });
    }
  });

  test('capture admin dashboard', async ({ page }) => {
    test.setTimeout(120_000);

    await page.setViewportSize({ width: 1440, height: 900 });

    await page.goto('/admin/login', { waitUntil: 'networkidle' });
    await page.getByLabel(/username/i).fill('superAdmin');
    await page.getByLabel(/password/i).fill('superAdmin123');
    await page.getByRole('button', { name: /sign in|login/i }).click();
    await page.waitForURL('**/dashboard', { timeout: 30_000 });
    await page.waitForTimeout(1200);

    await page.screenshot({
      path: path.join(screenshotDir, '11-admin-dashboard.png'),
      fullPage: true,
    });

    await page.goto('/manage/bookings', { waitUntil: 'networkidle' });
    await page.waitForTimeout(1200);
    await page.screenshot({
      path: path.join(screenshotDir, '12-bookings-management.png'),
      fullPage: true,
    });

    await page.goto('/manage/enrollments', { waitUntil: 'networkidle' });
    await page.waitForTimeout(1200);
    await page.screenshot({
      path: path.join(screenshotDir, '13-enrollments-management.png'),
      fullPage: true,
    });

    await page.goto('/manage/sports', { waitUntil: 'networkidle' });
    await page.waitForTimeout(1200);
    await page.screenshot({
      path: path.join(screenshotDir, '14-sports-management.png'),
      fullPage: true,
    });

    await page.goto('/manage/workflow-actions', { waitUntil: 'networkidle' });
    await page.waitForTimeout(1200);
    await page.screenshot({
      path: path.join(screenshotDir, '15-workflow-actions.png'),
      fullPage: true,
    });
  });
});
