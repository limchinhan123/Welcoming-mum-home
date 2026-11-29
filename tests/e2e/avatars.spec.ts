import { expect, test, type Page } from '@playwright/test';

type Status = { id: string; kind: string }[];
const status = (page: Page): Promise<Status> =>
  page.evaluate(() => window.__game?.avatarStatus() ?? []);

test('family avatars are real on a normal load', async ({ page }) => {
  await page.goto('/?seed=1&skipIntro=1&test=1');
  await expect
    .poll(async () => (await status(page)).map((s) => s.kind), { timeout: 30_000 })
    .toEqual(['real', 'real', 'real']);
});

test('slow model load shows stand-ins, then swaps in the real family', async ({ page }) => {
  test.setTimeout(90_000);
  await page.route('**/models/*.glb', async (route) => {
    await new Promise((r) => setTimeout(r, 16_000));
    await route.continue();
  });
  await page.goto('/?seed=1&skipIntro=1&test=1');
  await expect.poll(() => status(page), { timeout: 40_000 }).toHaveLength(3);
  // The opening beat must not wait forever on a slow connection.
  await expect(page.getByRole('button', { name: 'Play' })).toBeVisible({ timeout: 30_000 });
  await expect
    .poll(async () => (await status(page)).map((s) => s.kind), { timeout: 45_000 })
    .toEqual(['real', 'real', 'real']);
});

test('a failed first model request is retried', async ({ page }) => {
  test.setTimeout(60_000);
  let fails = 3;
  await page.route('**/models/*.glb', async (route) => {
    if (fails-- > 0) await route.abort();
    else await route.continue();
  });
  await page.goto('/?seed=1&skipIntro=1&test=1');
  await expect
    .poll(async () => (await status(page)).map((s) => s.kind), { timeout: 45_000 })
    .toEqual(['real', 'real', 'real']);
});
