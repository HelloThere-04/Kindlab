# KindLab brand

The mark: three filled dots for what exists, and a fine dashed ring for whatever comes next.

| File | Use |
| --- | --- |
| `kindlab-mark-light.svg` / `.png` | Mark on light backgrounds |
| `kindlab-mark-dark.svg` / `.png` | Mark on dark backgrounds |
| `kindlab-lockup-light.svg` / `.png` | Mark + "kindlab" wordmark (outlined, no font needed) on light |
| `kindlab-lockup-dark.svg` / `.png` | Same, on dark |
| `kindlab-app-icon-light.svg` / `.png` | Square icon with a white tile (avatars, apple-touch-icon) |
| `kindlab-app-icon-dark.svg` / `.png` | Square icon with a dark tile |
| `../favicon.svg` | Browser tab: solid thin ring, because dashes blur at 16 px |
| `kindlab-mark-small.svg` | Mark at 16 to 24 px on light or dark (solid ring, no tile): the "Designed by KindLab" line on other sites |

PNGs: marks and icons 1024 × 1024, lockups 512 px tall, transparent where there is no tile.

## Geometry (48 × 48 grid)
- Dots: r 9 at (14, 14) orange, (34, 14) teal, (14, 34) blue.
- Ring: centre (34, 34), r 8, stroke 1.5, 12 dashes of 15° each, centred on 0°, 30°, 60° … so it is symmetric on both axes.
  Drawn as 12 arc segments (not `stroke-dasharray`) so every renderer shows it the same.
- Below 24 px use the favicon version (solid ring, r 7.6, stroke 2.4).

## Colours
| | Light | Dark |
| --- | --- | --- |
| Orange | `#F08A4B` | same |
| Teal | `#1F9E89` | same |
| Blue | `#3A6FE0` | same |
| Ring grey | `#9AA3B2` | `#8A93A1` |
| Ink | `#0E1116` | `#ECEFF4` |
| Background | `#FFFFFF` | `#0D1015` |

Project colours on the site add pink `#D9466F` (Heartfelt), violet `#7A5AC8` (family) and amber `#C0892E` (the bench).

## Type
Space Grotesk (wordmark 700, tracking −3 %, headings 600) and Inter (body). Both SIL Open Font License, self-hosted in `../fonts/`.

Regenerate the files: `scripts/brand.py` (needs `pip install fonttools brotli`), PNGs with `scripts/brand-png.mjs` (Playwright).
