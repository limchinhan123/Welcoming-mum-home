/* eslint-disable no-undef */
// Forge M2 audit: full game to the hug + end screen, real clicks where possible, perf sample.
import { chromium } from '/workspace/forge/rae-door-game/node_modules/playwright/index.mjs';
const BASE = process.env.BASE || 'http://127.0.0.1:4399';
const OUT = process.env.OUT || '/workspace/forge/rae-door-game/shots/';
const tag = process.argv[2] || 'm2';
const args = ['--use-angle=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'];
const browser = await chromium.launch({ args });
const report = {};
const fsm = (p) => p.evaluate(() => window.__game?.state.fsm ?? '');
async function run(name, vp, mobile) {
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
  let bytes = 0;
  page.on('response', async (r) => {
    try {
      const b = await r.body();
      bytes += b.length;
    } catch {
      /* */
    }
  });
  const t0 = Date.now();
  await page.goto(BASE + '/?seed=3&skipIntro=1&test=1');
  await page.getByRole('button', { name: 'Play' }).waitFor({ timeout: 30000 });
  const loadMs = Date.now() - t0;
  await page.screenshot({ path: OUT + `${tag}-${name}-title.png` });
  await page.getByRole('button', { name: 'Play' }).click();
  await page.waitForTimeout(800);
  await page.getByRole('button', { name: 'Go!' }).click();
  await page.waitForFunction(() => window.__game?.state.fsm === 'PLAYING', null, {
    timeout: 30000,
  });
  await page.waitForTimeout(2500);
  await page.screenshot({ path: OUT + `${tag}-${name}-gameplay.png` });
  const perf = await page.evaluate(
    () =>
      new Promise((res) => {
        let n = 0;
        const s = performance.now();
        const f = () => {
          n++;
          if (performance.now() - s < 3000) requestAnimationFrame(f);
          else {
            const info = window.__game?.renderer?.info?.render;
            res({
              fps: Math.round((n * 1000) / (performance.now() - s)),
              calls: info?.calls,
              tris: info?.triangles,
            });
          }
        };
        requestAnimationFrame(f);
      }),
  );
  const seen = new Set();
  const types = new Set();
  const states = [];
  let clicks = 0,
    hooks = 0,
    last = '';
  const deadline = Date.now() + 600000;
  while (Date.now() < deadline) {
    const s = await fsm(page);
    if (s !== last) {
      states.push(s);
      last = s;
    }
    if (!seen.has(s)) {
      seen.add(s);
      await page.waitForTimeout(s === 'PLAYING' ? 100 : 1200);
      await page.screenshot({ path: OUT + `${tag}-${name}-state-${s.toLowerCase()}.png` });
    }
    if (s === 'CELEBRATION' && !seen.has('celeb-seq')) {
      seen.add('celeb-seq');
      // Game-time driven: swiftshader runs the scene clock far slower than wall time.
      const shoot = async (label) => {
        if ((await fsm(page)) === 'CELEBRATION')
          await page.screenshot({ path: OUT + `${tag}-${name}-${label}.png` });
      };
      await page.waitForTimeout(1500);
      await shoot('door-open');
      await page
        .waitForFunction(() => (window.__dbg?.().steffi?.[0] ?? 0) < 0.75, null, {
          timeout: 120000,
        })
        .catch(() => {});
      await shoot('walk-in');
      await page
        .waitForFunction(() => document.body.dataset.moment === 'hug', null, { timeout: 120000 })
        .catch(() => {});
      await page.waitForTimeout(1500);
      await shoot('hug');
    }
    if (/STICKER|END|DONE/.test(s)) break;
    if (s === 'PLAYING' || s === 'TEAM_TURN') {
      const lanes = await page.evaluate(() => {
        const l = window.__game?.state.session?.lanes;
        return { rae: l?.rae?.current?.type ?? null, brandon: l?.brandon?.current?.type ?? null };
      });
      if (lanes.rae) types.add('rae:' + lanes.rae);
      if (lanes.brandon) types.add('brandon:' + lanes.brandon);
      if (lanes.rae && !seen.has('card-' + lanes.rae)) {
        seen.add('card-' + lanes.rae);
        await page.waitForTimeout(700);
        await page.screenshot({ path: OUT + `${tag}-${name}-card-${lanes.rae}.png` });
      }
      const pill = page.locator('[data-answer="1"]:visible').first();
      if (lanes.rae && (await pill.count())) {
        await pill.click().catch(() => {});
        clicks++;
        await page.waitForTimeout(900);
        continue;
      }
      if (lanes.rae || lanes.brandon || s === 'TEAM_TURN') {
        await page.evaluate(
          (who) => window.__game?.answerCorrect(who),
          lanes.rae ? 'rae' : 'brandon',
        );
        hooks++;
        await page.waitForTimeout(700);
        continue;
      }
    }
    await page.waitForTimeout(250);
  }
  const final = await fsm(page);
  await page.waitForTimeout(1500);
  await page.screenshot({ path: OUT + `${tag}-${name}-final.png` });
  report[name] = {
    loadMs,
    bytes,
    perf,
    final,
    states,
    types: [...types],
    clicks,
    hooks,
    errors: errs,
  };
  await ctx.close();
}
await run('desk', { width: 1280, height: 800 }, false);
await run('mobile', { width: 390, height: 844 }, true);
{
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  const page = await ctx.newPage();
  const errs = [];
  page.on('pageerror', (e) => errs.push(e.message));
  page.on('console', (m) => {
    if (m.type() === 'error') errs.push(m.text());
  });
  await page.goto(BASE + '/?lab=characters');
  await page.waitForTimeout(3500);
  for (const [b, f] of [
    ['Front', 'lab-front'],
    ['Back', 'lab-back'],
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
