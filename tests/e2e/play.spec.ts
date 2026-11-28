import { expect, test, type Page } from '@playwright/test';

function watchConsole(page: Page): string[] {
  const errors: string[] = [];
  page.on('pageerror', (err) => errors.push(err.message));
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(msg.text());
  });
  return errors;
}

async function start(page: Page, seed: number): Promise<void> {
  await page.goto(`/?seed=${seed}&skipIntro=1&test=1&fast=1`);
  await page.getByRole('button', { name: 'Play' }).click();
  await page.getByRole('button', { name: 'Go!' }).click();
  await page.waitForFunction(() => window.__game?.state.fsm === 'PLAYING');
}

test('clicks through to the hug and the sticker page', async ({ page }) => {
  const errors = watchConsole(page);
  await start(page, 4);
  const deadline = Date.now() + 80_000;
  while (Date.now() < deadline) {
    const fsm = await page.evaluate(() => window.__game?.state.fsm ?? '');
    if (fsm === 'STICKERS') break;
    if (fsm === 'TEAM_TURN') {
      const ring = page.locator('.team-ring');
      if (await ring.isVisible()) await ring.click();
      await page.keyboard.press('Enter');
    } else if (fsm === 'PLAYING') {
      const who = await page.evaluate(() => {
        const session = window.__game?.state.session;
        if (session?.lanes.rae.current) return 'rae' as const;
        if (session?.lanes.brandon.current) return 'brandon' as const;
        return '' as const;
      });
      if (who === 'rae') {
        const answer = page.locator('.lane-rae [data-answer="1"]').first();
        const letter = await answer.getAttribute('data-letter');
        if (letter) await page.keyboard.press(letter);
        else await answer.click();
      } else if (who === 'brandon') {
        await page.evaluate(() => window.__game?.answerCorrect('brandon'));
      }
    }
    await page.waitForTimeout(20);
  }

  await page.waitForFunction(() => window.__game?.state.fsm === 'STICKERS');
  await expect(page.locator('#screen-stickers')).toBeVisible();
  expect(await page.locator('.sticker-rae').count()).toBeGreaterThanOrEqual(2);
  expect(await page.locator('.sticker-dad').count()).toBeGreaterThanOrEqual(2);
  await expect(page.getByRole('button', { name: 'Play again' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'All done' })).toBeVisible();
  await expect.poll(() => page.evaluate(() => document.body.dataset.moment)).toBe('hug');
  const text = (await page.locator('body').innerText()).toLowerCase();
  expect(text).not.toContain('wrong');
  expect(text).not.toContain('incorrect');
  expect(text).not.toContain('game over');
  expect(text).not.toContain('winner');
  expect(errors, errors.join('\n')).toEqual([]);
});

test('three misses still sparkle and never turn red', async ({ page }) => {
  const errors = watchConsole(page);
  await start(page, 1);
  await page.locator('.lane-rae .pillow').first().waitFor();
  for (let i = 0; i < 3; i++) {
    await page.locator('.lane-rae [data-choice="1"]:not([data-answer="1"])').first().click();
  }
  await page.waitForFunction(() => {
    const locks = window.__game?.state.session?.locks ?? [];
    return locks.some((lock) => lock.sparkles.length > 0);
  });
  const text = (await page.locator('#ui').innerText()).toLowerCase();
  expect(text).not.toMatch(/wrong|incorrect|game over|✗|✕|buzzer/);
  const marked = await page.evaluate(() =>
    [...document.querySelectorAll('.card, .pillow, .tried, .balloon')].some((el) => {
      const paint = getComputedStyle(el);
      const name = el.className.toString();
      return (
        paint.backgroundColor === 'rgb(255, 0, 0)' ||
        paint.color === 'rgb(255, 0, 0)' ||
        name.includes('wrong') ||
        name.includes('fail')
      );
    }),
  );
  expect(marked).toBe(false);
  expect(errors, errors.join('\n')).toEqual([]);
});
