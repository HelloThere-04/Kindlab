// Builds index.html from template.html + content/*.mjs, behind-the-prompts/index.html from door.template.html and privacy/index.html from privacy.template.html. Run: node build.mjs  (node build.mjs --check fails if index.html is stale)
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
// Cache-busting: each CSS/JS link gets ?v=<content hash>, so a returning visitor never keeps an old copy.
const ver = (f) => createHash('sha256').update(readFileSync(f)).digest('hex').slice(0, 8);
import { projects, bench } from './content/projects.mjs';
import { entries } from './content/entries.mjs';

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const PROJ = { kindlab: ['kl', 'KindLab'], realwake: ['rw', 'RealWake'], spinepulse: ['sp', 'SpinePulse'], heartfelt: ['hf', 'Heartfelt'], pulselab: ['pl', 'PulseLab'], family: ['fam', 'Family'], fudge: ['fl', 'Fudge Labs'], prompts: ['pr', 'Behind the prompts'], bench: ['bn', 'The bench'] };
const KIND = { milestone: 'Milestone', release: 'Release', learning: 'Learning' };
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const dayOf = (e) => { const x = day(e.date); return e.approx ? { ...x, short: e.approx[0], long: e.approx[1] } : x; };
const day = (d) => { const [y, m, dd] = d.split('-').map(Number); return { y, m, d: dd, short: `${dd} ${MONTHS[m - 1].slice(0, 3)}`, long: `${dd} ${MONTHS[m - 1]} ${y}` }; };
const icon = (id, cls = '') => `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true"><use href="#i-${id}"/></svg>`;

for (const e of entries) {
  if (!PROJ[e.project]) throw new Error(`Unknown project "${e.project}" in ${e.id}`);
  if (!KIND[e.kind]) throw new Error(`Unknown kind "${e.kind}" in ${e.id}`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(e.date)) throw new Error(`Bad date in ${e.id}`);
  for (const f of [e.image, e.still, e.thumb]) if (f && !existsSync(f)) throw new Error(`Missing picture ${f} in ${e.id}`);
  if (e.image && !e.thumb) throw new Error(`${e.id} has a picture but no thumb (a square cut-out in img/t/)`);
  if (/-live\./.test(e.image || '') && !e.still) throw new Error(`${e.id} moves, so it needs a still for Reduce Motion`);
  if (e.mood && e.mood !== 'dark') throw new Error(`Unknown mood "${e.mood}" in ${e.id} (only 'dark')`);
}
// Space Grotesk draws straight quotes like closing ones, so quotes in display text become real pairs.
const curly = (t) => t && t.replace(/"([^"]*)"/g, '\u201c$1\u201d');
for (const e of entries) { e.title = curly(e.title); e.summary = curly(e.summary); }
const ids = new Set();
for (const e of entries) { if (ids.has(e.id)) throw new Error(`Duplicate id ${e.id}`); ids.add(e.id); }
// The same picture twice makes the log look unfinished (it once showed one logo three times in a row).
const shown = new Map();
for (const e of entries) if (e.image) { if (shown.has(e.image)) throw new Error(`${e.id} and ${shown.get(e.image)} show the same picture ${e.image}`); shown.set(e.image, e.id); }
// A thumbnail that moves shows its still under Reduce Motion.
const thumb = (e) => {
  const img = `<img class="thumb" src="${e.thumb}" alt="" loading="lazy" decoding="async" width="72" height="72">`;
  return e.thumb === e.image && e.still ? `<picture><source media="(prefers-reduced-motion: reduce)" srcset="${e.still}">${img}</picture>` : img;
};
const sorted = [...entries].sort((a, b) => b.date.localeCompare(a.date));

// Project cards (Behind the prompts has the door under the cards instead)
const cards = projects.filter((p) => !p.door).map((p) => `
      <button class="card c-${p.c} reveal" type="button" data-open="project:${p.id}" data-scene="${p.id}">
        <span class="icon">${icon(p.icon)}</span>
        <span class="name">${esc(p.name)}</span>
        <span class="line">${esc(p.line)}</span>
        <span class="state">${esc(p.status)}</span>
        <span class="more" aria-hidden="true">${icon('arrow')}</span>
      </button>`).join('');

// Bench
const benchHtml = bench.map((b) => `
      <button class="bench-item reveal" type="button" data-open="bench:${b.id}">
        <span class="bench-state" data-state="${esc(b.state.toLowerCase())}">${esc(b.state)}</span>
        <span class="bench-name">${esc(b.name)}</span>
        <span class="bench-note">${esc(b.note)}</span>
      </button>`).join('');

