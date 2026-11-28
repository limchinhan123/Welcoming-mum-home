# Welcome Home, Mummy!

A cozy co-op dollhouse. Rae and Daddy answer little questions, sparkles fly to the door, and Mummy comes in.

This slice is milestones M0 and M1: a full session from the title through five locks, a porthole beat, the team turn, celebration, and stickers. It runs in the browser with no network calls.

## Run

```bash
npm install
npm run dev
```

Open the URL Vite prints (usually http://127.0.0.1:5173).

```bash
npm run lint && npm test && npm run build && npm run e2e
```

`npm run e2e` previews the production build. The first time, install the browser with `npx playwright install chromium`.

## URL flags

| Flag            | Example            | What it does                                    |
| --------------- | ------------------ | ----------------------------------------------- |
| `seed`          | `?seed=1`          | Pins the question order                         |
| `skipIntro`     | `?skipIntro=1`     | Skips the doorbell intro                        |
| `tier`          | `?tier=low`        | `high`, `mid`, or `low` pixel ratio and shadows |
| `reducedMotion` | `?reducedMotion=1` | Cuts camera moves and shake                     |
| `debug`         | `?debug=perf`      | Lazy frame-time overlay                         |
| `lab`           | `?lab=characters`  | Turntable of Brandon, Rae, Steffi, and Muse     |
| `mode`          | `?mode=turns`      | `together`, `turns`, or `solo`                  |
| `test`          | `?test=1`          | Exposes `window.__game`                         |
| `fast`          | `?fast=1`          | Shortens the lock, porthole, and celebration    |

Play again mixes the seed with the play count, so `?seed=1` still deals a fresh set the next time.

## Voice and music

The narrator is a bank of 300 pre-rendered HeyGen clips in `public/voice/` (about 1.7 MB, loaded per clip on demand).
Prompts are joined from whole-sentence and word clips. A line with a missing piece falls back to the device's
Web Speech voice. Background music is an original loop (`public/audio/music/cozy-loop.mp3`) that ducks under the
narrator. The 🔊 button mutes everything; 🎵 toggles only the music and is remembered. See `public/audio/CREDITS.md`.

Rebuilding the bank: `npx tsx scripts/voice/inventory.ts && npx tsx scripts/voice/plan.ts && npx tsx scripts/voice/prepare.ts`,
render each `scripts/voice/batches/batch-NN.txt` with the voice, save word timestamps to `raw/`, then `python3 scripts/voice/build_clips.py`.

## Likeness

`?lab=characters` has Front, 3/4, Side, and Back, a screenshot sheet, and preset JSON. Knob notes live in `docs/likeness-mapping.md`.
