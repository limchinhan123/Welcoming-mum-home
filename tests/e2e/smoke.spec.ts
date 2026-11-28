import { expect, test, type Page } from '@playwright/test';

function watchConsole(page: Page): string[] {
  const errors: string[] = [];
  page.on('pageerror', (err) => errors.push(err.message));
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(msg.text());
  });
  return errors;
}

test('full session reaches stickers', async ({ page }) => {
  const errors = watchConsole(page);
  await page.goto('/?seed=1&skipIntro=1&test=1&fast=1');
  await page.getByRole('button', { name: 'Play' }).click();
  await page.getByRole('button', { name: 'Go!' }).click();
  await page.waitForFunction(() => window.__game?.state.fsm === 'PLAYING');

  const deadline = Date.now() + 70_000;
  while (Date.now() < deadline) {
    const fsm = await page.evaluate(() => window.__game?.state.fsm ?? '');
    if (fsm === 'STICKERS') break;
    if (fsm === 'PLAYING' || fsm === 'TEAM_TURN') {
      const lane = await page.evaluate(() => {
        const session = window.__game?.state.session;
        if (session?.lanes.brandon.current) return 'brandon' as const;
        return 'rae' as const;
      });
      await page.evaluate((who) => window.__game?.answerCorrect(who), lane);
    }
    await page.waitForTimeout(40);
  }

  await page.waitForFunction(() => window.__game?.state.fsm === 'STICKERS');
  await expect(page.locator('#screen-stickers')).toBeVisible();
  const text = (await page.locator('body').innerText()).toLowerCase();
  expect(text).not.toContain('wrong');
  expect(text).not.toContain('incorrect');
  expect(text).not.toContain('game over');
  expect(errors, errors.join('\n')).toEqual([]);
});

test('reload resumes the same lock', async ({ page }) => {
  const errors = watchConsole(page);
  await page.goto('/?seed=1&skipIntro=1&test=1&fast=1');
  await page.getByRole('button', { name: 'Play' }).click();
  await page.getByRole('button', { name: 'Go!' }).click();
  await page.waitForFunction(() => window.__game?.state.fsm === 'PLAYING');
  const before = await page.evaluate(() => window.__game?.state.session?.lockIndex ?? -1);
  await page.evaluate(() => window.__game?.answerCorrect('rae'));
  await page.reload();
  await page.getByRole('button', { name: 'Keep going' }).click();
  await page.waitForFunction(() => window.__game?.state.fsm === 'PLAYING');
  const after = await page.evaluate(() => window.__game?.state.session?.lockIndex ?? -2);
  expect(after).toBe(before);
  expect(errors, errors.join('\n')).toEqual([]);
});
