import { expect, test } from '@playwright/test';
import { expectStored, horizontalOverflow, resetEmulators, signInAllowed } from './support';

test.beforeEach(async ({ request }) => resetEmulators(request));

test('events, timed habits and dated to-dos show on the calendar and timeline', async ({
  page,
  request,
}) => {
  const userId = await signInAllowed(page, request);
  const dialog = page.getByRole('dialog');

  await page.getByRole('button', { name: 'Add habit' }).click();
  await dialog.getByLabel('Title').fill('Gym');
  await dialog.getByLabel('Time of day (optional)').fill('18:00');
  await dialog.getByRole('button', { name: 'Add habit' }).click();

  await page.getByRole('button', { name: 'Set a date and time' }).click();
  await page.getByLabel('New to-do').fill('Send invoice');
  await page.getByLabel('Time', { exact: true }).fill('16:00');
  await page.getByRole('button', { name: 'Add to-do' }).click();

  await page.getByRole('link', { name: 'Calendar' }).click();
  // Today has its own "Add event" button, so wait until the Calendar page has replaced it.
  await expect(page.getByRole('button', { name: 'Calendars' })).toBeVisible();
  await page.getByRole('button', { name: 'Add event' }).click();
  await dialog.getByLabel('Title').fill('Team stand-up');
  await dialog.getByLabel('Starts').fill('09:30');
  await dialog.getByLabel('Ends at').fill('10:00');
  await dialog.getByRole('button', { name: 'Add event' }).click();

  await expect(page.getByRole('button', { name: /Team stand-up/ })).toBeVisible();
  await expect(page.getByText('🌱 Gym').first()).toBeVisible();
  await expect(page.getByRole('checkbox', { name: /Send invoice/ })).toBeVisible();
  // No block is squeezed so far that its title wraps letter by letter.
  const narrowest = await page
    .locator('.block')
    .evaluateAll((blocks) => Math.min(...blocks.map((block) => block.clientWidth)));
  expect(narrowest).toBeGreaterThan(40);
  expect(await horizontalOverflow(page)).toBeLessThanOrEqual(0);

  await expectStored(request, userId, 'events');
  await page.reload();
  await expect(page.getByRole('button', { name: /Team stand-up/ })).toBeVisible();

  await page.getByRole('link', { name: 'Today' }).click();
  const timeline = page.locator('.timeline');
  await expect(timeline.getByRole('button', { name: /Team stand-up/ })).toBeVisible();
  await timeline.getByRole('checkbox', { name: /Send invoice/ }).check();
  await expect(page.getByText(/earned today/)).toHaveText('5 earned today');
  expect(await horizontalOverflow(page)).toBeLessThanOrEqual(0);

  await timeline.getByRole('button', { name: /Team stand-up/ }).click();
  await dialog.getByRole('button', { name: 'Delete event' }).click();
  await expect(timeline.getByRole('button', { name: /Team stand-up/ })).toHaveCount(0);
});
