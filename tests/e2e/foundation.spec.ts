import { expect, test } from '@playwright/test';
import { horizontalOverflow, resetEmulators, signInAllowed } from './support';

test.beforeEach(async ({ request }) => resetEmulators(request));

test('an account must be allowlisted, then can sign in, navigate and sign out', async ({
  page,
  request,
}) => {
  await signInAllowed(page, request);

  await page.getByRole('link', { name: 'Settings' }).click();
  await expect(page.getByRole('heading', { name: 'Settings' })).toBeVisible();
  expect(await horizontalOverflow(page)).toBeLessThanOrEqual(0);

  await page.getByRole('button', { name: 'Sign out' }).click();
  await expect(page.getByRole('button', { name: 'Sign in with Google' })).toBeVisible();
});
