// KindLab: everything that moves or reacts. No libraries, no tracking.
(function () {
  var root = document.documentElement;
  var $ = function (s, el) { return (el || document).querySelector(s); };
  var $$ = function (s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); };
  var still = window.matchMedia('(prefers-reduced-motion: reduce)');
  var sysDark = window.matchMedia('(prefers-color-scheme: dark)');
  var DATA = JSON.parse($('#kl-data').textContent);
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };

  // ---------- theme ----------
  var toggle = $('[data-theme-toggle]');
  function isDark() { return root.dataset.theme ? root.dataset.theme === 'dark' : sysDark.matches; }
  function label() { toggle.setAttribute('aria-label', isDark() ? 'Switch to light mode' : 'Switch to dark mode'); }
  // Where the browser can (View Transitions), changes grow out of the thing that was tapped. Everywhere else they just happen.
  var vtNow = null;
  function transition(kind, update, ready) {
    if (still.matches || !document.startViewTransition) { update(); return false; }
    root.dataset.vt = kind;
    var t = vtNow = document.startViewTransition(update);
    if (ready) t.ready.then(ready).catch(function () {});
    t.ready.catch(function () {});
    t.finished.catch(function () {}).then(function () { if (vtNow === t) { delete root.dataset.vt; vtNow = null; } });
    return t;
  }
  var flips = [];
  toggle.addEventListener('click', function () {
    var next = isDark() ? 'light' : 'dark', b = toggle.getBoundingClientRect(), x = b.left + b.width / 2, y = b.top + b.height / 2;
    transition('theme', function () {
      root.dataset.theme = next;
      try { localStorage.setItem('kl-theme', next); } catch (e) {}
      label(); document.dispatchEvent(new Event('kl-theme'));
    }, function () {
      var far = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
      root.animate({ clipPath: ['circle(0 at ' + x + 'px ' + y + 'px)', 'circle(' + far + 'px at ' + x + 'px ' + y + 'px)'] }, { duration: 620, easing: 'cubic-bezier(.4,0,.2,1)', pseudoElement: '::view-transition-new(root)' });
    });
    // Day, night, day, night, quickly: the two meet.
    var now = Date.now(); flips = flips.filter(function (t) { return now - t < 5000; }); flips.push(now);
    if (flips.length >= 4) { flips = []; eclipse(); }
  });
  function eclipse() {
    if ($('.eclipse')) return;
    var e = document.createElement('div'); e.className = 'eclipse'; e.setAttribute('aria-hidden', 'true');
    e.innerHTML = '<div class="ec-sky"></div><div class="ec-sun"></div><div class="ec-moon"></div><p>Both, then.</p>';
    document.body.appendChild(e);
    setTimeout(function () { KLRing.find('eclipse'); }, 3600);
    setTimeout(function () { e.remove(); }, 6400);
  }
  sysDark.addEventListener('change', label);
  label();

  // ---------- reveal on scroll ----------
  var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (list) {
    var n = 0;
    list.forEach(function (e) {
      if (!e.isIntersecting) return;
      e.target.style.setProperty('--d', Math.min(n++ * 0.06, 0.3) + 's');
      e.target.classList.add('in');
      io.unobserve(e.target);
    });
  }, { rootMargin: '0px 0px -6% 0px' }) : null;
  $$('.reveal').forEach(function (el) { io ? io.observe(el) : el.classList.add('in'); });

  // ---------- stats count up ----------
  // The numbers wait at zero until they are well inside the screen, so the counting happens where somebody can see it.
  // The huge margin at the top also counts them when a link jumps past them.
  if (io && !still.matches && $('.stats')) {
    $$('[data-count]').forEach(function (el) { el.textContent = '0'; });
    var statsIo = new IntersectionObserver(function (list) {
      if (list.some(function (e) { return e.isIntersecting; })) { statsIo.disconnect(); countUp(); }
    }, { rootMargin: '100000px 0px -38% 0px' });
    statsIo.observe($('.stats'));
  }
  function countUp() {
    $$('[data-count]').forEach(function (el) {
      var end = +el.dataset.count, t0 = performance.now(), dur = 1900;
      (function step(t) {
        var k = Math.min(1, (t - t0) / dur); k = 1 - Math.pow(1 - k, 3);
        el.textContent = Math.round(end * k).toLocaleString('en-US');
        if (k < 1) requestAnimationFrame(step);
      })(t0);
    });
  }

  // ---------- scroll: progress bar, timeline rail, orbit drift, nav ----------
  var bar = $('[data-progress]'), rail = $('[data-rail]'), tlMain = $('[data-entries]'), depth = $('[data-depth]'), depthDay = $('[data-depth-day]'), depthDown = $('[data-depth-down]');
  var navLinks = $$('.nav a'), navSecs = navLinks.map(function (a) { return $(a.getAttribute('href')); });
  var ambEls = $$('[data-amb]'), ambient = $('.ambient');
  var ticking = false, entries = $$('.entry');
  function onScroll() {
    ticking = false;
    var max = document.documentElement.scrollHeight - innerHeight;
    bar.style.setProperty('--p', max > 0 ? (scrollY / max).toFixed(4) : 0);
    var cur = -1;
    navSecs.forEach(function (s, i) { if (s && s.getBoundingClientRect().top < innerHeight * 0.4) cur = i; });
    navLinks.forEach(function (a, i) { a.classList.toggle('on', i === cur); });
    if (still.matches) { scenes.forEach(function (c) { c.style.setProperty('--s', 0.8); }); return; }
    setStage();
    var r = tlMain.getBoundingClientRect();
    rail.style.setProperty('--p', Math.max(0, Math.min(1, (innerHeight * 0.6 - r.top) / r.height)).toFixed(3));
    cardScenes();
    // The background takes the colour of whatever sits in the middle of the screen; stalling chapters turn it to night.
    var mid = innerHeight * 0.5, amb = '';
    for (var i = 0; i < ambEls.length; i++) {
      var b = ambEls[i].getBoundingClientRect();
      if (b.height && b.top <= mid && b.bottom >= mid) { amb = ambEls[i].dataset.amb; if (ambEls[i].tagName === 'LI') { setDepth(ambEls[i]); break; } }
    }
    if (root.dataset.amb !== amb) root.dataset.amb = amb;
    if (r.bottom < mid) { var left = entries.filter(function (e) { return !e.hidden; }); if (left.length) setDepth(left[left.length - 1]); }
    var inTl = r.top < innerHeight && r.bottom > 0;
    ambient.style.setProperty('--depth', inTl ? (+rail.style.getPropertyValue('--p')).toFixed(3) : 0);
  }
  // How far down the log you are, counted in days from its newest entry.
  var newest = Date.parse(DATA.entries[0].date), lastDay = '';
  function setDepth(li) {
    var tm = $('time', li), d = tm.dateTime; if (d === lastDay) return; lastDay = d;
    var n = Math.round((newest - Date.parse(d)) / 864e5);
    depthDay.textContent = tm.textContent; depthDown.textContent = n ? n + (n === 1 ? ' day' : ' days') + ' down' : 'the surface';
    depth.className = 'depth on ' + li.className.match(/\bc-\w+/)[0];
  }
  // Each project card carries its scene; it plays with the scroll (the sun rises, the spine straightens).
  var scenes = $$('[data-scene]').map(function (c) {
    var h = window.KLScenes && KLScenes[c.dataset.scene] ? KLScenes[c.dataset.scene]() : '';
    if (h) { c.insertAdjacentHTML('afterbegin', h); c.classList.add('has-art'); }
    return c;
  });
  function cardScenes() {
    scenes.forEach(function (c) {
      var b = c.getBoundingClientRect(), on = b.bottom > -40 && b.top < innerHeight + 40;
      c.classList.toggle('awake', on);
      if (on) { var k = Math.max(0, Math.min(1, (innerHeight * 0.92 - b.top) / (innerHeight * 0.5))); c.style.setProperty('--s', (k * k * (3 - 2 * k)).toFixed(3)); }
    });
  }
  // On a laptop the cards lean a little towards the cursor.
  if (matchMedia('(hover: hover) and (pointer: fine)').matches) $$('.card').forEach(function (c) {
    c.addEventListener('pointermove', function (ev) {
      if (still.matches) return;
      var b = c.getBoundingClientRect(), x = (ev.clientX - b.left) / b.width - 0.5, y = (ev.clientY - b.top) / b.height - 0.5;
      c.style.setProperty('--rx', (y * -5).toFixed(2) + 'deg'); c.style.setProperty('--ry', (x * 6).toFixed(2) + 'deg');
    });
    c.addEventListener('pointerleave', function () { c.style.setProperty('--rx', '0deg'); c.style.setProperty('--ry', '0deg'); });
  });
  // The chapter between intro and projects: three lines, one at a time.
  var stage = $('[data-stage]'), lines = $$('[data-line]'), beatNow = -1, lineGone = -1e4;
  // Every line is written letter by letter. Screen readers get the whole sentence instead of single letters.
  if (!still.matches) lines.forEach(function (l) {
    var text = l.textContent, say = document.createElement('span'), ink = document.createElement('span');
    say.className = 'line-say'; say.textContent = text;
    ink.className = 'line-ink'; ink.setAttribute('aria-hidden', 'true');
    Array.from(text).forEach(function (ch, i) {
      var c = document.createElement('span'); c.textContent = ch; c.style.setProperty('--i', i); ink.appendChild(c);
    });
    l.style.setProperty('--n', text.length);
    l.replaceChildren(say, ink);
  });
  var LINE_GAP = 1000;
  function setStage() {
    var b = stage.getBoundingClientRect(), t = b.height - innerHeight, p = t > 0 ? -b.top / t : 0;
    // Between two lines there is a stretch with no text at all, so the change is noticed. LINE_GAP (ms) keeps it for fast scrolling:
    // the old line needs 550 ms to leave (style.css), the rest is empty.
    var beat = b.top > innerHeight * 0.35 ? -1 : p < 0.26 ? 0 : p < 0.3 ? -1 : p < 0.61 ? 1 : p < 0.65 ? -1 : 2;
    if (beat === beatNow) return;
    var now = performance.now();
    if (beatNow > -1) lineGone = now;
    if (beat > -1) lines[beat].style.setProperty('--wait', Math.round(Math.max(0, LINE_GAP - (now - lineGone))) + 'ms');
    beatNow = beat;
    lines.forEach(function (l, i) { l.classList.toggle('on', i === beat); });
  }
  addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  addEventListener('resize', onScroll);
  onScroll();
  $('.words').classList.add('in');

  // ---------- a soft light follows the cursor in the intro (mouse and trackpad only) ----------
  var glow = $('[data-glow]'), hero = $('.hero');
  if (glow && matchMedia('(hover: hover) and (pointer: fine)').matches) {
    hero.addEventListener('pointermove', function (ev) {
      if (still.matches) return;
      var b = hero.getBoundingClientRect();
      glow.style.setProperty('--gx', (ev.clientX - b.left) + 'px');
      glow.style.setProperty('--gy', (ev.clientY - b.top) + 'px');
    });
  }

  // ---------- the rotating question ----------
  var QUESTIONS = [
    'What would this look like if it were kind?',
    'Does it still work at 6 a.m., half asleep?',
    'What is the smallest version worth shipping?',
    'Would I want this done to me?',
    'Which idea deserves the next month?',
    'What does the camera really see?',
    'Is this a feature, or just a fear?',
  ];
  var qBtn = $('[data-question]'), qText = $('[data-q-text]'), qi = 0, asked = 0;
  qBtn.addEventListener('click', function () {
    asked++; var eighth = asked === QUESTIONS.length; qi = eighth ? qi : (qi + 1) % QUESTIONS.length;
    qBtn.classList.remove('spin'); void qBtn.offsetWidth; qBtn.classList.add('spin');
    qText.classList.add('swap');
    setTimeout(function () { qText.textContent = eighth ? 'What would you build if nobody was watching?' : QUESTIONS[qi]; qText.classList.remove('swap'); if (eighth) KLRing.find('question'); }, still.matches ? 0 : 220);
  });

  // ---------- small toys: logo shuffle, the hub, the queue joke ----------
  var COLS = ['#f08a4b', '#1f9e89', '#3a6fe0'], pi = 0;
  function shuffleDots() {
    pi = (pi + 1) % 3;
    for (var k = 0; k < 3; k++) root.style.setProperty('--m' + (k + 1), COLS[(k + pi) % 3]);
  }
  $('[data-shuffle]').addEventListener('click', function () { shuffleDots(); window.scrollTo({ top: 0, behavior: still.matches ? 'auto' : 'smooth' }); });
  var HUB = ['Everything orbits the same question.', 'The lab. Small, but it spins.', 'Three dots, and one still to come.', 'Still here. Try a planet.'];
  var hi = 0, hub = $('[data-hub]'), hubCap = $('[data-hub-cap]'), hubT;
  hub.addEventListener('click', function () {
    hub.classList.remove('pop'); void hub.offsetWidth; hub.classList.add('pop');
    shuffleDots(); hubCap.textContent = HUB[hi++ % HUB.length];
    KLRing.find('hub'); clearTimeout(hubT); hubT = setTimeout(function () { hubCap.textContent = ''; }, 5000);
  });
  var JOKES = [
    'Queue length: classified.',
    'Rule: one new idea per finished one. I am currently in debt.',
    'Odds it uses the camera: high.',
    'It is probably fudge. It is always a little bit fudge.',
    'Ask again after RealWake ships.',
    'Fine. Tap once more for the real answer.',
    'The real answer: SpinePulse, for people who sit all day.',
  ];
  var ji = 0, joke = $('[data-joke]'), jokeText = $('[data-joke-text]');
  joke.addEventListener('click', function () {
    jokeText.classList.add('swap');
    setTimeout(function () { jokeText.textContent = JOKES[ji++ % JOKES.length]; jokeText.classList.remove('swap'); if (ji === JOKES.length) KLRing.find('queue'); }, still.matches ? 0 : 200);
  });

  // ---------- rules: open all three to find the fourth ----------
  var rules = $$('[data-rule]'), secret = $('[data-rule-secret]');
  rules.forEach(function (r) {
    r.addEventListener('toggle', function () {
      if (r.open) r.dataset.seen = '1';
      if (secret.hidden && rules.every(function (x) { return x.dataset.seen; })) { secret.hidden = false; }
    });
  });

  secret.addEventListener('toggle', function () { if (secret.open) KLRing.find('rule'); });

  // ---------- timeline filter ----------
  var chips = $$('[data-filter]'), months = $$('[data-month]'), empty = $('[data-empty]');
  function applyFilter(f) {
    chips.forEach(function (c) { c.setAttribute('aria-pressed', c.dataset.filter === f ? 'true' : 'false'); });
    var shown = 0;
    entries.forEach(function (e) {
      var p = e.dataset.project;
      var ok = f === 'all' || p === f || e.dataset.kind === f || (f === 'pulse' && (p === 'heartfelt' || p === 'pulselab'));
      e.hidden = !ok;
      if (ok) { shown++; e.classList.add('in'); }
    });
    months.forEach(function (m) { m.hidden = !$$('.entry', m).some(function (e) { return !e.hidden; }); });
    empty.hidden = shown > 0; $('[data-tl-end]').hidden = f !== 'all';
    onScroll();
  }
  chips.forEach(function (c) { c.addEventListener('click', function () { applyFilter(c.dataset.filter); }); });

  // ---------- open one at random: every entry once before any comes twice ----------
  var bag = [];
  $('[data-random]').addEventListener('click', function () {
    if (!bag.length) { bag = DATA.entries.map(function (e) { return e.id; }); for (var i = bag.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = bag[i]; bag[i] = bag[j]; bag[j] = t; } }
    opener = this; show('entry:' + bag.pop());
  });

  // ---------- detail sheet ----------
  var sheet = $('[data-sheet]'), body = $('[data-sheet-body]');
  var RING = $$('#kl-mark .mr').map(function (p) { return p.getAttribute('d'); }).join('');
  // Scenes are scroll-linked: --s goes 0 to 1 over the first part of the sheet (stars to sunrise, slouch to upright...).
  // A sheet too short to scroll plays its scene on its own (the sun still rises).
  var playId = 0;
  function playScene() {
    var my = ++playId, t0 = performance.now() + 700;
    (function step(t) {
      if (my !== playId || !sheet.open) return;
      var k = Math.max(0, Math.min(1, (t - t0) / 2600)); k = k * k * (3 - 2 * k);
      body.style.setProperty('--s', k.toFixed(3)); body.toggleAttribute('data-late', k > 0.55);
      if (k < 1) requestAnimationFrame(step);
    })(performance.now());
  }
  body.addEventListener('scroll', function () {
    playId++;
    if (still.matches || !body.classList.contains('has-scene')) return;
    var k = Math.min(1, body.scrollTop / (body.classList.contains('short') ? 60 : 75));
    body.style.setProperty('--s', k.toFixed(3));
    body.toggleAttribute('data-late', k > 0.55);
  }, { passive: true });
  var prevBtn = $('[data-sheet-prev]'), nextBtn = $('[data-sheet-next]');
  var current = null, opener = null;
  var byId = {}; DATA.entries.forEach(function (e, i) { e.i = i; byId[e.id] = e; });
  var proj = {}; DATA.projects.forEach(function (p) { proj[p.id] = p; });
  var RENAMED = { pulselab: 'heartfelt' }; // old project ids keep working in links and log entries
  var pid = function (id) { return RENAMED[id] || id; };
  var bench = {}; DATA.bench.forEach(function (b) { bench[b.id] = b; });
  var FILTER_FOR = { realwake: 'realwake', spinepulse: 'spinepulse', heartfelt: 'pulse', family: 'family', fudge: 'fudge', prompts: 'prompts' };

  function ext(url, label, cls) { return '<a class="' + cls + '" href="' + esc(url) + '" target="_blank" rel="noopener">' + esc(label) + ' ↗</a>'; }
  function lists(l) {
    if (!l) return '';
    return '<div class="s-lists">' + Object.keys(l).map(function (k) {
      return '<div><h3>' + esc(k) + '</h3><ul>' + l[k].map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></div>';
    }).join('') + '</div>';
  }
  function related(filterFn, skipId) {
    var r = DATA.entries.filter(function (e) { return filterFn(e) && e.id !== skipId; }).slice(0, 5);
    if (!r.length) return '';
    return '<div class="s-related"><h3>From the log</h3>' + r.map(function (e) { return '<a href="#/log/' + e.id + '">' + esc(e.title) + ' <span class="date">· ' + esc(e.long) + '</span></a>'; }).join('') + '</div>';
  }
  function renderEntry(e) {
    var img = e.image ? '<img class="s-img' + (e.contain ? ' contain' : '') + '" src="' + esc(e.image) + '" alt="' + esc(e.imageAlt || '') + '">' : '';
    // Moving pictures show their still under Reduce Motion.
    if (e.still) img = '<picture><source media="(prefers-reduced-motion: reduce)" srcset="' + esc(e.still) + '">' + img + '</picture>';
    if (e.imageNote) img += '<p class="s-note">' + esc(e.imageNote) + '</p>';
    return '<div class="c-' + e.c + '"><p class="meta">' + esc(e.pname) + ' · ' + esc(e.kindLabel) + '</p>' +
      '<h2 id="sheet-title">' + esc(e.title) + '</h2><p class="date">' + esc(e.long) + '</p>' +
      '<p class="lead">' + esc(e.summary) + '</p>' + img +
      (e.body || []).map(function (p) { return '<p class="b">' + esc(p) + '</p>'; }).join('') + lists(e.lists) +
      '<div class="s-actions">' + (e.link ? ext(e.link[0], e.link[1], 's-primary') : '') +
      (proj[pid(e.project)] ? '<button type="button" class="s-secondary" data-goto="project:' + pid(e.project) + '">About ' + esc(proj[pid(e.project)].name) + '</button>' : '') + '</div></div>';
  }
  // A gallery shows each picture whole, at its own shape (never cropped).
  function gallery(g) {
    if (!g || !g.length) return '';
    return '<div class="s-gallery">' + g.map(function (x) { return '<img src="' + esc(x[0]) + '" alt="' + esc(x[1]) + '" loading="lazy">'; }).join('') + '</div>';
  }
  function renderProject(p) {
    var img = p.image ? '<img class="s-img' + (p.contain ? ' contain' : '') + '" src="' + esc(p.image) + '" alt="' + esc(p.imageAlt || '') + '">' : '';
    var links = (p.links || (p.url ? [[p.url, p.urlLabel]] : [])).map(function (l, i) { return ext(l[0], l[1], i ? 's-secondary' : 's-primary'); }).join('');
    var facts = p.facts ? '<dl class="s-facts">' + p.facts.map(function (f) { return '<dt>' + esc(f[0]) + '</dt><dd>' + esc(f[1]) + '</dd>'; }).join('') + '</dl>' : '';
    var f = FILTER_FOR[p.id];
    return '<div class="c-' + p.c + '"><p class="meta">' + esc(p.status) + '</p><h2 id="sheet-title">' + esc(p.name) + '</h2>' +
      '<p class="lead">' + esc(p.line) + '</p>' + img + p.about.map(function (x) { return '<p class="b">' + esc(x) + '</p>'; }).join('') + facts + gallery(p.gallery) +
      '<div class="s-actions">' + links + (f ? '<button type="button" class="s-secondary" data-show-log="' + f + '">Show its log</button>' : '') + '</div>' +
      related(function (e) { return pid(e.project) === p.id; }) + '</div>';
  }
  function renderBench(b) {
    return '<div class="c-bn"><p class="meta">On the bench · ' + esc(b.state) + '</p><h2 id="sheet-title">' + esc(b.name) + '</h2><p class="lead">' + esc(b.note) + '</p>' +
      '<div class="s-actions">' + (b.url ? ext(b.url, 'Open it', 's-primary') : '') + '<button type="button" class="s-secondary" data-show-log="bench">Show the bench log</button></div>' +
      related(function (e) { return e.project === 'bench' && (e.title + e.summary + e.id).toLowerCase().indexOf(b.name.split(' ')[0].toLowerCase()) > -1; }) + '</div>';
  }
  function renderBackdoor() {
    return '<div class="c-kl"><p class="meta">You found the back door</p><h2 id="sheet-title">Open questions on my desk</h2>' +
      '<p class="lead">Not secrets exactly. Just the things I have not figured out yet.</p>' +
      '<div class="s-lists"><div><h3>Right now</h3><ul>' + QUESTIONS.map(function (q) { return '<li>' + esc(q) + '</li>'; }).join('') + '</ul></div></div>' +
      '<p class="b">If you have an answer to any of them, I would genuinely like to hear it.</p>' +
      '<div class="s-actions"><a class="s-primary" href="mailto:info@kindlab.app?subject=' + encodeURIComponent('Through the back door') + '">Write to me</a></div></div>';
  }

  // A card (or a planet) grows into its page and shrinks back into its place when you close it.
  var morph = null, nightT;
  var seen = function (el) { var b = el.getBoundingClientRect(); return b.width && b.bottom > 80 && b.top < innerHeight - 20; };
  function show(key, fromHash, dir) {
    var src = !sheet.open && opener && opener.matches('.card,.node,.bench-item') && seen(opener) && !fromHash ? opener : null;
    if (!src) { fill(key, fromHash, dir); return; }
    src.style.viewTransitionName = 'kl-morph';
    var went = transition('open', function () { src.style.viewTransitionName = ''; sheet.classList.add('morphed'); sheet.style.viewTransitionName = 'kl-morph'; fill(key, fromHash); morph = src; });
    if (went) went.finished.catch(function () {}).then(function () { sheet.style.viewTransitionName = ''; });
    else { sheet.style.viewTransitionName = ''; sheet.classList.remove('morphed'); morph = null; }
  }
  function fill(key, fromHash, dir) {
    clearTimeout(nightT);
    var parts = key.split(':'), type = parts[0], id = parts[1], html = '';
    if (type === 'project') id = pid(id);
    if (type === 'entry' && byId[id]) { current = byId[id]; html = renderEntry(current); }
    else if (type === 'project' && proj[id]) { current = null; html = renderProject(proj[id]); }
    else if (type === 'bench' && bench[id]) { current = null; html = renderBench(bench[id]); }
    else if (type === 'backdoor') { current = null; html = renderBackdoor(); setTimeout(KLRing.find, 1400, 'door'); }
    else if (type === 'notebook') { current = null; html = KLRing.notebook(); KLRing.hide(); }
    else return;
    var sk = type === 'entry' ? (current.mood === 'dark' ? 'night' : current.project) : type === 'project' ? id : type === 'bench' ? 'bench' : type === 'notebook' ? 'ring' : 'kindlab';
    var scene = window.KLScenes && KLScenes[sk] ? KLScenes[sk](RING) : '';
    body.classList.toggle('has-scene', !!scene);
    body.classList.toggle('short', type === 'entry');
    body.innerHTML = scene ? scene + '<div class="sheet-panel">' + html + '</div>' : html;
    body.style.setProperty('--s', 0); body.removeAttribute('data-late');
    // Portrait pictures are shown whole (see .s-img.tall), whatever page they are on.
    body.querySelectorAll('.s-img').forEach(function (im) {
      var fit = function () { if (!im.classList.contains('contain') && im.naturalHeight > im.naturalWidth * 1.15) im.classList.add('tall'); };
      if (im.complete && im.naturalWidth) fit(); else im.addEventListener('load', fit, { once: true });
    });
    if (scene && !still.matches) requestAnimationFrame(function () { if (body.scrollHeight - body.clientHeight < 180) playScene(); });
    if (type === 'entry') {
      if (current.i === DATA.entries.length - 1) setTimeout(KLRing.find, 1600, 'oldest');
      if (current.mood === 'dark') nightT = setTimeout(function () { if (sheet.open && current && current.id === id) KLRing.find('night'); }, 9000);
    }
    if (id === 'heartfelt') tapHeart();
    body.dataset.dir = dir || ''; body.classList.remove('swap'); void body.offsetWidth; body.classList.add('swap');
    body.scrollTop = 0;
    prevBtn.hidden = nextBtn.hidden = !current;
    if (current) { prevBtn.disabled = current.i === 0; nextBtn.disabled = current.i === DATA.entries.length - 1; }
    if (!sheet.open) { sheet.showModal(); root.classList.add('locked'); document.dispatchEvent(new Event('kl-sheet')); }
    var hash = type === 'entry' ? '#/log/' + id : '#/' + type + (id ? '/' + id : '');
    if (!fromHash && location.hash !== hash) history.pushState({ sheet: 1 }, '', hash);
  }
  function close(fromHash) {
    if (!sheet.open) return;
    clearTimeout(nightT); KLRing.hide();
    var done = function () { sheet.classList.remove('closing', 'morphed'); sheet.close(); root.classList.remove('locked'); document.dispatchEvent(new Event('kl-sheet')); if (opener) opener.focus({ preventScroll: true }); };
    var back = morph; morph = null;
    if (still.matches) done();
    else if (back && document.startViewTransition && back.isConnected && seen(back)) {
      sheet.style.viewTransitionName = 'kl-morph';
      transition('close', function () { sheet.style.viewTransitionName = ''; done(); back.style.viewTransitionName = 'kl-morph'; })
        .finished.catch(function () {}).then(function () { back.style.viewTransitionName = ''; });
    } else { sheet.classList.add('closing'); setTimeout(done, 260); }
    if (!fromHash && location.hash.indexOf('#/') === 0) history.pushState({}, '', location.pathname + location.search);
  }
  document.addEventListener('click', function (ev) {
    var t = ev.target.closest('[data-open],[data-goto],[data-show-log],a[href^="#/log/"]');
    if (!t) return;
    if (t.matches('[data-show-log]')) { ev.preventDefault(); close(); applyFilter(t.dataset.showLog); setTimeout(function () { $('#timeline').scrollIntoView({ behavior: still.matches ? 'auto' : 'smooth' }); }, 300); return; }
    ev.preventDefault();
    if (!sheet.open) opener = t;
    var key = t.dataset.open || t.dataset.goto || 'entry:' + t.getAttribute('href').slice(6);
    show(key);
  });
  $('[data-sheet-close]').addEventListener('click', function () { close(); });
  function step(d) { var e = current && DATA.entries[current.i + d]; if (e) show('entry:' + e.id, false, d > 0 ? 'older' : 'newer'); }
  // Arrow keys on a keyboard, a sideways swipe on a phone.
  sheet.addEventListener('keydown', function (ev) { if (ev.key === 'ArrowLeft') step(-1); else if (ev.key === 'ArrowRight') step(1); });
  var tx = 0, ty = 0;
  body.addEventListener('touchstart', function (ev) { tx = ev.touches.length === 1 ? ev.touches[0].clientX : NaN; ty = ev.touches[0].clientY; }, { passive: true });
  body.addEventListener('touchend', function (ev) { var q = ev.changedTouches[0], dx = q.clientX - tx, dy = q.clientY - ty; if (Math.abs(dx) > 70 && Math.abs(dy) < 40 && tx > 30 && tx < innerWidth - 30) step(dx < 0 ? 1 : -1); }, { passive: true });
  prevBtn.addEventListener('click', function () { if (current && current.i > 0) step(-1); });
  nextBtn.addEventListener('click', function () { if (current && current.i < DATA.entries.length - 1) step(1); });
  sheet.addEventListener('cancel', function (ev) { ev.preventDefault(); close(); });
  sheet.addEventListener('click', function (ev) { if (ev.target === sheet) close(); });
  function fromHash() {
    var h = location.hash, m;
    if ((m = h.match(/^#\/log\/([\w-]+)$/))) show('entry:' + m[1], true);
    else if ((m = h.match(/^#\/(project|bench)\/([\w-]+)$/))) show(m[1] + ':' + m[2], true);
    else if (h === '#/backdoor') show('backdoor', true);
    else if (h === '#/notebook') show('notebook', true);
    else close(true);
  }
  // The notebook: pick the colour of the fourth dot, or start over.
  body.addEventListener('click', function (ev) {
    var d = ev.target.closest('[data-dot]'), x = ev.target.closest('[data-ring-reset]');
    if (d) KLRing.pick(d.dataset.dot); else if (x) KLRing.reset(); else return;
    var top = body.scrollTop; $('.sheet-panel', body).innerHTML = KLRing.notebook(); body.scrollTop = d ? top : 0;
    var f = d ? $('[data-dot="' + d.dataset.dot + '"]', body) : $('[data-sheet-close]'); if (f) f.focus({ preventScroll: true });
  });
  document.addEventListener('kl-found', function () { if (sheet.open && location.hash === '#/notebook') $('.sheet-panel', body).innerHTML = KLRing.notebook(); });

  // Heartfelt: tap a rhythm on the heart and it follows you. Only a toy, not a measurement.
  function tapHeart() {
    var sc = $('.scene', body), taps = [], b = document.createElement('button'), say = document.createElement('span');
    b.type = 'button'; b.className = 'heart-tap'; b.setAttribute('aria-label', 'Tap a rhythm for the heart'); say.className = 'heart-say'; say.setAttribute('role', 'status');
    sc.removeAttribute('aria-hidden'); sc.appendChild(b); sc.appendChild(say);
    b.addEventListener('click', function () {
      var now = performance.now(); if (taps.length && now - taps[taps.length - 1] > 2500) taps = [];
      taps.push(now); taps = taps.slice(-6); playId++;
      b.classList.remove('hit'); void b.offsetWidth; b.classList.add('hit');
      if (taps.length < 4) { say.textContent = 'Keep the rhythm…'; return; }
      var ms = (now - taps[0]) / (taps.length - 1);
      body.style.setProperty('--beat', (ms / 1000).toFixed(2) + 's');
      say.textContent = 'It follows you: ' + Math.round(6e4 / ms) + ' a minute.'; KLRing.find('heart');
    });
  }

  // Going through the door: the small door on this page becomes the big one on the next (where the browser can).
  var doorway = $('.doorway');
  doorway.addEventListener('click', function () { $('svg', doorway).style.viewTransitionName = 'kl-door'; });
  addEventListener('pageshow', function () { $('svg', doorway).style.viewTransitionName = ''; });

  window.KLOpen = function (key) { opener = null; show(key); };
  addEventListener('popstate', fromHash);
  if (location.hash.indexOf('#/') === 0) fromHash();

  // ---------- contact: compose an email in the visitor's own mail app ----------
  var form = $('[data-contact]');
  form.addEventListener('submit', function (ev) {
    ev.preventDefault();
    var name = form.elements.name.value.trim(), msg = form.elements.message.value.trim();
    location.href = 'mailto:info@kindlab.app?subject=' + encodeURIComponent('Hello KindLab' + (name ? ' from ' + name : '')) + '&body=' + encodeURIComponent(msg);
  });

  // For the curious ones who open the console.
  try { console.log('%ckindlab', 'font: 700 20px sans-serif', '\nCurious? Good. Twelve small secrets are hidden on this page. No need to read the code. You can, though.'); } catch (e) {}
})();
