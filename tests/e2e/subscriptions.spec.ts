import { expect, test } from '@playwright/test';
import { expectStored, horizontalOverflow, resetEmulators, signInAllowed } from './support';

test.beforeEach(async ({ request }) => resetEmulators(request));

const two = (value: number) => String(value).padStart(2, '0');

test('an outside calendar can be added by link and stays after a reload', async ({
  page,
  request,
}) => {
  const now = new Date();
  const today = `${now.getFullYear()}${two(now.getMonth() + 1)}${two(now.getDate())}`;
  // Stands in for the relay, which only runs on Cloudflare.
  await page.route('https://relay.test/**', (route) =>
    route.fulfill({
      status: 200,
      contentType: 'text/calendar',
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Headers': 'Authorization, Content-Type',
      },
      body: [
        'BEGIN:VCALENDAR',
        'VERSION:2.0',
        'X-WR-CALNAME:Work',
        'BEGIN:VEVENT',
        'UID:1',
        'SUMMARY:Quarterly planning',
        `DTSTART:${today}T140000`,
        `DTEND:${today}T150000`,
        'END:VEVENT',
        'END:VCALENDAR',
      ].join('\r\n'),
    }),
  );
  const userId = await signInAllowed(page, request);

  await page.getByRole('link', { name: 'Calendar' }).click();
  await page.getByRole('button', { name: 'Calendars' }).click();
  const dialog = page.getByRole('dialog');
  await dialog.getByLabel('Calendar link (iCal or .ics)').fill('https://example.com/work.ics');
  await dialog.getByRole('button', { name: 'Check link' }).click();
  await dialog.getByRole('button', { name: 'Add calendar' }).click();
  await expect(dialog.getByRole('checkbox', { name: 'Show Work' })).toBeChecked();
  expect(await horizontalOverflow(page)).toBeLessThanOrEqual(0);
  await dialog.getByRole('button', { name: 'Close' }).click();

  await expect(page.getByTitle('Quarterly planning (Work)')).toBeVisible();
  await expectStored(request, userId, 'calendarSubscriptions');
  await page.reload();
  await expect(page.getByTitle('Quarterly planning (Work)')).toBeVisible();

  await page.getByRole('link', { name: 'Today' }).click();
  await expect(page.locator('.timeline').getByTitle('Quarterly planning (Work)')).toBeVisible();
});
