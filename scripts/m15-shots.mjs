/* global console, window */
import { chromium } from '@playwright/test';
import { mkdir } from 'node:fs/promises';

const base = 'http://127.0.0.1:4174';
const out = '/workspace/forge/rae-door-game-r2/shots';
await mkdir(out, { recursive: true });

const browser = await chromium.launch({
  args: ['--use-angle=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'],
});

async function shoot(viewport, file, query) {
  const page = await browser.newPage({ viewport });
  const errors = [];
  page.on('pageerror', (err) => errors.push('PAGE ' + err.stack));
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(msg.text() + ' @ ' + JSON.stringify(msg.location()));
  });
  await page.goto(`${base}/?${query}`);
  await page.getByRole('button', { name: 'Play' }).click();
  await page.getByRole('button', { name: 'Go!' }).click();
  await page.waitForFunction(() => window.__game?.state.fsm === 'PLAYING');
  await page.waitForTimeout(900);
  await page.screenshot({ path: `${out}/m15-r2-${file}-gameplay.png` });
  await page.evaluate(() => window.__game?.skipTo('STEFFI_BEAT'));
  await page.waitForTimeout(450);
  await page.screenshot({ path: `${out}/m15-r2-${file}-porthole.png` });
  console.log(file, errors.length ? errors.join('\n') : 'no console errors');
  await page.close();
}

await shoot(
  { width: 1280, height: 800 },
  'desk',
  'seed=3&skipIntro=1&test=1&tier=high&mode=together',
);
await shoot(
  { width: 1280, height: 800 },
  'mid',
  'seed=3&skipIntro=1&test=1&tier=mid&mode=together',
);
await shoot(
  { width: 390, height: 844 },
  'mobile',
  'seed=3&skipIntro=1&test=1&tier=high&mode=turns',
);
await browser.close();
