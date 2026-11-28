import { expect, test, type Page } from '@playwright/test';
import { mkdir } from 'node:fs/promises';
import path from 'node:path';

const SHOTS = path.join(process.cwd(), 'shots');

test.use({
  viewport: { width: 390, height: 844 },
  hasTouch: true,
  isMobile: true,
});

function watchConsole(page: Page): string[] {
  const errors: string[] = [];
  page.on('pageerror', (err) => errors.push(err.message));
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(msg.text());
  });
  return errors;
}

async function start(page: Page, seed: number, mode = 'together'): Promise<void> {
  await page.goto(`/?seed=${seed}&skipIntro=1&test=1&fast=1&mode=${mode}`);
  await page.getByRole('button', { name: 'Play' }).click();
  await page.getByRole('button', { name: 'Go!' }).click();
  await page.waitForFunction(() => window.__game?.state.fsm === 'PLAYING');
}

type LaneInfo = {
  who: 'rae' | 'brandon' | '';
  input: string;
  type: string;
  answer: string;
};

async function laneInfo(page: Page): Promise<LaneInfo> {
  return page.evaluate(() => {
    const session = window.__game?.state.session;
    const dad = session?.lanes.brandon.current;
    const rae = session?.lanes.rae.current;
    const q = dad ?? rae;
    if (!q) return { who: '' as const, input: '', type: '', answer: '' };
    const answer = 'answer' in q && q.answer != null ? String(q.answer) : '';
    return {
      who: (dad ? 'brandon' : 'rae') as 'brandon' | 'rae',
      input: q.input,
      type: q.type,
      answer,
    };
  });
}

/** Play the current card using only taps. Never uses keyboard.press. */
async function tapCard(page: Page): Promise<boolean> {
  const fsm = await page.evaluate(() => window.__game?.state.fsm ?? '');
  if (fsm === 'TEAM_TURN') {
    const ring = page.locator('.team-ring');
    if (await ring.isVisible()) {
      await ring.click();
      return true;
    }
    return false;
  }
  if (fsm === 'CELEBRATION' || fsm === 'STEFFI_BEAT' || fsm === 'LOCK_OPENING') {
    const skip = page.getByRole('button', { name: 'Skip' });
    if (await skip.isVisible()) await skip.click();
    return true;
  }
  if (fsm !== 'PLAYING') return false;

  const info = await laneInfo(page);
  if (info.who === 'brandon' && info.input === 'number') {
    const pad = page.locator('.lane-brandon .numpad');
    await expect(pad).toBeVisible();
    await page.locator('.lane-brandon .digit').first().click();
    for (const digit of info.answer) {
      await page.locator(`.lane-brandon .numpad [data-key="${digit}"]`).click();
    }
    const enter = page.locator('.lane-brandon .numpad [data-key="enter"]');
    await enter.scrollIntoViewIfNeeded();
    await enter.click();
    return true;
  }
  if (info.who === 'brandon') {
    const target = page
      .locator('.lane-brandon [data-answer="1"], .lane-brandon .enter-pillow, .lane-brandon .dare')
      .first();
    await target.click();
    return true;
  }
  if (info.who === 'rae') {
    const answer = page.locator('.lane-rae [data-answer="1"]').first();
    await answer.click();
    return true;
  }
  return false;
}

test('Daddy number and choice cards are playable by touch only', async ({ page }) => {
  test.setTimeout(120_000);
  const errors = watchConsole(page);
  await mkdir(SHOTS, { recursive: true });
  await start(page, 3, 'together');

  let sawNumpad = false;
  let sawDadChoice = false;
  let sawType = false;
  const deadline = Date.now() + 100_000;

  while (Date.now() < deadline) {
    const fsm = await page.evaluate(() => window.__game?.state.fsm ?? '');
    if (fsm === 'STICKERS') break;

    if (fsm === 'PLAYING') {
      const info = await laneInfo(page);
      if (info.who === 'brandon' && info.input === 'number' && !sawNumpad) {
        await expect(page.locator('.lane-brandon .numpad')).toBeVisible();
        await expect(page.locator('.lane-brandon .numpad [data-key="backspace"]')).toBeVisible();
        await expect(page.locator('.lane-brandon .numpad [data-key="enter"]')).toBeVisible();
        await page.screenshot({ path: path.join(SHOTS, 'fix-touch-numpad.png') });
        sawNumpad = true;
      }
      if (info.who === 'brandon' && info.input === 'choice' && !sawDadChoice) {
        await page.screenshot({ path: path.join(SHOTS, 'fix-touch-dad-choice.png') });
        sawDadChoice = true;
      }
      if (info.who === 'rae' && info.input === 'type' && !sawType) {
        await page.screenshot({ path: path.join(SHOTS, 'fix-touch-type.png') });
        sawType = true;
      }
    }
    if (fsm === 'CELEBRATION') {
      await page.screenshot({ path: path.join(SHOTS, 'fix-touch-hug.png') });
    }

    await tapCard(page);
    await page.waitForTimeout(40);
  }

  await page.waitForFunction(() => window.__game?.state.fsm === 'STICKERS');
  await expect(page.locator('#screen-stickers')).toBeVisible();
  await page.screenshot({ path: path.join(SHOTS, 'fix-touch-stickers.png') });
  expect(sawNumpad, 'expected to play at least one Daddy number card via the on-screen pad').toBe(
    true,
  );
  expect(errors, errors.join('\n')).toEqual([]);
});

test('number pad fits a short 360x780 phone', async ({ page }) => {
  test.setTimeout(60_000);
  const errors = watchConsole(page);
  await page.setViewportSize({ width: 360, height: 780 });
  await start(page, 3, 'together');
  const deadline = Date.now() + 40_000;
  while (Date.now() < deadline) {
    const info = await laneInfo(page);
    if (info.who === 'brandon' && info.input === 'number') break;
    await tapCard(page);
    await page.waitForTimeout(40);
  }
  const pad = page.locator('.lane-brandon .numpad');
  await expect(pad).toBeVisible();
  const box = await pad.boundingBox();
  expect(box).toBeTruthy();
  expect(box!.y + box!.height).toBeLessThanOrEqual(780);
  expect(box!.x).toBeGreaterThanOrEqual(0);
  expect(box!.x + box!.width).toBeLessThanOrEqual(360);
  await page.screenshot({ path: path.join(SHOTS, 'fix-touch-numpad-360.png') });
  expect(errors, errors.join('\n')).toEqual([]);
});
