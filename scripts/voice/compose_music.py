#!/usr/bin/env python3
"""Original background loop for 'Welcome Home, Mummy!' - music-box melody, soft ukulele-style plucks,
warm bass and a quiet pad. Rendered with numpy so there is no third-party licence. CC0 / original.
Writes public/audio/music/cozy-loop.mp3 (seamless loop; rendered as the middle pass of three)."""
import numpy as np, subprocess, os

def fftconvolve(a, b):
    n = len(a) + len(b) - 1
    m = 1 << (n - 1).bit_length()
    return np.fft.irfft(np.fft.rfft(a, m) * np.fft.rfft(b, m), m)[:n]
SR = 32000
BPM = 88
EIGHTH = 60 / BPM / 2
BAR = 8 * EIGHTH
rng = np.random.default_rng(7)

def midi(n): return 440.0 * 2 ** ((n - 69) / 12)
N = {'C':0,'D':2,'E':4,'F':5,'G':7,'A':9,'B':11}
def p(name):  # 'E5' -> midi
    return 12 * (int(name[-1]) + 1) + N[name[0]]

CHORDS = {
 'C': ['C3','E3','G3','C4'], 'Am': ['A2','E3','A3','C4'], 'F': ['F2','C3','F3','A3'],
 'G': ['G2','D3','G3','B3'], 'Em': ['E2','B2','E3','G3'], 'Dm': ['D3','A3','D4','F4'],
}
PROG = ['C','Am','F','G',  'C','Em','F','G',  'Am','F','C','G',  'F','Em','Dm','G']
MEL = [
 # phrase A
 [('E5',2),('G5',1),('E5',1),('D5',2),('C5',2)],
 [('E5',2),('D5',1),('C5',1),('A4',2),('C5',2)],
 [('A4',2),('C5',1),('F5',1),('E5',2),('C5',2)],
 [('D5',2),('G5',1),('F5',1),('D5',2),('B4',2)],
 # phrase B
 [('G5',1),('E5',1),('G5',1),('A5',1),('G5',2),('E5',2)],
 [('E5',2),('B4',1),('E5',1),('G5',2),('E5',2)],
 [('F5',1),('E5',1),('D5',1),('C5',1),('A4',2),('C5',2)],
 [('B4',1),('D5',1),('G5',1),('F5',1),('D5',4)],
 # phrase C
 [('A4',2),('C5',2),('E5',2),('C5',2)],
 [('F5',2),('E5',2),('C5',2),('A4',2)],
 [('E5',1),('D5',1),('C5',1),('D5',1),('E5',2),('G5',2)],
 [('G5',2),('F5',1),('E5',1),('D5',4)],
 # phrase D
 [('C5',2),('F5',2),('A5',2),('F5',2)],
 [('G5',2),('E5',2),('B4',2),('E5',2)],
 [('F5',2),('D5',2),('A4',2),('D5',2)],
 [('D5',2),('F5',2),('G5',4)],
]
L = len(PROG) * BAR
total = int(SR * L)
PASSES = 3
buf_len = total * PASSES + SR * 3
mel = np.zeros(buf_len); pluck = np.zeros(buf_len); bass = np.zeros(buf_len); pad = np.zeros(buf_len)

def add(buf, start_s, sig):
    i = int(start_s * SR)
    j = min(len(buf), i + len(sig))
    buf[i:j] += sig[: j - i]

def glock(f, dur=1.8):
    t = np.arange(int(SR * dur)) / SR
    s = np.sin(2*np.pi*f*t) * np.exp(-t*2.6) + 0.28*np.sin(2*np.pi*f*2*t) * np.exp(-t*4.5) + 0.10*np.sin(2*np.pi*f*3.01*t) * np.exp(-t*8)
    a = np.minimum(1, t/0.004)
    return s * a * 0.55

