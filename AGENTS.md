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
  (kindlab | realwake | spinepulse | heartfelt | pulselab | family | fudge | bench), `kind` (milestone | release | learning),
  `title`, `summary`, `body` (paragraphs), optional `lists` ({heading: [items]}), `image`, `link` ([url, label]),
  `approx` ([short, long] date labels for entries whose exact date is unknown), `mood: 'dark'` for a stalling or
  doubting chapter (page turns to night while it is in view; ask Jonas before marking more). Sorted by date at build time.
- `content/projects.mjs`: project cards / detail sheets, and the bench (smaller experiments).
- `template.html`: page skeleton; the build fills `<!--CARDS-->`, `<!--BENCH-->`, `<!--CHIPS-->`, `<!--TIMELINE-->`,
  `<!--COUNT-->` and `<!--DATA-->` (JSON read by `site.js` for the detail sheets).
- `site.js`: theme, scroll reveals, progress bar, timeline rail and filter, detail sheet with `#/log/<id>`,
  `#/project/<id>`, `#/bench/<id>`, `#/backdoor` links, and the small toys (question, hub, queue joke, fourth rule).
- `scenes.js`: the animated SVG scene at the top of each sheet (`KLScenes[project | 'bench' | 'kindlab' | 'night']`).
  Scroll-linked parts read `--s` (0 to 1) set on the sheet body; `data-late` flips the caption. SVG attributes and
  CSS only (the CSP forbids inline styles). The ambient background (`.ambient`, `data-amb` on `<html>`) is in `style.css`.
- Links: keep every project URL in `content/projects.mjs` current with where the project really lives (check before each change).
- `img/`: WebP, max 1000 px. When a picture changes, give it a new file name (browsers keep old images cached). Detail pages never crop: portrait pictures get `.tall` automatically and show whole; check the important part is visible at 390 px. Sources: other repos (RealWake `docs/shots`, family-websites). No faces without a reason.
- `robots.txt`, `sitemap.xml` (KindLab's own page), `sitemap-index.xml` (lists every sitemap served under
  kindlab.app and its subdomains, e.g. `/spinepulse/sitemap.xml`, `realwake.kindlab.app/sitemap.xml`; submitted once in
  the Search Console Domain property). A new project adds its sitemap there. Only list sitemaps whose URLs are on
  kindlab.app or a subdomain (not *.pages.dev).
- `fonts/`: self-hosted Space Grotesk and Inter (SIL Open Font License).

## Rules
- English, honest, a little curious. Only real facts: never invent dates, numbers or events. Approximate dates say so.
- Nothing private: no health numbers, exact recipes, school names or addresses.
- No ads, trackers, cookies or third-party requests (`_headers` CSP: everything from 'self', no inline styles or scripts).
  One exception: the Cloudflare Web Analytics beacon (cookie-free visit counts, `static.cloudflareinsights.com`,
  allowed in the CSP). Nothing else.
- Animations: opacity and transform, plus a one-time blur on reveal. All of it stops under Reduce Motion.
  Content must be readable without JS.
