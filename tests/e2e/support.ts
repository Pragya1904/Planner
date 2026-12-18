import { expect, type APIRequestContext, type Page } from '@playwright/test';

const firestore = 'http://127.0.0.1:8080';
const project = 'projects/demo-planner';

export async function resetEmulators(request: APIRequestContext) {
  await request.delete(`${firestore}/emulator/v1/${project}/databases/(default)/documents`);
  await request.delete(`http://127.0.0.1:9099/emulator/v1/${project}/accounts`);
}

/** Signs in as the test user and puts that account on the allowlist. */
export async function signInAllowed(page: Page, request: APIRequestContext) {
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
  await expect(page.getByRole('heading', { name: 'Habits' })).toBeVisible();
}

/** Measured against the device width: a phone widens its layout to fit content that overflows. */
export const horizontalOverflow = (page: Page) =>
  page.evaluate(
    (width) => document.documentElement.scrollWidth - width,
    page.viewportSize()!.width,
  );
