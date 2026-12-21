# KindLab site: guide for AI agents

Static site for kindlab.app (Cloudflare Pages, output folder = repo root, no build command needed:
the built `index.html` is committed).

## Workflow
- Edit `template.html`, `content/*.mjs`, `style.css` or `site.js`. Never edit `index.html` by hand.
- Run `node build.mjs` (no dependencies), then commit `index.html` with your change.
  `node build.mjs --check` fails if `index.html` is stale. The build also rejects unknown projects/kinds and duplicate ids.
- Check at 390 px and 1280 px, light and dark, with Playwright: no sideways scrolling, no console errors.
- Add a line to `CHANGELOG.md` for every visible change.

## Files
- `content/entries.mjs`: the log. One object per entry: `id`, `date` (YYYY-MM-DD), `project`
  (kindlab | realwake | spinepulse | heartfelt | pulselab | family | bench), `kind` (milestone | release | learning),
  `title`, `summary`, `body` (paragraphs), optional `lists` ({heading: [items]}), `image`, `link` ([url, label]),
  `approx` ([short, long] date labels for entries whose exact date is unknown). Sorted by date at build time.
- `content/projects.mjs`: project cards / detail sheets, and the bench (smaller experiments).
- `template.html`: page skeleton; the build fills `<!--CARDS-->`, `<!--BENCH-->`, `<!--CHIPS-->`, `<!--TIMELINE-->`,
  `<!--COUNT-->` and `<!--DATA-->` (JSON read by `site.js` for the detail sheets).
- `site.js`: theme, scroll reveals, progress bar, timeline rail and filter, detail sheet with `#/log/<id>`,
  `#/project/<id>`, `#/bench/<id>`, `#/backdoor` links, and the small toys (question, hub, queue joke, fourth rule).
- `img/`: WebP, max 1000 px. Sources: other repos (RealWake `docs/shots`, family-websites). No faces without a reason.
- `fonts/`: self-hosted Space Grotesk and Inter (SIL Open Font License).

## Rules
- English, honest, a little curious. Only real facts: never invent dates, numbers or events. Approximate dates say so.
- Nothing private: no health numbers, exact recipes, school names or addresses.
- No ads, trackers, cookies or third-party requests (`_headers` CSP: everything from 'self', no inline styles or scripts).
- Animations: opacity and transform, plus a one-time blur on reveal. All of it stops under Reduce Motion.
  Content must be readable without JS.
