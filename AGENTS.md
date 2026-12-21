# KindLab site: guide for AI agents

Static site for kindlab.app (Cloudflare Pages, output folder = repo root, no build command).

## Files
- `index.html`: the whole page. Projects are `.card`s; timeline entries are `<li class="entry">` in `[data-entries]`.
- `style.css`: design "Daylight grid": white / near-black, Space Grotesk headings, Inter body, one colour per project
  (`.c-rw` RealWake, `.c-sp` SpinePulse, `.c-hf` Heartfelt, `.c-pl` PulseLab, `.c-fam` family websites, `.c-kl` KindLab).
  Light and dark: system setting by default, the header button saves a choice (`theme.js` applies it before paint).
- `site.js`: theme button, scroll reveals, timeline rail and filter, contact form (opens a prefilled email; no backend).
- `fonts/`: self-hosted Space Grotesk and Inter (SIL Open Font License). Nothing loads from other sites; `_headers` CSP enforces it.

## Adding a timeline entry
Copy an `<li class="entry">` to the TOP of the list. Set `class="entry c-<project> reveal"`, `data-project`
(kindlab | realwake | spinepulse | heartfelt | pulselab | family) and `data-kind` (milestone | release | learning).
Only real facts: never invent dates, numbers or events.

## Rules
- English, plain and honest. No ads, trackers, cookies or third-party requests.
- Mobile first: check 390 px width (no sideways scrolling) and 1280 px, light and dark.
- Animations move only `opacity` and `transform` and stop under Reduce Motion. Content must be visible without JS.
- Add a line to `CHANGELOG.md` for every visible change.
