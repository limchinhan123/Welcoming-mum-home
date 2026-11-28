/* eslint-disable no-undef */
// Voice + music audit: plays to the sticker page, logs clip vs device speech, checks music/mute/toggle.
import { chromium } from '/workspace/forge/rae-door-game/node_modules/playwright/index.mjs';
const BASE = process.env.BASE || 'http://127.0.0.1:4399';
const OUT = process.env.OUT || '/workspace/forge/rae-door-game-voice/shots/';
const seeds = (process.env.SEEDS || '3').split(',').map(Number);
const args = ['--use-angle=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'];
const browser = await chromium.launch({ args });
const report = {};
const fsm = (p) => p.evaluate(() => window.__game?.state.fsm ?? '');

async function run(name, vp, mobile, seed, mode) {
  const ctx = await browser.newContext({ viewport: vp, hasTouch: mobile, isMobile: mobile });
  const page = await ctx.newPage();
  const errs = [];
  const bad = [];
  const clipReqs = new Set();
  page.on('pageerror', (e) => errs.push('pageerror: ' + e.message));
  page.on('console', (m) => m.type() === 'error' && errs.push(m.text()));
  page.on('response', (r) => {
    const u = r.url();
    if (/\/(voice|audio\/music)\//.test(u)) {
      if (r.status() !== 200) bad.push(r.status() + ' ' + u);
      else clipReqs.add(u);
    }
  });
  page.on('requestfailed', (r) => bad.push('failed ' + r.url()));
  await page.goto(`${BASE}/?seed=${seed}&skipIntro=1&test=1&fast=1&mode=${mode}`);
  await page.getByRole('button', { name: 'Play' }).waitFor({ timeout: 30000 });
  await page.getByRole('button', { name: 'Play' }).click();
  await page.waitForTimeout(800);
  await page.getByRole('button', { name: 'Go!' }).click();
  await page.waitForFunction(() => window.__game?.state.fsm === 'PLAYING', null, {
    timeout: 30000,
  });
  await page.waitForTimeout(2500);
  const musicAfterTap = await page.evaluate(() => window.__game.audio);
  await page.screenshot({ path: OUT + `voice-${name}-gameplay.png` });

  let last = '';
  const deadline = Date.now() + 420000;
  let sawCelebration = false;
  while (Date.now() < deadline) {
    const s = await fsm(page);
    if (s !== last) last = s;
    if (s === 'CELEBRATION' && !sawCelebration) {
      sawCelebration = true;
      await page.waitForTimeout(500);
      var swell = await page.evaluate(() => window.__game.audio.musicGain);
    }
    if (/STICKER/.test(s)) break;
    if (s === 'PLAYING' || s === 'TEAM_TURN') {
      const lanes = await page.evaluate(() => {
        const l = window.__game?.state.session?.lanes;
        return { rae: !!l?.rae?.current, brandon: !!l?.brandon?.current };
      });
      const pill = page.locator('[data-answer="1"]:visible').first();
      if (lanes.rae && (await pill.count())) {
        await pill.click().catch(() => {});
        await page.waitForTimeout(1300);
        continue;
      }
      await page.evaluate(
        (who) => window.__game?.answerCorrect(who),
        lanes.rae ? 'rae' : 'brandon',
      );
      await page.waitForTimeout(1300);
      continue;
    }
    await page.waitForTimeout(250);
  }
  await page.waitForTimeout(1500);
  const log = await page.evaluate(() => window.__voiceLog ?? []);
  // Music toggle + master mute behaviour on the final screen.
  const musicBtn = page.getByRole('button', { name: 'Music' });
  const hasBtn = (await musicBtn.count()) > 0;
  let toggled = null;
  if (hasBtn) {
    await musicBtn.first().click();
    await page.waitForTimeout(700);
    toggled = await page.evaluate(() => ({
      ...window.__game.audio,
      stored: localStorage.getItem('raeDoor.music'),
    }));
    await musicBtn.first().click();
  }
  await page.getByRole('button', { name: 'Sound' }).first().click();
  await page.waitForTimeout(300);
  const muted = await page.evaluate(() => window.__game.audio);
  await page.screenshot({ path: OUT + `voice-${name}-final.png` });
  const clips = log.filter((l) => l.mode === 'clips');
  const device = log.filter((l) => l.mode === 'device');
  report[name] = {
    final: await fsm(page),
    errors: errs,
    badRequests: bad,
    spoken: log.length,
    clips: clips.length,
    device: device.map((d) => d.text),
    coveragePct: log.length ? Math.round((clips.length / log.length) * 1000) / 10 : null,
    distinctClipFiles: clipReqs.size,
    musicAfterTap,
    swellGain: typeof swell === 'number' ? swell : null,
    toggled,
    muted,
    hasMusicBtn: hasBtn,
  };
  await ctx.close();
}
for (const seed of seeds) {
  await run(
    `desk-s${seed}`,
    { width: 1280, height: 800 },
    false,
    seed,
    seed % 2 ? 'together' : 'turns',
  );
  await run(
    `mob-s${seed}`,
    { width: 390, height: 844 },
    true,
    seed,
    seed % 2 ? 'turns' : 'together',
  );
}
console.log(JSON.stringify(report, null, 1));
await browser.close();
