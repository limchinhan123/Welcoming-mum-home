# Audio credits

## Narrator voice (`public/voice/`)

Pre-rendered speech clips made with HeyGen Voice text-to-speech (HeyGen public voice
"Janet - Warm & Approachable", en-US, voice id `4270665fc47f44aa989c093bb3dc2b99`), generated once on the
owner's own HeyGen plan and bundled as small mono MP3s. 300 clips: whole sentences plus word fragments that
the game joins for sums, counting and typing prompts. `public/voice/manifest.json` maps text to clips.
Rebuild: `scripts/voice/` (inventory.ts, plan.ts, prepare.ts, then `build_clips.py`).
Anything without a clip falls back to the device's Web Speech voice.

Daddy's and Mummy's own voices can be dropped in later: see `src/content/voice-config.ts`.

## Background music (`public/audio/music/cozy-loop.mp3`)

"Cozy loop" is an original piece composed and rendered for this game by `scripts/voice/compose_music.py`
(music-box melody, soft plucks, warm bass and pad, 88 BPM, 16 bars, seamless loop). No third-party audio.
Released as CC0 / public domain with this project.

HeyGen's music catalogue (`search_audio_sounds`) was checked first. Its tracks are AI-generated for HeyGen
videos and the tool states no licence for reuse in a separate web game, so none were used.

## Sound effects

The xylophone notes and answer chimes are synthesised in WebAudio. No audio files.
