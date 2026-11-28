# PROGRESS (Forge art-quality pass M1.5)

- 12:53 SGT: Found orphaned cursor-agent "M1 fix round 1" (pid 126367, grok-4.7-xhigh, started 12:27) still editing the tree (33 files dirty on top of 69ae243). Letting it finish rather than run a conflicting second agent. M1.5 rounds start after it ends + checkpoint commit.
- 13:06 SGT: fix round 1 committed (cf0eceb). Starting M1.5 r1 (characters), brief /workspace/forge/briefs/m15_r1.md, log /workspace/forge/m15_r1.jsonl
- 13:15 SGT: audit script /workspace/forge/audit/m15-audit.mjs works (BASE env, tag arg). Baseline fr1 shots in shots/fr1-\*.png: lock1 OK both viewports, 0 console errors. fr1 still looks cheap: overview camera low/same, chars blocky, card covers half.
- 13:20 SGT: M1.5 r2 (scene/light/layout/personalisation) launched in parallel in worktree /workspace/forge/rae-door-game-r2 (branch m15-r2, e2e port 4174), log /workspace/forge/m15_r2.jsonl. Merge into main after both finish.
- 13:25 SGT: Image-to-3D route attempted per Brandon steer (free only). Crops in /workspace/forge/i23d/{brandon,rae,steffi}.png. TRELLIS + Hunyuan3D-2 via anonymous gradio_client -> "exceeded ZeroGPU quota / runs limit, authenticate with HF token". HF connector dynamic_space does not expose any 3D Space (TRELLIS endpoint 404/Not Found; discover list has no image-to-3D). TripoSR space RUNTIME_ERROR. No Blender on box. => staying on procedural three.js route (r1 agent). Unblock: a free HF read token in env would let gradio_client use Brandon's free ZeroGPU quota.
- 13:28 SGT: M1.5 r1: felt material (sheen + shared fuzz maps) and smooth lathe/sphere helpers.
- 13:36 SGT: M1.5 r1: curved face decal and cleaner eyes, blush, and smiles (blink/joy still swap textures).
- 13:44 SGT: M1.5 r1: smooth chibi body (big head, mitten hands, rounded shoes) and retuned proportions.
- 13:52 SGT: M1.5 r1: sculpted hair shells (Brandon tufts, Rae pigtails, Steffi full bob).
- 14:05 SGT: M1.5 r1: glasses, bob sunglasses, pearls, felt grocery bags, and Muse cradled at Rae's waist.
- 13:58 SGT: r1 has 6 commits (felt material, face decal, body, hair, accessories); r2 has 2 commits (golden-hour diorama, felt cards). Both agents still iterating. r2 mid-shot showed blank 3D view (watch).
- 13:59 SGT: M1.5 r1: second shape pass (spike nubs, hanging pigtails, open smile, Muse label, lab framing).
- 14:01 SGT: M1.5 r1: type-only geometry imports so lint stays clean.
- 14:04 SGT: M1.5 r1: felt chibi characters. lint, test, build, and e2e green. Lab shots in shots/m15-r1-lab-front.png and shots/m15-r1-lab-back.png.
- 14:11 SGT: resumed after interruption. r1 done (07b72b6), killed idle r1 process. r2 still active (uncommitted scene/postfx/camera edits). Forge flagged ghosting/smearing in r2 shots + camera too close/low.
- 13:48 SGT: M1.5 r2 scene — honey plank/plaster/felt textures, rounded dollhouse props, sage door, golden-hour light, ACES + post (N8AO on high), overview/porthole cameras.
- 13:49 SGT: M1.5 r2 layout — felt cards docked off the house, favourite-item round-robin, penguin and bunny stickers.
- 14:14 SGT: Stopped r2 agent (WIP committed on m15-r2), merged into main with r1. ROOT CAUSE of ghosting: postprocessing EffectComposer sets renderer.autoClear=false; N8AO renders scene into its own beauty target which was then never cleared -> frame accumulation trails. Fixed in src/scene/postfx.ts (autoClear on around ao.render). Audit merge1: lock1 OK desktop+mobile, 0 console errors; ghosting gone. Remaining: camera too close (porch/Steffi cut), Steffi inside facing away, porthole blank, mobile door fills view, skin dull, Rae pigtails flat. Launching r3 (final).
- 14:15 SGT: r3 launched (brief /workspace/forge/briefs/m15_r3.md, log /workspace/forge/m15_r3.jsonl)
- 14:24 SGT: Brandon/parent decision: switch to TRELLIS GLBs (/workspace/forge/i23d/final). Killed r3 before it wrote anything; copied GLBs to public/models/; relaunched r3 with GLB swap (brief updated).
- 14:46 SGT: M1.5 r3: overview camera fits the diorama bounds at 32° from the front-left, above the cards.
- 14:58 SGT: M1.5 r3: TRELLIS GLBs replace the procedural family; Muse stays baked into Rae.
- 15:02 SGT: M1.5 r3: Steffi stands on the porch outside the door, turned 3/4 toward the camera.
- 15:19 SGT: M1.5 r3: grocery totes sit by Steffi's feet; her face stays visible from the porch.
- 15:20 SGT: M1.5 r3: porthole looks out through the round window at Steffi, the lantern, and the garden.
- 15:24 SGT: M1.5 r3: sconce is a warm glow, and faces get a peach fill.
- 15:28 SGT: M1.5 r3: lint, tests, build, and e2e are green; framing shots saved.
- 15:35 SGT: r3 done (cbdfa5c), idle process killed. Launching small fix round (brief /workspace/forge/briefs/m15_fix.md, log /workspace/forge/m15_fix.jsonl).
- 15:36 SGT: checks on cbdfa5c: lint OK, unit 41/41, build OK, e2e 2/2.
- 15:51 SGT: parent steer: also porthole cam too close (clips Steffi's head) -> frame full upper body + bags. Fix-round agent doesn't have this; Forge will do it after agent ends.
- 15:52 SGT: M1.5 fix: front door faces the overview camera (~10° off-axis) with the porch to its right.
- 15:54 SGT: M1.5 fix: figures ~1.5× (Rae still 0.62× Brandon); Rae stands clear of the coffee table.
- 15:56 SGT: M1.5 fix: drop the peach material multiply so TRELLIS skin stays a light peach under ACES.
- 15:58 SGT: M1.5 fix: mobile overview zooms so the dollhouse fills the width above the sheet.
- 16:11 SGT: M1.5 fix: door faces camera, bigger figures, natural skin. lint, unit 41, build, e2e 2/2 green.
- 16:23 SGT: fix round done (6352485) + Forge tweaks (skin emissive lift, Steffi yaw for overview vs porthole, hide turn banner in porthole). Final checks: lint OK, unit 41/41, build OK, e2e 2/2, audit lock1 OK on both viewports, 0 console errors. Final shots shots/m15-\*.png.

# M2 (branch m2 from d85af9a)

- 16:25 SGT: Created branch m2 (main tree) + worktree /workspace/forge/rae-door-game-m2art (branch m2-art). Parallel cursor rounds: game track (main, log /workspace/forge/m2*game.jsonl, E2E_PORT 4181) and art track (worktree, log /workspace/forge/m2_art.jsonl, E2E_PORT 4180). Briefs in /workspace/forge/briefs/m2*\*.md. Merge m2-art -> m2 after; ff master only after all checks.
- 16:37 SGT: full-game audit script /workspace/forge/audit/m2-audit.mjs validated on d85af9a baseline: reaches STICKERS both viewports, 0 errors; baseline mobile 257 draw calls / 97.5k tris, 1.64 MB transferred; only count/add/sub/b_math served. (swiftshader fps not meaningful.)
- 16:45 SGT: M2 game: generators for every Rae type plus Daddy odd/family/dare, deck variety, shape-lock, comfort, and adaptive levels.
- 16:52 SGT: game track: bc80ce4 (generators/deck/adaptive), 0c58aaa (all cards + hint ladder). art track: 03c6bbd (compact cutaway shell), ba69908 (grocery bags).
- 16:58 SGT: M2 game: cards play by click or keyboard, hint ladder still sparkles, door swing, Steffi walk-in, group hug, sticker page.
- 17:01 SGT: game track done (8ba2fe1): agent reports lint/unit 54/build/e2e 4 green. Auditing.
- 17:09 SGT: game-track audit (site-game, 8ba2fe1): full game to STICKERS on 1280x800 + 390x844, 0 console errors; types seen: count/add/sub/odd/type/shape/pattern/compare/jigsaw + b_math/b_odd/b_dare. Issues: celebration + stickers camera far too close (Steffi's head fills the frame, camera clips Brandon). Shots in /workspace/forge/audit/tmpshots/game-\*.
- 17:14 SGT: resumed after interruption. art agent still active (3 commits + 11 dirty files, reworking layout/shell). Its 17:03 shot: roof hides the interior (needs open cutaway like scene.png). Waiting up to ~15 min, then merge.
- 16:25 SGT: Created branch m2 (main tree) + worktree /workspace/forge/rae-door-game-m2art (branch m2-art). Parallel cursor rounds: game track (main, log /workspace/forge/m2*game.jsonl, E2E_PORT 4181) and art track (worktree, log /workspace/forge/m2_art.jsonl, E2E_PORT 4180). Briefs in /workspace/forge/briefs/m2*\*.md. Merge m2-art -> m2 after; ff master only after all checks.
- 16:50 SGT: M2 art: compact cutaway shell — pitched sage roof, thick left wall, thin log plinth, filled living room and porch.
- 16:54 SGT: M2 art: four overstuffed grocery bags at Steffi's feet with noodle, chawanmushi, pizza, dumplings, naruto, leek, and baguette.
- 16:53 SGT: M2 art: strawberry icon (seeds + leaves) distinct from the apple; Muse decal; lab and game share ACES and neutral key/fill so skin stays the TRELLIS peach.
- 17:24 SGT: stopped art agent at ~60 min (WIP committed on m2-art), merged into m2.
- 17:27 SGT: merged build checks: tsc OK, unit 54/54, build OK. Launching M2 fix round (brief /workspace/forge/briefs/m2_fix.md, log /workspace/forge/m2_fix.jsonl): cutaway roof, real bags, hug/stickers camera.
- 17:40 SGT: M2 fix: roof is a back cap plus a thin front eave, with rafters across the open room.
- 17:44 SGT: M2 fix: grocery piles are bulging totes with handles, rims, and food sticking out.
- 17:33 SGT: merged audit (mg): full game to STICKERS both viewports, 0 errors. Mobile perf: 93 draw calls (was 257) but 249k tris (was 97k) -> needs trimming. Load 1.71 MB. Mobile end panel clipped at left edge. Roof still hides interior; bags are boxes; hug/stickers cam too close.
- 18:05 SGT: box restarted; committed m2_fix WIP (tsc OK, unit 56/56). Next: audit, tris, end panel.
- 18:11 SGT: a1 audit (22498dc): cutaway now shows rafters + interior, bags read as bags with foods, celebration cam OK, end panel fine on desktop. Fixed: shingles were RoundedBox x hundreds (~300 tris each) -> BoxGeometry; Steffi moved right so she doesn't cover the locks; stickers panel max-width on mobile.

- 2026-11-28 18:35 SGT: hug pass. Steffi leaves the bags on the porch (they hid the hug), Rae/Brandon gather without crossing behind her, no spin during the hug, everyone ends facing the camera. Hug camera centred on the family on mobile; celebration banner moved up top; stale turn tag and subtitle cleared. Mobile tris measured 114,860 / 123 calls (budget ~120k) after plain-box shingles. End panel fits 390 px. Audit now waits on game time (swiftshader runs the scene clock slowly).

- 18:55 SGT: verification step 1 on 9ed4131: lint PASS, unit 56/56 PASS, build PASS, e2e 4/4 PASS. Step 2 (full play-through, both viewports) running; desktop shots already in shots/m2-final-desk-\*.

- 19:00 SGT: verification step 2 on 9ed4131: full play-through to STICKERS PASS at 1280x800 and 390x844, 0 console errors (lab page also 0). Rae types seen: count/add/sub/odd/type/shape/pattern (+compare/jigsaw on mobile); Daddy: b_math/b_odd/b_dare. Mobile 123 draw calls / 114,860 tris (under the 120k target); load ~1.1-1.2 s local, 1.71 MB. Desktop perf sample is not meaningful under swiftshader (renderer.info reset by the composer). Shots: shots/m2-final-{desk,mobile}-{gameplay,door-open,walk-in,hug,state-stickers,final,...}.png. Step 3: no blockers found.

- 20:32 SGT: touch input fix on master. Daddy's number cards only listened to physical keydown, so a real Android phone (welcome-home-mummy.vercel.app) could not enter '40 - 26'. The on-screen pad (0-9, backspace, Enter) now always shows, not only in Taking Turns. Digit boxes are tappable. Physical keyboard still works. Waiting lane hides on a narrow screen so the pad fits. Play-through at 390x844 and 360x780, 0 console errors. New e2e: tests/e2e/touch.spec.ts (hasTouch, no keyboard.press). Shots: shots/fix-touch-\*.png.
