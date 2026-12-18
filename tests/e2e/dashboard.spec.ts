import { expect, test } from '@playwright/test';
import { horizontalOverflow, resetEmulators, signInAllowed } from './support';

test.beforeEach(async ({ request }) => resetEmulators(request));

test('habits, water and to-dos are saved and survive a reload', async ({ page, request }) => {
  await signInAllowed(page, request);

  await page.getByRole('button', { name: 'Add habit' }).click();
  const dialog = page.getByRole('dialog');
  await dialog.getByLabel('Title').fill('Read a very long book before going to sleep tonight');
  await dialog.getByRole('button', { name: 'Add habit' }).click();
  await page.getByRole('checkbox', { name: /Read a very long book/ }).check();
  await expect(page.getByText('Every habit done today')).toBeVisible();

  // A click on the title, not just the ring, toggles the habit.
  const title = page.getByText('Read a very long book before going to sleep tonight').last();
  await title.click({ force: true });
  await expect(page.getByRole('checkbox', { name: /Read a very long book/ })).not.toBeChecked();
  await title.click({ force: true });
  await expect(page.getByRole('checkbox', { name: /Read a very long book/ })).toBeChecked();

  await page.getByRole('button', { name: '+ Pour a glass' }).click();

  await page.keyboard.press('Control+k');
  await dialog.getByRole('button', { name: 'To-do' }).click();
  await dialog.getByLabel('New to-do').fill('Pay rent');
  await dialog.getByRole('button', { name: 'Add to-do' }).click();
  await expect(page.getByRole('checkbox', { name: 'Pay rent' })).toBeVisible();
  expect(await horizontalOverflow(page)).toBeLessThanOrEqual(0);

  await page.reload();

  await expect(page.getByRole('checkbox', { name: /Read a very long book/ })).toBeChecked();
  await expect(page.getByText('1 of 8 glasses')).toBeVisible();
  await expect(page.getByRole('checkbox', { name: 'Pay rent' })).toBeVisible();

  await page.getByRole('button', { name: /Edit Read a very long book/ }).click();
  await page.getByRole('button', { name: 'Remove habit' }).click();
  await page.getByRole('button', { name: 'Remove and delete history' }).click();
  await expect(page.getByText('Plant your first habit')).toBeVisible();
});

test('works from the keyboard and stays still with reduced motion', async ({ page, request }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await signInAllowed(page, request);

  await page.getByRole('button', { name: 'Add habit' }).press('Enter');
  await page.keyboard.type('Stretch');
  await page.keyboard.press('Enter');
  await page.getByRole('checkbox', { name: /Stretch/ }).press('Space');

  await expect(page.getByText('Every habit done today')).toBeVisible();
  const running = await page.evaluate(
    () => document.getAnimations().filter((animation) => animation.playState === 'running').length,
  );
  expect(running).toBe(0);
});
