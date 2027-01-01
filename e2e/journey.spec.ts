import { expect, test } from '@playwright/test';
import { FALLBACK as en } from '../src/lib/i18n/dictionaries';

// The copy the suite runs on has no story file, so this also covers a tree without one.
test('asks for a person when the tree has no story', async ({ page }) => {
  await page.goto('/wedin/journey');
  await expect(page.getByRole('alert')).toHaveText(en.journey.nobody);
  await expect(page.getByRole('link', { name: en.journey.toTree })).toBeVisible();
});

test('plays the years backwards from a person and stops when the year is set by hand', async ({ page }) => {
  await page.goto('/wedin/journey/I500003');
  const year = page.getByRole('slider', { name: en.journey.year });
  const from = Number(await year.inputValue());
  expect(from).toBe(0);
  const start = Number(await year.getAttribute('aria-valuetext'));
  await page.getByRole('button', { name: en.journey.play }).click();
  await expect.poll(async () => Number(await year.inputValue())).toBeGreaterThan(from);
  await year.fill(String(start - 1800));
  await expect(page.getByRole('button', { name: en.journey.play })).toBeVisible();
  await expect(year).toHaveAttribute('aria-valuetext', '1800');
});

test('stands still on its own, and says that no chapters are written', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/wedin/journey/I500003');
  const year = page.getByRole('slider', { name: en.journey.year });
  const from = await year.inputValue();
  await expect(page.getByText(en.journey.noChapters)).toBeVisible();
  await page.waitForTimeout(600);
  await expect(year).toHaveValue(from);
});

test('is drawn as a tree when the settings say so, and remembers it', async ({ page }) => {
  await page.goto('/wedin/settings');
  await expect(page.getByRole('radio', { name: en.journey.asMap })).toBeChecked();
  await page.getByRole('radio', { name: en.journey.asTree }).click();
  await page.goto('/wedin/journey/I500003');
  await expect(page.getByRole('img', { name: en.journey.sceneLabelTree })).toBeVisible();

  // The same choice sits on the page itself.
  await page.getByRole('button', { name: en.journey.map, exact: true }).click();
  await expect(page.getByRole('img', { name: en.journey.sceneLabel })).toBeVisible();
  await expect(page.getByRole('button', { name: en.journey.map, exact: true })).toHaveAttribute('aria-pressed', 'true');
});
