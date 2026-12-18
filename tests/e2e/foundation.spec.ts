import { expect, test } from '@playwright/test';

const firestore = 'http://127.0.0.1:8080';
const project = 'projects/demo-planner';

test.beforeEach(async ({ request }) => {
  await request.delete(`${firestore}/emulator/v1/${project}/databases/(default)/documents`);
  await request.delete(`http://127.0.0.1:9099/emulator/v1/${project}/accounts`);
});

test('an account must be allowlisted, then can sign in, navigate and sign out', async ({
  page,
  request,
}) => {
  await page.goto('./');
  await page.getByRole('button', { name: 'Sign in with Google' }).click();

  const userId = await page.getByTestId('user-id').innerText();
  const seeded = await request.patch(
    `${firestore}/v1/${project}/databases/(default)/documents/allowlist/${userId}`,
    {
      headers: { Authorization: 'Bearer owner' },
      data: { fields: { owner: { booleanValue: true } } },
    },
  );
  expect(seeded.ok()).toBe(true);
  await page.getByRole('button', { name: 'Check again' }).click();

  await expect(page.getByRole('heading', { name: 'Today' })).toBeVisible();
  await page.getByRole('link', { name: 'Settings' }).click();
  await expect(page.getByRole('heading', { name: 'Settings' })).toBeVisible();

  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - window.innerWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);

  await page.getByRole('button', { name: 'Sign out' }).click();
  await expect(page.getByRole('button', { name: 'Sign in with Google' })).toBeVisible();
});
