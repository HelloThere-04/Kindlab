# Changelog

## Unreleased
- Family websites: both are live now (status, facts and the link to www.easytag.ch), with two new log entries: easytag.ch goes live (22 Dec) and the finished move off Jimdo (23 Dec).
- Fudge Labs corrected: still paused (not coming back yet), the repo entry says so, photos captioned as autumn 2026.
- The door: after a knock, visitors can write a letter to ask for access (a message and an email address), fold it, and push it under the door with a finger. Only Jonas reads the letters, and they are deleted after 90 days.
- The door: a small smiling face looks out when you knock, instead of an eye (Jonas found the eye scary).
- Behind the prompts: a door under the project cards leads to a public welcome page (`/behind-the-prompts/`) for Jonas's private course. The door answers when you knock, and visitors get one question to try. The course itself stays behind its login.
- PulseLab is now Heartfelt: one project card and sheet linking to heartfelt.kindlab.app, one filter chip, and a log entry. Older entries keep the old name, and old links to the PulseLab sheet open Heartfelt. Fudge Labs takes its free place in the orbit.
- New log entry: the great usage-limit heist (a learning about priorities).
- Log dates checked against the repos: the three KindLab launch entries are one now, Fudge Labs batch #1 has its real date (28 Oct). Everything still on 21 Dec really happened that day.
- Fudge Labs survey entry now uses the real Tally numbers (253 views, 49 answers) instead of "over 130 scans".
- Fudge Labs is a project again (off the bench): own colour, icon, scene (a slab sliced as you scroll), filter chip, picture gallery from Jonas, the tester flyer on its survey entry (QR code blurred) and a log entry about the comeback.
- Project sheets can show a `gallery` of whole pictures.
- Pictures are never cropped in detail pages any more: portrait screenshots show whole (so the RealWake pose tracking is visible), landscape photos keep their full height. Log thumbnails focus lower in the picture.
- `AGENTS.md`: deploy rules, brand rules, the list of every KindLab site with its links, and lessons learned.
- Cookie-free visit counts with Cloudflare Web Analytics (no cookies, no profiles); footer says so.
- SpinePulse logo file renamed so phones that cached the old picture show the new logo.
- Sitemap index also lists RealWake's sitemap (realwake.kindlab.app).
- Search engines: `robots.txt`, a sitemap for KindLab's page, a sitemap index that also lists SpinePulse's sitemap, and a canonical link.
- SpinePulse: new twisted-ribbon logo (card icon, orbit, picture, scene colours), link now points to its new website kindlab.app/spinepulse/, and a log entry about both.
- CSS and JS links carry a content hash (`?v=`), so returning visitors always get the newest version.
- The page changes with you: every project sheet opens with its own animated scene (RealWake: stars, then the sun
  rises over the hills as you scroll; SpinePulse: a spine that straightens; Heartfelt, PulseLab, family, bench,
  back door). Scenes play on their own when a sheet is too short to scroll.
- The background follows what is in the middle of the screen (project colour), darkens slowly toward older log
  entries, and turns to night for stalling chapters (`mood: 'dark'`, marked with a moon). Soft cursor light in the
  intro on laptops. All still under Reduce Motion.
- New logo: three dots and a fine dashed ring. Light and dark files in `brand/`, new favicon, share image, and a log entry about the launch.
- Contact address is now hello@kindlab.app.
- Deeper second version: new copy, a rotating "currently wondering" question, stats, the rules of the lab
  (with a hidden fourth), a bench of smaller experiments, and 40 log entries from September to today.
- Everything reacts: project cards, orbit planets and bench items open detail sheets; every log entry opens its own
  page (`#/log/<id>`) with pictures, what broke and what was decided, and newer/older buttons.
- Small toys: shuffle the logo dots, tap the hub, peek into the idea queue, find the back door.
- Built from `content/` by `build.mjs`.
- First version: hero, project cards, timeline with project filter, contact form, light and dark mode, scroll
  animations, phone and laptop layouts.
