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

## Voice

The game speaks with the browser's Web Speech API. Clips are optional. `scripts/voice/render.py` is the local Kokoro recipe. It is not run here. See `docs/recording-guide.md`.

## Likeness

`?lab=characters` has Front, 3/4, Side, and Back, a screenshot sheet, and preset JSON. Knob notes live in `docs/likeness-mapping.md`.
