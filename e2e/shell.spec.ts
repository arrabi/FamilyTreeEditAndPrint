import { expect, test } from '@playwright/test';

test('opens the editor and returns to setup with keyboard focus', async ({ page }, testInfo) => {
  await page.goto('/');

  const setup = page.getByRole('heading', { name: '1. Open your family tree' });
  const editor = page.getByRole('heading', { name: 'Editor workspace' });
  const openEditor = page.getByRole('button', { name: 'Preview editor workspace' });
  const backToSetup = page.getByRole('button', { name: 'Back to setup' });

  await expect(page).toHaveTitle('Artistic Family Tree');
  await expect(page.getByRole('banner').getByRole('link', { name: 'Artistic Family Tree' })).toBeVisible();
  await expect(setup).toBeVisible();
  await expect(editor).toBeHidden();

  await openEditor.press('Enter');
  await expect(editor).toBeVisible();
  await expect(setup).toBeHidden();
  await expect(backToSetup).toBeFocused();

  await page.keyboard.press('Enter');
  await expect(setup).toBeVisible();
  await expect(editor).toBeHidden();
  await expect(openEditor).toBeFocused();
  await page.screenshot({ path: testInfo.outputPath('setup.png') });
});
