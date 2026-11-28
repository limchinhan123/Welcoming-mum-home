#!/usr/bin/env python3
"""Render voice lines with a local Kokoro install. Do not run this in CI.

Expects `kokoro` and `ffmpeg` on PATH. Reads public/audio/voice/lines.json
(from scripts/voice/export-lines.ts) and writes Opus webm + mp3 next to it.

  ffmpeg loudnorm: I=-16:TP=-1.5:LRA=11
  webm: libopus 32 kbps
  mp3: libmp3lame 48 kbps
"""

from __future__ import annotations

import json
import shutil
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
LINES = ROOT / "public" / "audio" / "voice" / "lines.json"
OUT = ROOT / "public" / "audio" / "voice"


def main() -> int:
    if shutil.which("ffmpeg") is None or shutil.which("kokoro") is None:
        print("kokoro and ffmpeg must be installed locally. This script is not run here.", file=sys.stderr)
        return 1
    if not LINES.exists():
        print("missing lines.json — run export-lines.ts first", file=sys.stderr)
        return 1
    rows = json.loads(LINES.read_text())
    for row in rows:
        wav = OUT / f"{row['id']}.wav"
        subprocess.check_call(["kokoro", "-t", row["text"], "-o", str(wav)])
        loud = OUT / f"{row['id']}.norm.wav"
        subprocess.check_call(
            ["ffmpeg", "-y", "-i", str(wav), "-af", "loudnorm=I=-16:TP=-1.5:LRA=11", str(loud)]
        )
        subprocess.check_call(
            ["ffmpeg", "-y", "-i", str(loud), "-c:a", "libopus", "-b:a", "32k", str(OUT / f"{row['id']}.webm")]
        )
        subprocess.check_call(
            ["ffmpeg", "-y", "-i", str(loud), "-c:a", "libmp3lame", "-b:a", "48k", str(OUT / f"{row['id']}.mp3")]
        )
        wav.unlink(missing_ok=True)
        loud.unlink(missing_ok=True)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
