import { expect, test } from '@playwright/test';
import { horizontalOverflow, resetEmulators, signInAllowed } from './support';

test.beforeEach(async ({ request }) => resetEmulators(request));

test('ticking a habit earns XP and a trophy that stay after a reload', async ({
  page,
  request,
}) => {
  await signInAllowed(page, request);
  await expect(page.getByText('0 of 50 XP')).toBeVisible();

  await page.getByRole('button', { name: 'Add habit' }).click();
  const dialog = page.getByRole('dialog');
  await dialog.getByLabel('Title').fill('Deep work');
  await dialog.getByLabel('Type').selectOption('minutes');
  await dialog.getByLabel('Minutes to reach').fill('1');
  await dialog.getByRole('button', { name: 'Add habit' }).click();

  await page.getByRole('button', { name: 'Start timer for Deep work' }).click();
  await page.getByRole('button', { name: 'Pause timer for Deep work' }).click();
  await page.getByRole('checkbox', { name: 'Deep work done' }).check();

  await expect(
    page.getByText('Trophy unlocked').or(page.getByText('trophies unlocked')),
  ).toBeVisible();
  await expect(page.getByText('30 earned today')).toBeVisible();
  expect(await horizontalOverflow(page)).toBeLessThanOrEqual(0);

  await page.reload();
  await expect(page.getByText('30 of 50 XP')).toBeVisible();

  await page.getByRole('link', { name: 'Trophies' }).click();
  await expect(page.getByText('2 of 10 unlocked')).toBeVisible();
  expect(await horizontalOverflow(page)).toBeLessThanOrEqual(0);
});
