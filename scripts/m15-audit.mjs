/* eslint-disable no-undef */
// Forge M1.5 audit: real clicks, lock 1, screenshots, console errors.
import { chromium } from '/workspace/forge/rae-door-game/node_modules/playwright/index.mjs';
const BASE = process.env.BASE || 'http://127.0.0.1:4399';
const OUT = '/workspace/forge/rae-door-game/shots/';
const tag = process.argv[2] || 'm15';
const args = ['--use-angle=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'];
const browser = await chromium.launch({ args });
const report = {};
async function mk(vp, mobile) {
  const ctx = await browser.newContext({
    viewport: vp,
    deviceScaleFactor: 1,
    hasTouch: mobile,
    isMobile: mobile,
  });
  const page = await ctx.newPage();
  const errs = [];
  page.on('pageerror', (e) => errs.push('pageerror: ' + e.message));
  page.on('console', (m) => {
    if (m.type() === 'error') errs.push(m.text());
  });
  return { ctx, page, errs };
}
const fsm = (p) => p.evaluate(() => window.__game?.state.fsm ?? '');
async function playLock1(page, name) {
  await page.goto(BASE + '/?seed=3&skipIntro=1&test=1');
  await page.getByRole('button', { name: 'Play' }).click();
  await page.waitForTimeout(800);
  await page.screenshot({ path: OUT + `${tag}-${name}-who.png` });
  await page.getByRole('button', { name: 'Go!' }).click();
  await page.waitForFunction(() => window.__game?.state.fsm === 'PLAYING', null, {
    timeout: 30000,
  });
  await page.waitForTimeout(2500);
  await page.screenshot({ path: OUT + `${tag}-${name}-gameplay.png` });
  let porthole = false,
    n = 0;
  const deadline = Date.now() + 90000;
  while (Date.now() < deadline) {
    const s = await fsm(page);
    if (s === 'STEFFI_BEAT' && !porthole) {
      await page.waitForTimeout(900);
      await page.screenshot({ path: OUT + `${tag}-${name}-porthole.png` });
      porthole = true;
    }
    if (porthole && s === 'PLAYING') break;
    if (s === 'LOCK_OPENING' && n < 99) {
      await page.waitForTimeout(500);
      await page.screenshot({ path: OUT + `${tag}-${name}-lockopen.png` });
      n = 99;
    }
    if (s === 'PLAYING' || s === 'TEAM_TURN') {
      const lanes = await page.evaluate(() => {
        const l = window.__game?.state.session?.lanes;
        return {
          rae: !!l?.rae?.current,
          brandon: l?.brandon?.current ? String(l.brandon.current.answer) : null,
        };
      });
      const pill = page.locator('.pillow[data-answer="1"]:visible').first();
      if (lanes.rae && (await pill.count())) {
        await pill.click();
        await page.waitForTimeout(1200);
        continue;
      }
      if (lanes.brandon != null) {
        for (const ch of lanes.brandon) await page.keyboard.press(ch);
        await page.keyboard.press('Enter');
        await page.waitForTimeout(1200);
        continue;
      }
    }
    await page.waitForTimeout(300);
  }
  await page.waitForTimeout(1500);
  await page.screenshot({ path: OUT + `${tag}-${name}-after-lock1.png` });
  return {
    porthole,
    lockIndex: await page.evaluate(() => window.__game?.state.session?.lockIndex),
  };
}
{
  const { ctx, page, errs } = await mk({ width: 1280, height: 800 }, false);
  report.desktop = await playLock1(page, 'desk');
  report.desktopErrors = errs;
  await ctx.close();
}
{
  const { ctx, page, errs } = await mk({ width: 390, height: 844 }, true);
  report.mobile = await playLock1(page, 'mobile');
  report.mobileErrors = errs;
  await ctx.close();
}
{
  const { ctx, page, errs } = await mk({ width: 1280, height: 800 }, false);
  await page.goto(BASE + '/?lab=characters');
  await page.waitForTimeout(3000);
  for (const [b, f] of [
    ['Front', 'lab-front'],
    ['3/4', 'lab-34'],
    ['Back', 'lab-back'],
    ['Side', 'lab-side'],
  ]) {
    const btn = page.getByRole('button', { name: b, exact: true });
    if (await btn.count()) {
      await btn.click();
      await page.waitForTimeout(800);
    }
    await page.screenshot({ path: OUT + `${tag}-${f}.png` });
  }
  report.labErrors = errs;
  await ctx.close();
}
console.log(JSON.stringify(report, null, 1));
await browser.close();
