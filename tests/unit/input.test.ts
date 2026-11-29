import { describe, expect, it } from 'vitest';
import { InputRouter, type KeyEvent } from '../../src/input/InputRouter';

function down(code: string, t: number, extra: Partial<KeyEvent> = {}): KeyEvent {
  const key = code.startsWith('Key') ? code.slice(3).toLowerCase() : code;
  return { type: 'keydown', code, key, t, ...extra };
}

function up(code: string, t: number): KeyEvent {
  return { type: 'keyup', code, key: code, t };
}

describe('InputRouter', () => {
  it('ignores key repeat', () => {
    const router = new InputRouter();
    const routed = router.handleKey(down('Digit4', 0, { repeat: true, key: '4' }));
    expect(routed.intent).toBeNull();
    expect(routed.blocked).toBe('repeat');
  });

  it('ignores a burst and waits for calm', () => {
    const router = new InputRouter();
    const intents = [];
    for (let i = 0; i < 6; i++) {
      intents.push(router.handleKey(down('Digit1', i * 10, { key: '1' })));
      router.handleKey(up('Digit1', i * 10 + 1));
    }
    expect(intents[5]?.blocked).toBe('burst');
    expect(intents[5]?.museWiggle).toBe(true);
    expect(intents[5]?.clearEntry).toBe(true);
    const during = router.handleKey(down('Digit2', 100, { key: '2' }));
    router.handleKey(up('Digit2', 101));
    expect(during.blocked).toBe('calm');
    const after = router.handleKey(down('Digit3', 900, { key: '3' }));
    expect(after.intent?.kind).toBe('digit');
    expect(after.intent?.value).toBe('3');
  });

  it('ignores a three-key chord until the keys release', () => {
    const router = new InputRouter();
    expect(router.handleKey(down('KeyJ', 0)).intent?.value).toBe(0);
    router.handleKey(up('KeyJ', 5));
    expect(router.handleKey(down('KeyK', 200)).intent?.value).toBe(1);
    router.handleKey(up('KeyK', 205));
    router.handleKey(down('KeyJ', 400));
    router.handleKey(down('KeyK', 420));
    const chord = router.handleKey(down('KeyL', 620));
    expect(chord.blocked).toBe('chord');
    expect(chord.intent).toBeNull();
    expect(router.handleKey(down('Digit1', 640, { key: '1' })).blocked).toBe('chord');
    router.handleKey(up('KeyJ', 700));
    router.handleKey(up('KeyK', 710));
    router.handleKey(up('KeyL', 720));
    router.handleKey(up('Digit1', 730));
    expect(router.handleKey(down('KeyJ', 900)).intent?.kind).toBe('choose');
  });

  it('debounces choice keys', () => {
    const router = new InputRouter();
    expect(router.handleKey(down('KeyJ', 0)).intent?.value).toBe(0);
    router.handleKey(up('KeyJ', 5));
    expect(router.handleKey(down('KeyK', 100)).blocked).toBe('debounce');
    router.handleKey(up('KeyK', 105));
    expect(router.handleKey(down('KeyL', 200)).intent?.value).toBe(2);
  });

  it('routes music keys as fun and keeps letters for the token holder', () => {
    const router = new InputRouter();
    const fun = router.handleKey(down('KeyQ', 0));
    router.handleKey(up('KeyQ', 5));
    expect(fun.intent).toMatchObject({ player: 'rae', kind: 'fun' });
    expect(fun.intent?.kind).not.toBe('choose');
    router.setOwner('rae');
    expect(router.handleKey(down('KeyA', 10)).intent).toMatchObject({
      player: 'rae',
      kind: 'letter',
      value: 'a',
    });
    router.handleKey(up('KeyA', 15));
    expect(router.handleKey(down('KeyJ', 20)).intent).toBeNull();
    router.handleKey(up('KeyJ', 25));
    expect(router.handleKey(down('Enter', 30)).intent).toMatchObject({
      player: 'brandon',
      kind: 'submit',
    });
  });

  it('prevents Space, Backspace and slash from reaching the browser', () => {
    const router = new InputRouter();
    expect(router.handleKey(down('Space', 0)).prevent).toBe(true);
    expect(router.handleKey(down('Backspace', 10)).prevent).toBe(true);
    expect(router.handleKey(down('Slash', 20)).prevent).toBe(true);
    expect(router.handleKey(down('KeyR', 30, { ctrlKey: true })).prevent).toBe(false);
    expect(router.handleKey(down('F5', 40)).prevent).toBe(false);
  });

  it('types a letter even when an IME reports key "Process"', () => {
    const router = new InputRouter();
    router.setOwner('rae');
    const routed = router.handleKey(down('KeyY', 0, { key: 'Process' }));
    expect(routed.intent).toMatchObject({ player: 'rae', kind: 'letter', value: 'y' });
  });

  it('never gets stuck in a chord when keyups were lost', () => {
    const router = new InputRouter();
    router.setOwner('rae');
    // Mac screenshot shortcut: Shift, 3 and 4 go down, no keyups arrive.
    router.handleKey(down('ShiftLeft', 0, { key: 'Shift' }));
    router.handleKey(down('Digit3', 5, { key: '3', metaKey: true }));
    router.handleKey(down('Digit4', 10, { key: '4', metaKey: true }));
    router.handleKey(down('KeyQ', 12));
    router.handleKey(down('KeyW', 14));
    router.handleKey(down('KeyE', 16));
    expect(router.handleKey(down('KeyY', 3000)).intent).toMatchObject({
      kind: 'letter',
      value: 'y',
    });
  });

  it('releaseAll clears held keys right away', () => {
    const router = new InputRouter();
    router.setOwner('rae');
    router.handleKey(down('KeyA', 0));
    router.handleKey(down('KeyB', 10));
    router.releaseAll();
    expect(router.handleKey(down('KeyY', 20)).intent).toMatchObject({ kind: 'letter', value: 'y' });
  });
});
