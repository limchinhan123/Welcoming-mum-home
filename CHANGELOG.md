# Changelog

## M2 — Full deck, team turn, door, group hug

Rae's lane now deals every question that already had a generator shape: count, add, take-away under 10, typing, shapes, colours, patterns, odd-one-out, compare, first letters, and a tap-together jigsaw. Daddy gets quick maths plus odd-one-out, family trivia, and dares that Rae judges. The deck varies the types, keeps a shape card on the shape lock, and eases off with a comfort card after a struggle. Levels climb after three quick first tries and step down after two helped ones, once per skill in a session.

A miss only wobbles. The third miss, or Muse holding hands, still flies a sparkle. There is no red mark and no buzzer. When the knob is full, Rae taps and Daddy holds Enter (in solo or taking-turns, Daddy's helper fills along with her). The door swings, Steffi hop-walks in with the bags, sets them down, and the family hugs under hearts and confetti. The sticker page then gives both players at least two badges, with Play again and All done. The only number is the team sparkle total.

### Known gaps

- High-fives, Muse Magic, the doorbell song, and silly hats are still ahead.
- Typing uses the on-screen letter strip and the real keyboard. There are no pre-rendered letter voice clips yet, so the line is spoken by the device voice.
- Steffi's walk uses the whole figure. The grocery totes near her feet come along if they are still beside her when the door opens.
- Together mode still deals one card at a time so Rae keeps the pace. The lanes are not on screen simultaneously.

## M1.5 r3 — Framing, porch, porthole, TRELLIS characters

The overview sits back at a 32° three-quarter angle and fits the whole diorama — plinth, living room, door, porch, and a little sky — into the space beside the cards on desktop and into the top of the screen on a phone. Steffi stands outside on the porch, about 0.6 m from the door, turned so both the overview and the round window see her face, with two grocery totes at her feet. The porthole camera sits inside the round window (the door panel has a hole, the glass is a faint tint) and looks out at her head, shoulders, bag tops, the porch lantern, and the evening garden. The wall sconce is a warm glow instead of a white bloom, and a soft peach fill keeps faces out of shadow.

The family is the free TRELLIS meshes in `public/models/` (Brandon, Rae with Muse baked in, Steffi). They are static, so cheering, waving, and the celebration are whole-body hops and tilts on a wrapper. The procedural character kit is gone. The bird stays.

Shots: `shots/m15-r3-desk-gameplay.png`, `shots/m15-r3-desk-porthole.png`, `shots/m15-r3-mobile-gameplay.png`, `shots/m15-r3-mobile-porthole.png`, `shots/m15-r3-lab-front.png`, `shots/m15-r3-lab-back.png`.

### DECISION

- Characters are generated with TRELLIS (MIT) via the free trellis-community/TRELLIS Hugging Face Space, from our own concept art.
- Brandon is the adult height. Steffi is 0.95× and Rae is 0.62×. Muse is not a separate figure.
- Skin is a warm peach (`#F6CBA8`) with a little sheen and no environment-map shine.

## M1.5 r1 — Felt chibi characters

The family is built from smooth lathe and sphere pieces with a shared felt material, so they read as soft vinyl toys. Heads are large and slightly wide, hands are mittens, and shoes are chunky and rounded. A canvas face sits on the front of the head and still swaps for blink and joy. Brandon has a spiked black cap and thin round glasses. Rae has a fringe, two high pigtails with pink ties, a white bow, and holds Muse low enough that her face stays clear. Steffi has a chin-length bob with no bald back, sunglasses on the hair, pearl studs, and four soft grocery bags. Lab shots: `shots/m15-r1-lab-front.png`, `shots/m15-r1-lab-back.png`.

### DECISION

- Felt is a character material only. Scene props keep the existing toy material.
- Rae is 62% of the adult height and Steffi is 95% of Brandon. Hugged Muse is about 35% of Rae.
- Skin is a warm peach. Hair, clothes, bags, and Muse use the same sheen and fuzz map.
- The lab keeps Front, 3/4, Side, and Back, with a soft key light and a hemisphere.

### Known gaps

- The porthole beat still sets Steffi to an open smile.
- The lab hair sliders do not rebuild the mesh.
- Glasses stay a modest silver without an environment map.
- Foods in the bags are simple silhouettes.

## M1 fix round 1 — Framing, porthole, characters, personalisation

The overview is a high three-quarter view of the whole dollhouse: living room, sage door, porch, plinth, warm sky, and clouds. The porthole beat hides the cards, holds for at least 2.5s unless `?fast=1`, and shows Steffi's face and grocery bags in a round window with a speech bubble. Steffi has a chin-length bob and stands on the porch. Rae's face is clear, with high pigtails, and Muse sits at her chest. Count cards include penguins, bunnies, and Rae's foods, drawn as stroked icons. Eggs stay visible, and taken-away objects get a cross.

### DECISION

- `?test=1` no longer shortens the porthole. `?fast=1` does. End-to-end tests pass `fast=1`.
- The overview lift uses a taller virtual frame and keeps the bottom slice, so the dollhouse sits above the cards.
- Portrait phones use a wide field of view so the same dollhouse fits in the top half.
- Door plates are about a tenth of the door height. The plate and icon fall off together.
- Penguin, bunny, noodle, dumpling, pizza, chawanmushi, and fish cake sit in the item list with apples and eggs. No Peppa Pig or Hello Kitty. The living room has an original pig plush and a bow-wearing kitty.

## M1 — Vertical slice

A full session plays from the title to the sticker page. Count, add, and subtract cards for Rae. Daddy types a sum and presses Enter. Five locks, a helper jar, a team-turn ring, a porthole beat, celebration confetti, and resume after reload.

Screenshots: `screenshots/m1-title.png`, `screenshots/m1-play.png`, `screenshots/m1-porthole.png`, `screenshots/m1-lab.png`.

### DECISION

- Together mode shows one card at a time, Rae then Daddy. Overlapping cards and Daddy dares wait for M4.
- Only Solo + Normal uses 2 sparkles a lock. Short stays 3 locks × 3. Long stays 4.
- `R` replays Daddy's line. It is not a xylophone key.
- Tone mapping is Neutral. It stays warmer than a grey AgX look on this palette.
- Faces are canvas planes on the front of the head.
- No environment map in this slice. Brass and glasses use a lower metalness so they stay gold and silver under the hemisphere light.
- The porthole is a round CSS mask and a camera in front of Steffi. The door panel is solid.
- Grocery bags hang on Steffi's spine and sway. Muse in the hug is not pinned to the floor. The lab shows a fourth, standalone Muse.
- The silent-switch tip is remembered for the browser tab, not written into the save file.
- `?fast=1` shortens lock, beat, and celebration timers. `?test=1` installs hooks and does not pause when the window blurs. Hiding the tab still pauses and saves.
- A jarred Daddy sparkle lands on the current lock if there is room, otherwise on the next lock, and it will not finish a lock that has no Rae sparkle.
- Rae's portrait stays on. Turning Daddy off selects Solo.
- Levels stay where the deck put them. The adaptive ladder is M3.
- The first Rae card is count level 1. Daddy's first card is a short hello and gives no sparkle.
- Taking Turns is included. A coarse pointer or a window under 1024px selects it. `?mode=` overrides that.

### Deferred

- The rest of the question types, the full deck weights, and the adaptive ladder (M3).
- High-five, dares, badges, and the long celebration (M4). This celebration moves on after a few seconds and can be skipped.
- Post-FX, N8AO, the env map, material merge, and the full prop list (M5).
- The tier governor and the performance spec (M6).
- Parents menu and the parental gate are present as a stub and are not on the title yet (M3).
- Kokoro render script is written and not run. Voice is Web Speech only.
- The helper jar is counted in the save. A jar badge on Daddy's lane is later.

## M0 — Scaffold

Vite, TypeScript, three.js, Vitest, Playwright, ESLint, and Prettier. Cream stage, self-hosted Fredoka and Andika, noindex headers, and a sample unit test. The game chunk plus three.js is about 160 KB gzipped, under the 250 KB note for this milestone.

## M1.5 Forge audit fixes

- Fixed ghost trails: postprocessing's EffectComposer disables renderer.autoClear, so N8AO's beauty target accumulated frames. autoClear is now on around the AO render.
- TRELLIS skin: dropped the warm tint, added a small albedo emissive lift so golden-hour light and ACES don't push skin orange.
- Steffi faces the overview camera at 3/4 and turns to the window for the porthole beat.
- The turn banner is hidden during the porthole beat.
- scripts/m15-audit.mjs: headless real-click audit (lock 1, porthole, lab, 1280x800 + 390x844).
