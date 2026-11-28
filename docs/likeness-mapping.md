# Likeness mapping

Word the family uses, and the preset knobs that follow it. Change the numbers in `src/characters/presets/*.ts`, then check `?lab=characters`.

| Feedback                | Change                                               |
| ----------------------- | ---------------------------------------------------- |
| spikier                 | `spikeLength × 1.15`, `spikeCount + 2`               |
| softer spikes           | `spikeLength × 0.85`, `spikeSweep` toward 0          |
| glasses too small       | torus radius `0.055` upward, tube stays `0.006`      |
| pigtails higher         | pigtail curve control points `y × 1.1`               |
| Rae too tall            | `height` stays `0.62` (adults stay `1`)              |
| bob shorter             | lathe bottom control point up by `0.05 × headRadius` |
| bags heavier            | tote scale `× 1.1` on Steffi's bag group             |
| Muse smaller in the hug | parent scale `× 0.62` (already the hug scale)        |

The lab sliders edit Brandon's spike count, length, and sweep on the preset object. A rebuilt figure picks them up the next time the lab loads.
