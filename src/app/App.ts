import { Clock, Vector3, type Object3D } from 'three';
import { AudioEngine } from '../audio/AudioEngine';
import { playMusicKey } from '../audio/synth';
import { Music } from '../audio/music';
import { Narrator, unlockSpeech } from '../audio/voice';
import { cheerFor } from '../characters/director';
import { burstConfetti } from '../fx/confetti';
import { floatHearts } from '../fx/hearts';
import { tickTweens } from '../fx/motion';
import { puff } from '../fx/particles-dom';
import { flySparkle, tickFlights } from '../fx/sparkleFlight';
import { pickBadges } from '../game/badges';
import { teamSegments } from '../game/session';
import type { PlayerId } from '../game/types';
import { InputRouter, type InputIntent } from '../input/InputRouter';
import { addLights } from '../scene/lighting';
import { CameraDirector } from '../scene/CameraDirector';
import { DoorChoreo } from '../scene/choreo';
import { buildHouse, steffiBeatPose } from '../scene/house/build';
import { PostFx, wantsPost } from '../scene/postfx';
import { Stage, webglAvailable } from '../scene/Stage';
import { STRINGS } from '../content/strings.en';
import { Ui } from '../ui/Ui';
import { installHooks } from '../debug/testHooks';
import { detectMode, readFlags, reducedMotion } from './flags';
import { loadSave, writeSave } from './persistence';
import { Store } from './store';
import type { StateName } from './fsm';

const projectVec = new Vector3();

function project(obj: Object3D, stage: Stage): { x: number; y: number } {
  obj.getWorldPosition(projectVec);
  projectVec.project(stage.camera);
  return {
    x: (projectVec.x * 0.5 + 0.5) * window.innerWidth,
    y: (-projectVec.y * 0.5 + 0.5) * window.innerHeight,
  };
}

