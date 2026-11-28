# Recording Steffi's lines

The game speaks with the browser until clip files exist. A recording with the same id replaces that line.

1. Run `npx tsx scripts/voice/export-lines.ts` to write `public/audio/voice/lines.json`.
2. Record one line per id. Keep it warm and short. UK English.
3. Name the file `{id}.webm` or `{id}.mp3` and put it in `public/audio/voice/`.
4. Loudness target is −16 LUFS. `scripts/voice/render.py` does that for Kokoro; the same ffmpeg filter works on a family recording.

The game stays playable with none of these files. Web Speech reads the text in `src/content/voice-lines.ts`.
