import { expect, test } from '@playwright/test';

test('keeps the Fabric sample inside the page and exports after dragging', async ({ page }, testInfo) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Preview editor workspace' }).click();
  await expect(page.getByRole('status')).toContainText('Ready.');

  const canvas = page.locator('#fabric-canvas');
  const englishInkLeft = () => canvas.evaluate((element: HTMLCanvasElement) => {
    const context = element.getContext('2d');
    if (!context) throw new Error('Missing Fabric canvas context');
    const { width, height, data } = context.getImageData(0, 180, element.width, 80);
    // Scan the row reserved for the English sample, away from the Arabic labels.
    for (let x = 0; x < width; x++) {
      for (let y = 0; y < height; y++) {
        const offset = 4 * (y * width + x);
        if (data[offset] < 100 && data[offset + 3] > 200) return x;
      }
    }
    return -1;
  });

  const initialLeft = await englishInkLeft();
  expect(initialLeft).toBeGreaterThanOrEqual(60);
  expect(initialLeft).toBeLessThan(75);
  await page.screenshot({ path: testInfo.outputPath('spike.png'), fullPage: true });

  const bounds = await canvas.boundingBox();
  if (!bounds) throw new Error('Fabric canvas is hidden');
  const x = bounds.x + 90;
  const y = bounds.y + 202;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + 45, y, { steps: 8 });
  await page.mouse.up();
  await expect.poll(englishInkLeft).toBe(initialLeft + 45);

  const [download] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: 'Export Fabric scene to PDF' }).click(),
  ]);
  await download.saveAs(testInfo.outputPath('arabic-spike-a3.pdf'));
  await expect(page.getByRole('status')).toContainText('Downloaded fabric PDF.');
});