export function startApp(): void {
  const root = document.getElementById('app');
  if (!root) return;
  const flags = readFlags();
  if (!webglAvailable()) {
    root.innerHTML =
      '<div class="fallback"><h1>Welcome Home!</h1><p>This little house needs WebGL. Try another browser?</p></div>';
    return;
  }

  const save = loadSave();
  const mode = flags.mode ?? (save.settings.mode === 'auto' ? detectMode() : save.settings.mode);
  const reduced = reducedMotion(flags.reducedMotion, save.settings.reducedMotion);
  if (reduced) document.body.classList.add('reduced');
  const tier = flags.tier ?? save.device.tier ?? 'mid';
  const dprCap = tier === 'high' ? 2 : tier === 'low' ? 1.25 : 1.5;
  const shadows = tier !== 'low';
  const fast = flags.fast;

  let entry = '';
  let triedIndex = -1;
  let triedPlayer: PlayerId = 'rae';
  let enterHeld = false;
  let enterAcc = 0;
  let helperAcc = 0;
  let phaseTimer = 0;
  let phase: StateName | null = null;
  let playCount = 0;
  const seedBase = flags.seed ?? Date.now() % 100000;

  const audio = new AudioEngine();
  const narrator = new Narrator(audio);
  const music = new Music(audio);
  const router = new InputRouter();
  const store = new Store(save, seedBase);

  const ui = new Ui(
    root,
    {
      onPlay: () => beginPlay(false),
      onFresh: () => beginPlay(true),
      onBook: () => {
        store.send('openStickers');
      },
      onCloseBook: () => store.send('closeStickers'),
      onGo: (picked) => {
        store.confirmPlayers(picked, save.settings.length, flags.skipIntro, nextSeed());
        ui.setMode(picked);
      },
      onSkip: () => store.finishIntro(),
      onChoice: (player, index, value) => {
        triedIndex = index;
        triedPlayer = player;
        store.submitChoice(player, value);
      },
      onLetter: (letter) => {
        store.submitLetter('rae', letter);
      },
      onPiece: (pieceId) => {
        store.placePiece('rae', pieceId);
      },
      onSubmit: () => submitEntry(),
      onDigit: (d) => pushDigit(d),
      onBackspace: () => popDigit(),
      onReplay: () => {
        const q = store.session?.lanes.rae.current ?? store.session?.lanes.brandon.current;
        if (q) speak(q.prompt.say);
      },
      onPause: () => {
        if (store.fsm.state === 'PLAYING') store.send('pause');
      },
      onKeep: () => {
        if (store.fsm.state === 'PAUSED') store.send('resume');
      },
      onMute: () => {
        audio.setMuted(!audio.muted);
        if (audio.muted) narrator.stop();
      },
      musicOn: audio.musicOn,
      onMusic: () => {
        audio.setMusicOn(!audio.musicOn);
        if (audio.musicOn) void music.start();
        return audio.musicOn;
      },
      onTeam: () => store.chargeTeam(1),
      onAgain: () => {
        playCount += 1;
        store.playAgain(nextSeed());
        ui.setResume(false);
      },
      onDone: () => store.allDone(),
      onCelebrateSkip: () => store.finishCelebration(),
    },
    mode,
  );

  const stage = new Stage(ui.canvas, dprCap, shadows);
  const director = new CameraDirector(stage.camera);
  director.reduced = reduced;
  director.cardDock = mode === 'together' ? 'both' : 'left';
  const house = buildHouse(stage.scene);
  const choreo = new DoorChoreo({
    door: house.door,
    rae: house.rae,
    brandon: house.brandon,
    steffi: house.steffi,
    diorama: house.diorama,
  });
  choreo.fast = fast;
  choreo.reduced = reduced;
  director.setFrame(house.bounds);
  addLights(stage.scene, house.glows, shadows, tier === 'high' ? 2048 : 1024);
  const bootSize = stage.resize();
  const post = wantsPost(tier, bootSize.w)
    ? new PostFx(stage.renderer, stage.scene, stage.camera, tier, bootSize.w, bootSize.h)
    : null;
  if (post) document.body.classList.add('post-on');
  director.anchors.porthole = house.door.porthole;
  director.anchors.steffi = house.steffi.rig.root;
  stage.renderer.compile(stage.scene, stage.camera);

  const clock = new Clock();
  let saveTimer = 0;

  const persist = (immediate: boolean) => {
    if (immediate) {
      writeSave(store.save);
      return;
    }
    window.clearTimeout(saveTimer);
    saveTimer = window.setTimeout(() => writeSave(store.save), 500);
  };

  function nextSeed(): number {
    return (seedBase + playCount * 101) >>> 0;
  }

  function speak(text: string, speaker?: string) {
    ui.subtitle(text, speaker);
    narrator.speak(text, speaker);
  }

  function refresh() {
    const session = store.session;
    if (!session) return;
    ui.setMode(session.mode);
    director.cardDock = session.mode === 'together' ? 'both' : 'left';
    ui.setRibbon(session.locks, session.lockIndex);
    ui.showCard('rae', session.lanes.rae.current ?? null, entry);
    ui.showCard('brandon', session.lanes.brandon.current ?? null, entry);
    if (session.mode === 'turns') {
      const who = session.lanes.brandon.current ? 'brandon' : 'rae';
      ui.setBanner(who === 'rae' ? STRINGS.raeTurn : STRINGS.daddyTurn);
    } else ui.setBanner(null);
    router.setOwner(session.keyboardOwner);
  }

  function pushDigit(d: string) {
    if (entry.length >= 2) return;
    entry += d;
    ui.setEntry(entry);
  }

  function popDigit() {
    if (!entry) return;
    entry = entry.slice(0, -1);
    ui.setEntry(entry);
  }

  function submitEntry() {
    if (store.fsm.state === 'TEAM_TURN') {
      store.chargeTeam(1);
      return;
    }
    const session = store.session;
    if (!session) return;
    const player: PlayerId = session.lanes.brandon.current ? 'brandon' : 'rae';
    store.submitEntry(player, entry);
    entry = '';
    ui.setEntry('');
  }

  function beginPlay(fresh: boolean) {
    audio.unlock();
    unlockSpeech();
    void music.start();
    try {
      if (!sessionStorage.getItem('raeDoor.silentTip')) {
        sessionStorage.setItem('raeDoor.silentTip', '1');
        window.setTimeout(() => ui.subtitle(STRINGS.silentTip), 600);
      }
    } catch {
      /* private mode */
    }
    if (!fresh && store.save.session) {
      speak(STRINGS.titleResume);
      store.resume(nextSeed());
      ui.setMode(store.session?.mode ?? mode);
      return;
    }
    if (fresh) store.clearSession();
    speak(STRINGS.titleHello);
    store.send('play');
  }

  store.on((event) => {
    if (event.type === 'fsm') {
      ui.show(event.state);
      if (
        event.state === 'TITLE' ||
        event.state === 'WHO_PLAYS' ||
        event.state === 'STICKER_BOOK'
      ) {
        director.set('titleOrbit');
        if (event.state !== 'STICKER_BOOK') choreo.restore();
      }
      if (event.state === 'PLAYING') {
        director.set(window.innerWidth < 1024 ? 'portraitMobile' : 'overview');
        house.steffi.rig.root.rotation.y = house.steffi.rig.root.userData.restYaw as number;
      }
      if (event.state === 'LOCK_OPENING') {
        director.set('doorClose');
        phase = 'LOCK_OPENING';
        phaseTimer = fast ? 0.28 : 1.15;
      }
      if (event.state === 'STEFFI_BEAT') {
        house.steffi.rig.root.rotation.y = house.steffi.rig.root.userData.doorYaw as number;
        director.set('porthole');
        phase = 'STEFFI_BEAT';
        phaseTimer = fast ? 0.35 : 2.7;
        const index = (store.session?.lockIndex ?? 0) % STRINGS.steffi.length;
        house.steffi.play(steffiBeatPose(index), fast ? 0.4 : 2);
        house.steffi.setExpression('open_smile');
        ui.subtitle(STRINGS.steffi[index] ?? STRINGS.steffi[0]!, 'steffi');
      }
      if (event.state === 'TEAM_TURN') {
        director.set('doorClose');
        const needed = teamSegments(store.session?.mode ?? 'together');
        ui.team(store.session?.teamCharge ?? 0, needed);
      }
      if (event.state === 'GOODNIGHT') {
        phase = 'GOODNIGHT';
        phaseTimer = fast ? 0.25 : 3.2;
      }
      if (event.state === 'CELEBRATION') {
        audio.swell();
        director.set('hug');
        choreo.beginEntry();
        ui.subtitle(STRINGS.steffi[4] ?? STRINGS.celebrate, 'steffi');
        burstConfetti(ui.fx, reduced ? 18 : 80);
        floatHearts(ui.fx);
        phase = 'CELEBRATION';
        phaseTimer = fast ? 0.75 : 12;
      }
      if (event.state === 'STICKERS') {
        director.set('hug');
        const stats = store.save.session?.stats;
        const total =
          (stats?.sparklesBy.rae ?? 0) +
          (stats?.sparklesBy.brandon ?? 0) +
          (stats?.sparklesBy.team ?? 0);
        const awards = pickBadges(stats);
        ui.awards(awards.rae, awards.brandon, total);
        for (const badge of awards.rae) {
          if (!store.save.players.rae.badges.includes(badge.id))
            store.save.players.rae.badges.push(badge.id);
        }
        for (const badge of awards.brandon) {
          if (!store.save.players.brandon.badges.includes(badge.id)) {
            store.save.players.brandon.badges.push(badge.id);
          }
        }
      }
      if (event.state === 'PLAYING') refresh();
    }
    if (event.type === 'cardPresented') {
      entry = '';
      triedIndex = -1;
      refresh();
    }
    if (event.type === 'say') speak(event.text, event.speaker);
    if (event.type === 'answered' && !event.correct) {
      ui.wobble(event.player);
      if (triedIndex >= 0) ui.tried(triedPlayer, triedIndex);
      audio.chime(1);
    }
    if (event.type === 'cardProgress') {
      entry = event.entry;
      ui.showCard(event.player, store.session?.lanes[event.player].current ?? null, entry);
    }
    if (event.type === 'answered' && event.correct) {
      audio.chime(event.player === 'rae' ? 4 : 2);
      const origin = ui.origin(event.player);
      puff(ui.fx, origin.x, origin.y);
      if (event.player === 'rae') house.rae.play(cheerFor('rae'), 0.8);
      else house.brandon.play(cheerFor('brandon'), 0.8);
      house.steffi.play('thumbsUp', 0.7);
    }
    if (event.type === 'hint') ui.hint(event.player, event.step, event.shimmer);
    if (event.type === 'sparkleAdded' && store.session) {
      ui.setRibbon(store.session.locks, store.session.lockIndex);
      house.syncSparkles(store.session.locks);
      const sockets = house.door.locks[event.lockId].sockets;
      const socket = sockets[Math.max(0, event.slot)] ?? sockets[0];
      if (socket) {
        const el = document.createElement('div');
        el.textContent = event.by === 'brandon' ? '◆' : '★';
        el.style.position = 'fixed';
        el.style.zIndex = '25';
        el.style.fontSize = '32px';
        el.style.color = event.by === 'brandon' ? '#7FA7D9' : '#F28C9B';
        el.style.pointerEvents = 'none';
        ui.fx.append(el);
        const from = ui.origin(event.by === 'brandon' ? 'brandon' : 'rae');
        flySparkle(el, from, project(socket, stage), fast ? 80 : 700);
      }
    }
    if (event.type === 'jarred') ui.subtitle('Daddy saved a sparkle');
    if (event.type === 'lockOpened' && store.session) {
      if (event.lockId !== 'knob') choreo.pop(event.lockId);
      ui.setRibbon(store.session.locks, store.session.lockIndex);
      if (event.lockId === 'chain') house.brandon.play('cheer', 1);
      if (event.lockId === 'bottomBolt') house.rae.play('cheer', 1);
    }
    if (event.type === 'teamCharge') ui.team(event.value, event.needed);
    if (event.type === 'teamMoment' && store.session) {
      ui.team(store.session.teamCharge, teamSegments(store.session.mode));
    }
    if (event.type === 'persist') persist(event.immediate);
  });

  const onKey = (type: 'keydown' | 'keyup') => (ev: KeyboardEvent) => {
    const routed = router.handleKey({
      type,
      code: ev.code,
      key: ev.key,
      repeat: ev.repeat,
      ctrlKey: ev.ctrlKey,
      metaKey: ev.metaKey,
      altKey: ev.altKey,
      t: performance.now(),
    });
    if (routed.prevent) ev.preventDefault();
    if (routed.clearEntry) {
      entry = '';
      ui.setEntry('');
    }
    if (routed.museWiggle) house.rae.play('cheer', 0.4);
    if (routed.intent) applyIntent(routed.intent);
  };
  window.addEventListener('keydown', onKey('keydown'));
  window.addEventListener('keyup', onKey('keyup'));
  // Lost keyups (alt-tab, Mac screenshot shortcuts) must never leave keys "held".
  window.addEventListener('blur', () => router.releaseAll());
  document.addEventListener('visibilitychange', () => router.releaseAll());
  window.addEventListener('contextmenu', (ev) => ev.preventDefault());
  window.addEventListener('resize', () => {
    const size = stage.resize();
    director.resize(size.w, size.h);
    post?.setSize(size.w, size.h);
  });
  window.addEventListener('pointermove', (ev) => {
    director.parallaxX = (ev.clientX / window.innerWidth) * 2 - 1;
    director.parallaxY = (ev.clientY / window.innerHeight) * 2 - 1;
  });
  window.addEventListener('pagehide', () => writeSave(store.save));
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') {
      writeSave(store.save);
      if (store.fsm.state === 'PLAYING') store.send('pause');
    }
  });
  if (!flags.test) {
    window.addEventListener('blur', () => {
      if (store.fsm.state === 'PLAYING') store.send('pause');
    });
  }
  ui.canvas.addEventListener('webglcontextlost', (ev) => {
    ev.preventDefault();
  });
  ui.canvas.addEventListener('webglcontextrestored', () => {
    stage.resize();
  });
  ui.canvas.parentElement?.addEventListener('pointerdown', () => {
    void ui.canvas.parentElement?.focus();
  });
  if (flags.debug === 'perf') {
    void import('../debug/perf').then((mod) => mod.mountPerf(stage.renderer));
  }

  function applyIntent(intent: InputIntent) {
    if (intent.kind === 'pause') {
      if (store.fsm.state === 'PLAYING') store.send('pause');
      else if (store.fsm.state === 'PAUSED') store.send('resume');
      return;
    }
    if (intent.kind === 'fun') {
      if (typeof intent.value === 'string') playMusicKey(audio, intent.value);
      house.rae.play('cheer', 0.35);
      if (store.fsm.state === 'TEAM_TURN') store.chargeTeam(1);
      return;
    }
    if (store.fsm.state === 'TEAM_TURN') {
      if (intent.kind === 'submit' && intent.value !== 'up') {
        enterHeld = true;
        enterAcc = 0;
        store.chargeTeam(1);
      }
      if (intent.kind === 'submit' && intent.value === 'up') enterHeld = false;
      return;
    }
    if (intent.kind === 'letter' && typeof intent.value === 'string') {
      store.submitLetter('rae', intent.value);
    }
    if (intent.kind === 'digit' && typeof intent.value === 'string') pushDigit(intent.value);
    if (intent.kind === 'backspace') {
      entry = entry.slice(0, -1);
      ui.setEntry(entry);
    }
    if (intent.kind === 'submit' && intent.value !== 'up') submitEntry();
    if (intent.kind === 'replay') {
      const q = store.session?.lanes.brandon.current;
      if (q) speak(q.prompt.say, 'Daddy');
    }
    if (intent.kind === 'choose' && typeof intent.value === 'number') {
      const q = store.session?.lanes.brandon.current;
      if (q && q.input === 'choice')
        store.submitChoice('brandon', q.options[intent.value] ?? intent.value);
    }
  }

  function loop() {
    const dt = Math.min(0.05, clock.getDelta());
    const t = clock.elapsedTime;
    if (phase && phaseTimer > 0) {
      phaseTimer -= dt;
      if (phaseTimer <= 0) {
        const done = phase;
        phase = null;
        if (done === 'LOCK_OPENING') store.finishLockAnim();
        else if (done === 'STEFFI_BEAT') store.finishBeat();
        else if (done === 'CELEBRATION') store.finishCelebration();
        else if (done === 'GOODNIGHT') store.finishNight();
      }
    }
    if (enterHeld && store.fsm.state === 'TEAM_TURN') {
      enterAcc += dt;
      while (enterAcc >= 0.4) {
        enterAcc -= 0.4;
        store.chargeTeam(1);
      }
    }
    const teamMode = store.session?.mode;
    if (store.fsm.state === 'TEAM_TURN' && (teamMode === 'solo' || teamMode === 'turns')) {
      helperAcc += dt;
      const step = fast ? 0.08 : 0.42;
      while (helperAcc >= step) {
        helperAcc -= step;
        store.chargeTeam(1);
      }
    }
    store.pollHints();
    house.tick(t, dt);
    choreo.tick(dt);
    director.tick(dt);
    tickTweens(performance.now());
    tickFlights(performance.now());
    if (post) {
      post.focus(director.aim, director.currentShot === 'porthole');
      post.render(dt);
    } else stage.render();
    requestAnimationFrame(loop);
  }

  const size = stage.resize();
  director.resize(size.w, size.h);
  post?.setSize(size.w, size.h);
  store.boot();
  ui.setResume(!!store.save.session);
  director.set('titleOrbit');
  void house.ready.then(() => {
    house.refreshBounds();
    director.setFrame(house.bounds);
    store.finishLoading();
  });

  if (import.meta.env.DEV || flags.test) {
    installHooks({
      get state() {
        return { fsm: store.fsm.state, session: store.session, save: store.save };
      },
      renderer: stage.renderer,
      get audio() {
        return {
          musicPlaying: music.playing,
          musicGain: audio.musicBus?.gain.value ?? 0,
          masterGain: audio.master?.gain.value ?? 0,
          muted: audio.muted,
          musicOn: audio.musicOn,
        };
      },
      avatarStatus() {
        return [house.brandon, house.rae, house.steffi].map((c) => ({ id: c.id, kind: c.kind }));
      },
      answerCorrect(lane: PlayerId) {
        store.answerCorrect(lane);
      },
      answerWrong(lane: PlayerId) {
        store.answerWrong(lane);
      },
      input(intent: InputIntent) {
        applyIntent(intent);
      },
      skipTo(name: string) {
        store.force(name as StateName);
      },
    });
    Object.assign(window, {
      __dbg: () => {
        const heightOf = (root: Object3D, height: number) => {
          root.getWorldPosition(projectVec);
          const x = projectVec.x;
          const y = projectVec.y;
          const z = projectVec.z;
          projectVec.set(x, y, z).project(stage.camera);
          const feet = (-projectVec.y * 0.5 + 0.5) * window.innerHeight;
          projectVec.set(x, y + height, z).project(stage.camera);
          const head = (-projectVec.y * 0.5 + 0.5) * window.innerHeight;
          return Math.abs(feet - head);
        };
        const cam = stage.camera.position;
        const gap = (root: Object3D) => {
          root.getWorldPosition(projectVec);
          return cam.distanceTo(projectVec);
        };
        return {
          shot: director.currentShot,
          pos: cam.toArray(),
          aim: director.aim.toArray(),
          fov: stage.camera.fov,
          near: stage.camera.near,
          brandonPx: heightOf(house.brandon.rig.root, house.brandon.height),
          gaps: {
            brandon: gap(house.brandon.rig.root),
            rae: gap(house.rae.rig.root),
            steffi: gap(house.steffi.rig.root),
          },
          steffi: house.steffi.rig.root.position.toArray(),
          yaws: [house.rae, house.brandon, house.steffi].map((c) => c.rig.root.rotation.y),
          rae: house.rae.rig.root.position.toArray(),
        };
      },
    });
  }

  requestAnimationFrame(loop);
}