def ks(f, dur=1.4):
    n = int(SR * dur)
    d = int(SR / f)
    out = np.zeros(n)
    out[:d] = rng.uniform(-1, 1, d) * np.hanning(d*2)[d:].clip(0.2)  # soft attack-ish burst
    out[:d] = np.convolve(rng.uniform(-1, 1, d), np.ones(3)/3, mode='same')
    for k in range(d, n, d):
        blk = out[k-d:k]
        out[k:k+d] = 0.497 * (blk + np.roll(blk, 1))[: len(out[k:k+d])]
    t = np.arange(n) / SR
    return out * np.exp(-t*1.1)

def bassnote(f, dur=0.9):
    t = np.arange(int(SR*dur)) / SR
    return (np.sin(2*np.pi*f*t) + 0.2*np.sin(2*np.pi*2*f*t)) * np.exp(-t*3.2) * np.minimum(1, t/0.01) * 0.5

def padnote(f, dur):
    t = np.arange(int(SR*dur)) / SR
    env = np.minimum(1, t/0.7) * np.minimum(1, (dur-t)/0.9)
    return (np.sin(2*np.pi*f*t) + 0.5*np.sin(2*np.pi*f*1.003*t)) * env * 0.5

for pas in range(PASSES):
    off = pas * L
    for b, ch in enumerate(PROG):
        bar_t = off + b * BAR
        notes = CHORDS[ch]
        # ukulele-ish plucks: 8 eighths
        pat = [1,2,3,2,1,2,3,2]
        for e in range(8):
            f = midi(p(notes[pat[e]]) + 12 * (1 if pat[e] > 0 else 0)) if False else midi(p(notes[pat[e]]) + 12)
            amp = 0.55 if e % 2 == 0 else 0.4
            if e == 0: amp = 0.7
            add(pluck, bar_t + e*EIGHTH, ks(f) * amp * 0.22)
        # bass on 1 and 3 (beats)
        add(bass, bar_t, bassnote(midi(p(notes[0]))) * 0.55)
        add(bass, bar_t + 4*EIGHTH, bassnote(midi(p(notes[0]) + (7 if False else 0))) * 0.4)
        # pad
        for nn in notes[1:]:
            add(pad, bar_t, padnote(midi(p(nn) + 12), BAR + 0.6) * 0.045)
        # melody
        t = 0
        for name, ln in MEL[b]:
            add(mel, bar_t + t*EIGHTH, glock(midi(p(name))) * 0.30)
            t += ln

def reverb(sig, wet=0.28, rt=1.1):
    n = int(SR * rt)
    ir = rng.standard_normal(n) * np.exp(-np.arange(n) / (SR * rt / 4.5))
    ir[: int(SR*0.012)] = 0
    ir /= np.sqrt(np.sum(ir**2))
    return sig + wet * fftconvolve(sig, ir)[: len(sig)]

mix_l = reverb(mel) * 1.0 + pluck * 0.9 + bass * 0.9 + pad
mix_r = reverb(mel) * 1.0 + np.roll(pluck, int(SR*0.011)) * 0.9 + bass * 0.9 + pad
st = np.stack([mix_l, mix_r], 1)
seg = st[total: 2*total]
# gentle warmth: soft low-pass via smoothing
k = np.ones(3) / 3
seg = np.stack([np.convolve(seg[:, c], k, mode='same') for c in range(2)], 1)
peak = np.abs(seg).max()
seg = seg / peak * 0.85
pcm = (seg * 32767).astype('<i2')
os.makedirs('public/audio/music', exist_ok=True)
raw = 'scripts/voice/cozy-loop.raw'
pcm.tofile(raw)
subprocess.run(['ffmpeg','-y','-loglevel','error','-f','s16le','-ar',str(SR),'-ac','2','-i',raw,
  '-af','loudnorm=I=-20:TP=-3:LRA=7', '-ar','32000','-c:a','libmp3lame','-b:a','64k','public/audio/music/cozy-loop.mp3'], check=True)
os.remove(raw)
print('loop seconds', round(L,2), os.path.getsize('public/audio/music/cozy-loop.mp3'))
