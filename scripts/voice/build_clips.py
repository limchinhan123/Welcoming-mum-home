#!/usr/bin/env python3
"""Slice HeyGen batch renders (raw/*.json word timestamps + wav/*.wav) into small mono mp3 clips.
Writes public/voice/clips/*.mp3 and public/voice/manifest.json."""
import json, os, re, subprocess, sys, glob, hashlib

ROOT = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(ROOT, '..', '..', 'public', 'voice')
CLIPS = os.path.join(OUT, 'clips')
os.makedirs(CLIPS, exist_ok=True)
for f in glob.glob(CLIPS + '/*.mp3'):
    os.remove(f)

TARGET_MEAN_DB = -22.0

def mean_db(wav):
    r = subprocess.run(['ffmpeg', '-hide_banner', '-i', wav, '-af', 'volumedetect', '-f', 'null', '-'],
                       capture_output=True, text=True)
    m = re.search(r'mean_volume: (-?[\d.]+) dB', r.stderr)
    return float(m.group(1)) if m else TARGET_MEAN_DB

def norm(t):
    return re.sub(r"[^a-z0-9']", '', t.lower())

manifest = {'voice': 'heygen:janet-4270665f', 'sentences': {}, 'fragments': {}, 'ms': {}}
total = 0
problems = []
for bf in sorted(glob.glob(ROOT + '/batches/batch-*.json')):
    name = os.path.basename(bf)[:-5]
    batch = json.load(open(bf))
    raw = json.load(open(f'{ROOT}/raw/{name}.json'))
    wav = f'{ROOT}/wav/{name}.wav'
    words = raw['words']
    gain = TARGET_MEAN_DB - mean_db(wav)
    idx = 0
    spans = []
    for it in batch['items']:
        ws = words[idx: idx + it['nwords']]
        idx += it['nwords']
        spans.append((it, ws))
    for n, (it, ws) in enumerate(spans):
        # sanity: words line up with what we asked for
        got = norm(ws[0]['text'])
        want_text = re.sub(r'<[^>]+>', '', it['text']).split()[0]
        if got != norm(want_text):
            problems.append((name, it['id'], got, norm(want_text)))
        prev_end = spans[n - 1][1][-1]['end_time'] if n else 0.0
        next_start = spans[n + 1][1][0]['start_time'] if n + 1 < len(spans) else raw['duration']
        start = max(ws[0]['start_time'] - 0.07, (prev_end + ws[0]['start_time']) / 2)
        tail = 0.40 if it['kind'] == 'sentence' else 0.14
        end = min(ws[-1]['end_time'] + tail, ws[-1]['end_time'] + (next_start - ws[-1]['end_time']) * 0.6)
        out = f"{CLIPS}/{it['id']}.mp3"
        af = (f'silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.01,'
              f'areverse,silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.03,areverse,'
              f'volume={gain:.2f}dB,alimiter=limit=0.9,afade=t=in:d=0.006,areverse,afade=t=in:d=0.04,areverse')
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-ss', f'{start:.3f}', '-to', f'{end:.3f}', '-i', wav,
                        '-af', af, '-ac', '1', '-ar', '24000', '-c:a', 'libmp3lame', '-b:a', '40k', out], check=True)
        dur = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', out],
                                   capture_output=True, text=True).stdout.strip() or 0)
        key = it['key']
        (manifest['sentences'] if it['kind'] == 'sentence' else manifest['fragments'])[key] = it['id']
        manifest['ms'][it['id']] = round(dur * 1000)
        total += os.path.getsize(out)
print('clips', len(manifest['ms']), 'bytes', total, 'problems', problems)
json.dump(manifest, open(f'{OUT}/manifest.json', 'w'), separators=(',', ':'), sort_keys=True)
