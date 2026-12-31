import fs from 'node:fs';
import { test, expect } from '@playwright/test';
import { FATHER } from './fixtures';

// Mutating test — runs against the .e2e copy (see e2e/global-setup.ts).
test.skip(!fs.existsSync('trees/wedin.db'), 'trees/wedin.db is missing — run npm run import first');

test('a change made today is on the start page, and leads to the person', async ({ page, request }) => {
  const res = await request.patch(`/api/persons/${FATHER.id}?tree=wedin`, { data: { note: 'Changed by the history test' } });
  expect(res.ok()).toBe(true);

  await page.goto('/wedin');
  const log = page.getByRole('region', { name: 'What has been done' });
  const newest = log.getByRole('listitem').filter({ has: page.getByRole('heading', { level: 3 }) }).first();
  const toggle = newest.getByRole('button', { name: /Show the people/ });
  await toggle.focus();
  await page.keyboard.press('Enter');
  await expect(newest.getByRole('button', { name: 'Hide the people' })).toHaveAttribute('aria-expanded', 'true');

  await log.getByRole('link', { name: 'Show the whole history' }).click();
  await expect(page).toHaveURL(/\/wedin\/history$/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('What has been done');

  await page.getByLabel('Search for a name').fill(FATHER.name);
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/q=Testfar/);
  await expect(page.getByText('Changed by the history test')).toBeVisible();
  await page.getByRole('link', { name: FATHER.name, exact: true }).first().click();
  await expect(page).toHaveURL(new RegExp(`/wedin/person/${FATHER.id}$`));
});

test('a name nobody has says so', async ({ page }) => {
  await page.goto('/wedin/history?q=zzzznobody');
  await expect(page.getByText('No changes found for that name.')).toBeVisible();
});
