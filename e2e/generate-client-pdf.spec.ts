import { test } from '@playwright/test';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const docsDir = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '../../docs/client-deliverable',
);

test('generate client PDF', async ({ page }) => {
  test.setTimeout(120_000);

  const htmlPath = path.join(docsDir, 'generate-pdf.html');
  await page.goto(`file:///${htmlPath.replace(/\\/g, '/')}`, {
    waitUntil: 'networkidle',
  });

  await page.waitForTimeout(2000);

  await page.pdf({
    path: path.join(docsDir, 'Khelgaon-MPKG-Platform-Guide.pdf'),
    format: 'A4',
    printBackground: true,
    margin: { top: '0', right: '0', bottom: '0', left: '0' },
    preferCSSPageSize: true,
  });
});
