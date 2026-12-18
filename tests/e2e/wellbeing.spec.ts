import { expect, test, type Page } from '@playwright/test';
import { expectStored, horizontalOverflow, resetEmulators, signInAllowed } from './support';

test.beforeEach(async ({ request }) => resetEmulators(request));

const noOverflow = async (page: Page) =>
  expect(await horizontalOverflow(page)).toBeLessThanOrEqual(0);

test('sleep, mood, steps, journal and meals are saved and survive a reload', async ({
  page,
  request,
}) => {
  const userId = await signInAllowed(page, request);

  await page.getByLabel('Hours slept').fill('8');
  await page.getByTitle('Good', { exact: true }).click();
  await page.getByLabel('Steps today').fill('10500');
  await page.getByLabel('Steps today').press('Enter');
  // Sleep 5, mood 5 and steps 10.
  await expect(page.getByText('20 earned today')).toBeVisible();

  const card = await page.locator('.slot', { has: page.locator('.steps') }).boundingBox();
  const screen = page.viewportSize()!;
  expect((card!.width * card!.height) / (screen.width * screen.height)).toBeLessThanOrEqual(0.1);
  await noOverflow(page);
  // Every card gets the same column width or more; none is squeezed into an extra column.
  const widths = await page
    .locator('.slot')
    .evaluateAll((slots) => slots.map((s) => s.clientWidth));
  expect(Math.min(...widths)).toBeGreaterThanOrEqual(Math.min(250, screen.width - 80));

  await page.getByRole('link', { name: 'Journal' }).click();
  await expect(page.getByRole('radio', { name: 'Good' })).toBeChecked();
  await page.getByLabel('Good thing 1').fill('Morning walk');
  await page.getByRole('button', { name: 'Save' }).click();
  await expect(page.getByText('Saved', { exact: true })).toBeVisible();
  await noOverflow(page);

  await page.getByRole('link', { name: 'Health' }).click();
  // Date, time and meal line up, in Safari's engine (iPad) as well as Chrome's.
  const fields = page.locator('form.form .row input, form.form .row select');
  await expect(fields).toHaveCount(3);
  const heights = await fields.evaluateAll((all) =>
    all.map((field) => Math.round(field.getBoundingClientRect().height)),
  );
  expect(Math.max(...heights) - Math.min(...heights)).toBeLessThanOrEqual(1);
  await page.getByLabel('What did you have?').fill('Porridge with berries');
  for (const group of ['Protein?', 'Fibre?', 'Carbs?'])
    await page.getByRole('group', { name: group }).getByLabel('Yes').check();
  await page.getByRole('group', { name: 'Where from?' }).getByLabel('Home cooked').check();
  await page.getByRole('button', { name: 'Log meal' }).click();
  await expect(page.getByText('+20 XP')).toBeVisible();
  await noOverflow(page);

  await expectStored(request, userId, 'meals');
  await page.reload();
  await expect(page.getByRole('listitem').filter({ hasText: 'Porridge' })).toBeVisible();
  await expect(page.getByLabel('Steps on that day')).toHaveValue('10500');

  await page.getByRole('link', { name: 'Journal' }).click();
  await expect(page.getByLabel('Good thing 1')).toHaveValue('Morning walk');

  await page.getByRole('link', { name: 'Today' }).click();
  await expect(page.getByLabel('Hours slept')).toHaveValue('8');
});

test('a breathing session can be paused and left', async ({ page, request }) => {
  await signInAllowed(page, request);

  await page.getByRole('button', { name: 'Begin' }).click();
  await page.getByRole('button', { name: 'Pause' }).click();
  await expect(page.getByText('Paused')).toBeVisible();
  await page.getByRole('link', { name: 'Settings' }).click();
  await page.getByRole('link', { name: 'Today' }).click();

  await expect(page.getByRole('button', { name: 'Begin' })).toBeVisible();
  await expect(page.getByText('No session yet today')).toBeVisible();
});