// Timeline grouped by month
let tl = ''; let month = '';
for (const e of sorted) {
  const d = dayOf(e); const key = `${d.y}-${d.m}`;
  if (key !== month) { if (month) tl += '\n        </ol>\n      </div>'; month = key; tl += `\n      <div class="month" data-month><h3 class="month-h">${MONTHS[d.m - 1]} ${d.y}</h3>\n        <ol class="entries">`; }
  const [c, pname] = PROJ[e.project];
  tl += `
          <li class="entry c-${c} reveal${e.mood ? ' mood-' + e.mood : ''}" data-project="${e.project}" data-kind="${e.kind}" data-amb="${e.mood === 'dark' ? 'night' : c}">
            <a class="box" href="#/log/${e.id}" data-open="entry:${e.id}">
              <span class="when"><time datetime="${e.date}">${d.short}</time></span>
              <span class="txt">
                <span class="meta">${esc(pname)} · ${KIND[e.kind]}</span>
                <span class="title">${esc(e.title)}</span>
                <span class="sum">${esc(e.summary)}</span>
              </span>
              ${e.image ? thumb(e) : `<span class="go" aria-hidden="true">${icon('arrow')}</span>`}
            </a>
          </li>`;
}
tl += '\n        </ol>\n      </div>';

// Chip counts
const count = (f) => entries.filter((e) => f === 'all' || e.project === f || e.kind === f || (f === 'pulse' && (e.project === 'heartfelt' || e.project === 'pulselab'))).length;
const chip = (f, label, c = '') => `<button type="button" class="chip${c ? ' c-' + c : ''}" aria-pressed="${f === 'all'}" data-filter="${f}">${c ? '<i></i>' : ''}${label}<span class="n">${count(f)}</span></button>`;
const chips = [chip('all', 'All'), chip('realwake', 'RealWake', 'rw'), chip('spinepulse', 'SpinePulse', 'sp'), chip('pulse', 'Heartfelt', 'hf'), chip('family', 'Family', 'fam'), chip('fudge', 'Fudge Labs', 'fl'), chip('prompts', 'Behind the prompts', 'pr'), chip('bench', 'The bench', 'bn'), chip('learning', 'Learnings only')].join('\n        ');

// Data for the detail sheets (read by site.js; not executed)
const data = {
  entries: sorted.map((e) => ({ ...e, c: PROJ[e.project][0], pname: PROJ[e.project][1], kindLabel: KIND[e.kind], long: dayOf(e).long })),
  projects, bench,
};
const json = JSON.stringify(data).replace(/</g, '\\u003c');

const out = readFileSync('template.html', 'utf8')
  .replace(/(href|src)="(style\.css|theme\.js|scenes\.js|secrets\.js|sky\.js|site\.js|finale\.js)"/g, (m, a, f) => `${a}="${f}?v=${ver(f)}"`)
  .replace('<!--CARDS-->', cards)
  .replace('<!--BENCH-->', benchHtml)
  .replace('<!--CHIPS-->', chips)
  .replace('<!--TIMELINE-->', tl)
  .replaceAll('<!--COUNT-->', String(entries.length))
  .replace('<!--DATA-->', json);

// The public door to the private course: same logo symbol, versions on its CSS/JS too.
const DOOR = 'behind-the-prompts/index.html';
const NOT_FOUND = '404.html';
const PRIVACY = 'privacy/index.html';
const sprite = () => `<svg class="sprite" width="0" height="0" aria-hidden="true">${readFileSync('template.html', 'utf8').match(/<symbol id="kl-mark".*?<\/symbol>/s)[0]}</svg>`;
const lost = readFileSync('404.template.html', 'utf8')
  .replace(/(href|src)="\/(style\.css|theme\.js)"/g, (m, a, f) => `${a}="/${f}?v=${ver(f)}"`)
  .replace('<!--SPRITE-->', sprite);
const privacy = readFileSync('privacy.template.html', 'utf8')
  .replace(/(href|src)="\.\.\/(style\.css|theme\.js)"/g, (m, a, f) => `${a}="../${f}?v=${ver(f)}"`)
  .replace('<!--SPRITE-->', sprite);
const door = readFileSync('door.template.html', 'utf8')
  .replace(/(href|src)="\.\.\/(style\.css|door\.css|theme\.js|door\.js)"/g, (m, a, f) => `${a}="../${f}?v=${ver(f)}"`)
  .replace('<!--SPRITE-->', sprite);

if (process.argv.includes('--check')) {
  if (readFileSync(DOOR, 'utf8') !== door) { console.error(`${DOOR} is out of date: run node build.mjs`); process.exit(1); }
  if (readFileSync(PRIVACY, 'utf8') !== privacy) { console.error(`${PRIVACY} is out of date: run node build.mjs`); process.exit(1); }
  if (readFileSync(NOT_FOUND, 'utf8') !== lost) { console.error(`${NOT_FOUND} is out of date: run node build.mjs`); process.exit(1); }
  if (readFileSync('index.html', 'utf8') !== out) { console.error('index.html is out of date: run node build.mjs'); process.exit(1); }
  console.log('index.html is up to date');
} else {
  writeFileSync('index.html', out);
  mkdirSync('behind-the-prompts', { recursive: true });
  writeFileSync(DOOR, door);
  mkdirSync('privacy', { recursive: true });
  writeFileSync(PRIVACY, privacy);
  writeFileSync(NOT_FOUND, lost);
  console.log(`index.html: ${entries.length} entries, ${projects.length} projects, ${bench.length} bench items`);
}
