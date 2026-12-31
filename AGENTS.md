# KindLab site: guide for AI agents

One guide for every coding agent (Claude Code, Codex, Gemini, Cursor...). `CLAUDE.md` only points here.
Keep it short and true; fix it in the same change when you change something it describes.

Static site for kindlab.app (Cloudflare Pages, output folder = repo root, no build command needed:
the built `index.html` is committed). KindLab is the hub for all of Jonas's projects, so this repo also keeps
the list of every site below: when one of them moves, both sides change.

## Deploy and collaboration
- Cloudflare Pages project `kindlab`, git-connected, production branch `main`: **merging to `main` = live** at
  kindlab.app and www.kindlab.app within a minute or two. Other branches get `*.kindlab.pages.dev` previews.
- Work on a branch and open a pull request into `main`; whether and when it merges is Jonas's call.
  Several agents work here in parallel: `git fetch` and rebase on `origin/main` right before pushing, rebuild
  `index.html` after a rebase (never hand-merge it), keep both lines when `CHANGELOG.md` conflicts, and keep each PR to one topic.
- AI crawlers are welcome on every KindLab site. Don't switch on Cloudflare's "AI training: block" (it also blocks Google, Bing and Apple) or Bot Fight Mode (it can stop AI search crawlers and allows no exceptions).
- The zone `kindlab.app` also carries Email Routing (info@ is the public address; hello@ and a catch-all forward everything to kindlab.apps@gmail.com), the
  `kindlab.app/realwake` short-link redirect, the redirect from www to kindlab.app, a rule that blocks break-in scanners (`.php`, `.env`, `.git`, `wp-` paths), the Worker route `kindlab.app/spinepulse*` (SpinePulse's site,
  lives in the spinepulse repo) and the Worker route `kindlab.app/learn*` (Jonas's private course, behind a Cloudflare Access login). Don't remove any of them from here.

## Workflow
- Edit `template.html`, `content/*.mjs`, `style.css` or `site.js`. Never edit `index.html` or `404.html` by hand.
- Run `node build.mjs` (no dependencies), then commit `index.html` with your change.
  `node build.mjs --check` fails if `index.html` is stale. The build also rejects unknown projects/kinds and duplicate ids.
- Check at 390 px and 1280 px, light and dark, with Playwright: no sideways scrolling, no console errors.
- Add a line to `CHANGELOG.md` for every visible change.

## Files
- `content/entries.mjs`: the log. One object per entry: `id`, `date` (YYYY-MM-DD), `project`
  (kindlab | realwake | spinepulse | heartfelt | pulselab | family | fudge | prompts | bench), `kind` (milestone | release | learning),
  (`pulselab` = entries from before it was renamed Heartfelt; use `heartfelt` for new ones),
  `title`, `summary`, `body` (paragraphs), optional `lists` ({heading: [items]}), the picture (`image`, `imageAlt`, `thumb`, `still`, `imageNote`; see "Pictures in the log"), `link` ([url, label]),
  `approx` ([short, long] date labels for entries whose exact date is unknown), `mood: 'dark'` for a stalling or
  doubting chapter (page turns to night while it is in view; ask Jonas before marking more). Sorted by date at build time.
- `content/projects.mjs`: project cards / detail sheets, and the bench (smaller experiments).
- Behind the prompts (`prompts`): `door: true` in `projects.mjs` means no card, the door under the cards stands for it. Its log follows the sessions Jonas has
  really finished, as saved by the course (kindlab.app/learn). When new ones are finished, update "Finished so far" and `status`, and add one entry for them together, dated to
  the last one. Public: how many, when, and the topic in a few words. Never: his answers, test results, profile, visitors' letters, or course text.
- `template.html`: page skeleton; the build fills `<!--CARDS-->`, `<!--BENCH-->`, `<!--CHIPS-->`, `<!--TIMELINE-->`,
  `<!--COUNT-->` and `<!--DATA-->` (JSON read by `site.js` for the detail sheets).
- `door.template.html`, `door.css`, `door.js`: the public door to the private course, built into `behind-the-prompts/index.html` (its note form posts to `/behind-the-prompts/note`, a Worker route `kindlab-door` with its own database; don't remove that route, and keep the 90 days promised on the page)
  (never edit that by hand). Its button leads to `/learn/`; nothing from the course itself belongs in this public repo.
- `sky.js`: the one canvas behind the page (lights = log entries, constellations, planets, the "stage" chapter, the word after 18 s of stillness, sound). It takes
  everything from the entries, so new ones appear by themselves. It stops drawing when the sky is off screen; keep it that way.
- `secrets.js`: the twelve secrets (`LIST`), notebook, ending. Progress shows as a moon that fills up (`#kl-moon`: footer, notice, notebook). Call `KLRing.find(id)` where a secret is found (`door.js` writes `kl-ring`
  itself). Always exactly twelve, all reachable by touch, never needed to understand the page. Progress is in localStorage only.
- `finale.js`: the celebration after the twelfth secret (12 lights fill the moon, burst, fourth dot, message to Jonas). Preview any time at `kindlab.app/#/full-moon`; the preview saves nothing.
- `privacy.template.html`: built into `privacy/index.html`, the privacy page for kindlab.app (visits, letters, course login). Change it in the same commit as anything that counts, stores or sends data.
- Structured data (`application/ld+json` in `template.html`): KindLab, Jonas and the live apps. Update it when an app is added, renamed or moves.
- `404.template.html`: built into `404.html` (root paths on purpose, it answers at any address).
- `site.js`: theme, scroll reveals, progress bar, timeline rail and filter, detail sheet with `#/log/<id>`,
  `#/project/<id>`, `#/bench/<id>`, `#/backdoor` links, and the small toys (question, hub, queue joke, fourth rule, eclipse, heart).
  Views change through `transition()` (View Transitions API, with a plain fallback); a new way to open a sheet should use `show()`.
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

## Pictures in the log (Jonas, 31 Dec 2026: "why is it just the logo 3 times?")
- Every new entry shows the thing it talks about: a recording of the new animation, a screen of the running app, a render or a photo. A logo only when the entry is about that logo. The build refuses the same `image` twice.
- Where to get them: run the project from its repo and record it with Playwright (SpinePulse `npx vite build` or a single component on a test page, Heartfelt `public/`, Circuits `site/`, the shooter through `window.__apex`,
  the family editors with `tools/editor-test/server.mjs`), or take RealWake's `docs/clips`, `docs/shots`, `Resources/Badges` on `dev`. Nothing real to show? Leave the picture out, never a stand-in.
- Moving pictures are animated WebP (up to about 720 px wide, under 500 KB) or an SVG that moves by itself, named `…-live`, always with a `still` for Reduce Motion. No video files: they need more CSP rules and Safari wants partial downloads.
- `thumb`: a square cut-out, 192 px, in `img/t/`, with the important part in the middle. It may be the moving SVG itself. Big pictures live in `img/log/`.
- `imageNote`: a short caption when the picture is newer than the entry, a sample, or not obvious.
- Never show holiday dates, addresses, real health readings or recognisable people. Look at each picture at 393 px before publishing.

## Rules
- English, honest, a little curious. Only real facts: never invent dates, numbers or events. Approximate dates say so.
- Nothing private: no health numbers, exact recipes, school names or addresses.
- No ads, trackers, cookies or third-party requests (`_headers` CSP: everything from 'self', no inline styles or scripts).
  One exception: the Cloudflare Web Analytics beacon (cookie-free visit counts, `static.cloudflareinsights.com`,
  allowed in the CSP). Nothing else.
- Animations: opacity and transform, plus a one-time blur on reveal. All of it stops under Reduce Motion.
  Content must be readable without JS.

## Brand
- Logo, colours and type: `brand/` (README there). Mark = orange, teal and blue dots plus a fine grey ring of
  12 symmetric arc dashes. Draw the dashes as arc segments, never `stroke-dasharray`; below 24 px (favicon) use the
  solid thin ring. No red or pink in the mark.
- Other sites reuse these files from `brand/`; copy them, don't redraw them.

## House rules (every KindLab app and site)

### We count, we don't track
- Apps and sites may count usage only as **anonymous daily totals**, for example downloads per day and update checks per app version per day.
- Never store IP addresses, device IDs, cookies or anything else that can link a count to a person.
- Website analytics only cookieless (Cloudflare Web Analytics, one token per site), never inside the apps themselves, an editor preview or an app webview.
- Each app's privacy policy gets one short plain line about it, e.g. "We count downloads and update checks anonymously to know how many people use the app. We store no IP addresses or IDs."
- Anything beyond that (feature usage, retention) only with explicit opt-in.
- Reference: SpinePulse (download and active-install counter on its pilot server, `pilot-server/src/counts.ts`, Dec 2026).

How to apply it:
- The privacy line names only what that project really counts. An app that counts nothing keeps saying so; don't add a counter to match the sentence.
- The host (Cloudflare) handles IP addresses to deliver a page. Write "we store no IP addresses", never "nobody sees your IP address".
- To count a device once, let the device remember that it was counted. Never send an ID so that the server can recognise it.
- Workers Logs keep the visitor's IP address with every request by default. On a public Worker leave them off, or set `invocation_logs: false`.
- Remembering a choice (language, theme) on the visitor's own device is fine if it holds no ID and the privacy text is true about it. Prefer `localStorage` to a cookie.

## Every KindLab site (keep these links current)

| Site | Address | Repo / branch | Hosting | KindLab mention |
|---|---|---|---|---|
| KindLab | kindlab.app | Kindlab / `main` | Pages `kindlab` | - |
| RealWake | realwake.kindlab.app | Wakelock / `docs/` on `dev` | Pages `realwake` | "Designed by KindLab" + mark in every footer; homepage signature; press kit |
| SpinePulse site | kindlab.app/spinepulse/ (app: spinepulse.pages.dev/app) | spinepulse / `main` | Pages `spinepulse` + Worker `spinepulse-site` | contact info@kindlab.app; "Designed by KindLab" + mark on every page; "by KindLab" in the top bar; FAQ |
| Heartfelt (formerly PulseLab) | heartfelt.kindlab.app; pulselab.kindlab.app stays, never redirect it (saved readings are per address, and it is the iOS app's privacy URL) | PulseLab / `main` | Worker `pulselab` | "Designed by KindLab" + mark in the footer and privacy page; info sheet |
| KindLab Circuits | circuits.kindlab.app (`noindex` while it is only for friends, so not in the sitemap index) | KindLab-Circuits / `main`, folder `site` | Pages `kindlab-circuits` | "Made by KindLab" on the start page |
| Redshade | redshade.kindlab.app | Redshade / `main`, folder `site` (build `npm run build`) | Pages `redshade` | "Designed by KindLab" + mark in the footer |
| Centre Ambande | centre-ambande.ch | family-websites / `sites/centre-ambande` | Worker `centre-ambande` | «Website ehrenamtlich gestaltet von KindLab» credit (French too) |
| EasyTag | www.easytag.ch (easytag.ch forwards there) | family-websites / `sites/easytag` | Worker `easytag` | "Designed by KindLab" credit |

- Each of those repos has its own `AGENTS.md` (RealWake: `docs/AGENTS.md`) and `CHANGELOG.md`.
- When a project moves, renames or gets a new logo: update `content/projects.mjs`, `img/` (new file name),
  `sitemap-index.xml`, and a log entry; and update the other repo's link to kindlab.app if it has one.
- Jonas's own sites carry the same words a bit more visibly: the mark (`brand/kindlab-mark-small.svg`, 20 px) + `Designed by KindLab`,
  linking here, plus one more mention where it fits.
- Sites made for others (family) carry the discreet credit `Designed by&nbsp;<a href="https://kindlab.app">KindLab</a>`.
- Visitor counts: see "We count, we don't track" above. The beacon is allowed in each site's CSP and mentioned in its privacy text.

## Lessons learned (each one happened once)
- **Browsers keep old files.** A returning visitor kept the old `site.js`; now the build adds `?v=<hash>` to CSS/JS.
  Jonas's phone kept the old SpinePulse logo because the picture kept its file name: changed pictures get a new name.
- **The logo's ring stays plain grey.** Found secrets used to colour its dashes; at header size that looked like a rendering bug (Jonas). Show progress outside the logo.
- **Dashed rings drawn with `stroke-dasharray` came out lopsided** (Jonas noticed): the ring is 12 arc segments.
  At 16 px the dashes blur, so the favicon uses a solid ring.
- **Absolute paths break sites served under a folder.** Under kindlab.app/spinepulse/, a root path like
  `/assets/x.js` asks kindlab.app's own root and the page comes up blank, so SpinePulse builds with relative paths
  (`base: './'`). Never write root paths in a site that can live under a prefix.
- **Only link a page once it renders.** The SpinePulse link was switched only after its new address really showed
  the site; check the live URL before changing a link.
- The live check after a deploy matters more than the local one: open the real address (and a phone) before saying it is done.

- **`.node svg { stroke }` also outlined the logo dots** in the hub (dark rings nobody drew on purpose). Look at the mark up close after styling its parent.
- **Lights slipped off the planets while scrolling in Safari** (Jonas's iPad): a `position: fixed` canvas redrawn from scroll positions is always a moment late.
  Anything that must line up with the page has to scroll with the page (see the top of `sky.js`). Also: Safari fires `resize` when its toolbar folds, and setting a canvas size wipes it.
- **Lines that drew themselves felt abrupt.** Motion in the sky starts from a touch and eases in; nothing appears by itself.
- **Cloudflare Pages without a `404.html` answers every unknown address with the home page**, whose relative CSS then breaks in subfolders.

## A small explanation for Jonas (final reply only)

Jonas builds these projects with AI and wants to pick up how they work along the way. When the task gives you a good
occasion, end your final reply with one short explanation (1 to 3 sentences): a name or technical word you used, or
how something you just touched works in the background.

- Put it last and start it with **By the way:**, so it is easy to skip. No question or quiz.
- Plain words, no prior knowledge assumed, true for this project. Prefer something not explained in this chat before.
- Leave it out when nothing fits, for a quick answer, or when a problem or decision needs the attention.
- It never changes the work: no extra research for it, and nothing of it in code, comments, commits, docs or the product.
