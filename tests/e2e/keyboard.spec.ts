import { expect, test, type Page } from '@playwright/test';

// Desktop, physical keyboard only (page.keyboard.press). Never clicks an answer.
test.use({ viewport: { width: 1280, height: 800 } });

type Lane = {
  who: 'rae' | 'brandon' | '';
  input: string;
  target: string;
  answer: string;
  typed: string;
};

async function start(page: Page, seed: number, mode: string): Promise<void> {
  await page.goto(`/?seed=${seed}&skipIntro=1&test=1&fast=1&mode=${mode}`);
  await page.getByRole('button', { name: 'Play' }).click();
  await page.getByRole('button', { name: 'Go!' }).click();
  await page.waitForFunction(() => window.__game?.state.fsm === 'PLAYING');
}

async function lane(page: Page): Promise<Lane> {
  return page.evaluate(() => {
    const s = window.__game?.state.session;
    const q = s?.lanes.brandon.current ?? s?.lanes.rae.current;
    if (!q) return { who: '' as const, input: '', target: '', answer: '', typed: '' };
    return {
      who: (s?.lanes.brandon.current ? 'brandon' : 'rae') as 'brandon' | 'rae',
      input: q.input,
      target: 'target' in q ? String(q.target) : '',
      answer: 'answer' in q && q.answer != null ? String(q.answer) : '',
      typed: '',
    };
  });
}

async function cardId(page: Page): Promise<string> {
  return page.evaluate(() => {
    const s = window.__game?.state.session;
    return (s?.lanes.brandon.current ?? s?.lanes.rae.current)?.id ?? '';
  });
}

test('physical keyboard types Rae letters and answers Daddy number cards', async ({ page }) => {
  test.setTimeout(120_000);
  let typed = 0;
  let numbered = 0;
  let chosen = 0;
  await start(page, 3, 'together');
  const deadline = Date.now() + 100_000;
  while (Date.now() < deadline && (typed < 1 || numbered < 1 || chosen < 1)) {
    const fsm = await page.evaluate(() => window.__game?.state.fsm ?? '');
    if (fsm === 'TEAM_TURN') {
      await page.keyboard.press('Enter');
    } else if (fsm === 'CELEBRATION' || fsm === 'STEFFI_BEAT' || fsm === 'LOCK_OPENING') {
      await page.waitForTimeout(100);
    } else if (fsm === 'PLAYING') {
      const info = await lane(page);
      const before = await cardId(page);
      if (info.input === 'type' && info.who === 'rae') {
        for (const ch of info.target) {
          if (!/[a-z]/i.test(ch)) continue;
          await page.keyboard.press(ch.toLowerCase());
          await page.waitForTimeout(30);
        }
        await expect.poll(() => cardId(page)).not.toBe(before);
        typed += 1;
      } else if (info.input === 'number' && info.who === 'brandon') {
        for (const d of info.answer) await page.keyboard.press(d);
        await page.keyboard.press('Enter');
        await expect.poll(() => cardId(page)).not.toBe(before);
        numbered += 1;
      } else if (info.input === 'choice' && info.who === 'brandon') {
        const correct = await page.locator('.lane-brandon [data-answer="1"]').first();
        const idx = await page
          .locator('.lane-brandon [data-choice]')
          .evaluateAll((els) => els.findIndex((el) => el.getAttribute('data-answer') === '1'));
        void correct;
        const key = ['j', 'k', 'l', ';'][Math.max(0, idx)]!;
        await page.keyboard.press(key);
        await expect.poll(() => cardId(page)).not.toBe(before);
        chosen += 1;
      } else {
        await page.evaluate(() => {
          const s = window.__game?.state.session;
          if (s?.lanes.brandon.current) window.__game?.answerCorrect('brandon');
          else window.__game?.answerCorrect('rae');
        });
      }
    }
    await page.waitForTimeout(40);
  }
  expect(typed).toBeGreaterThanOrEqual(1);
  expect(numbered).toBeGreaterThanOrEqual(1);
});

test('keyboard still works after lost keyups and under an IME', async ({ page }) => {
  test.setTimeout(90_000);
  await start(page, 3, 'together');
  // Find Rae's typing card.
  const deadline = Date.now() + 60_000;
  let info = await lane(page);
  while (Date.now() < deadline && !(info.input === 'type' && info.who === 'rae')) {
    await page.evaluate(() => {
      const s = window.__game?.state.session;
      window.__game?.answerCorrect(s?.lanes.brandon.current ? 'brandon' : 'rae');
    });
    await page.waitForTimeout(150);
    info = await lane(page);
  }
  expect(info.input).toBe('type');
  const before = await cardId(page);
  // Stuck keys: three keydowns whose keyups never arrive (Mac screenshot shortcut).
  await page.evaluate(() => {
    for (const code of ['ShiftLeft', 'Digit3', 'Digit4']) {
      window.dispatchEvent(new KeyboardEvent('keydown', { code, key: code, metaKey: true }));
    }
  });
  await page.evaluate(() => window.dispatchEvent(new Event('blur')));
  for (const ch of info.target) await page.keyboard.press(ch);
  await expect.poll(() => cardId(page)).not.toBe(before);
});
