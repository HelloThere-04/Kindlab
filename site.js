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
  toggle.addEventListener('click', function () {
    var next = isDark() ? 'light' : 'dark';
    root.dataset.theme = next;
    try { localStorage.setItem('kl-theme', next); } catch (e) {}
    label();
  });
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
      if (e.target.classList.contains('stats')) countUp();
    });
  }, { rootMargin: '0px 0px -6% 0px' }) : null;
  $$('.reveal').forEach(function (el) { io ? io.observe(el) : el.classList.add('in'); });
  if (!io) countUp();

  // ---------- stats count up ----------
  var counted = false;
  function countUp() {
    if (counted) return; counted = true;
    if (still.matches) return;
    $$('[data-count]').forEach(function (el) {
      var end = +el.dataset.count, t0 = performance.now(), dur = 1400;
      (function step(t) {
        var k = Math.min(1, (t - t0) / dur); k = 1 - Math.pow(1 - k, 3);
        el.textContent = Math.round(end * k).toLocaleString('en-US');
        if (k < 1) requestAnimationFrame(step);
      })(t0);
    });
  }

  // ---------- scroll: progress bar, timeline rail, orbit drift, nav ----------
  var bar = $('[data-progress]'), rail = $('[data-rail]'), tlMain = $('[data-entries]'), orbit = $('[data-parallax]');
  var navLinks = $$('.nav a'), navSecs = navLinks.map(function (a) { return $(a.getAttribute('href')); });
  var ambEls = $$('[data-amb]'), ambient = $('.ambient');
  var ticking = false;
  function onScroll() {
    ticking = false;
    var max = document.documentElement.scrollHeight - innerHeight;
    bar.style.setProperty('--p', max > 0 ? (scrollY / max).toFixed(4) : 0);
    var cur = -1;
    navSecs.forEach(function (s, i) { if (s && s.getBoundingClientRect().top < innerHeight * 0.4) cur = i; });
    navLinks.forEach(function (a, i) { a.classList.toggle('on', i === cur); });
    if (still.matches) return;
    var r = tlMain.getBoundingClientRect();
    rail.style.setProperty('--p', Math.max(0, Math.min(1, (innerHeight * 0.6 - r.top) / r.height)).toFixed(3));
    orbit.style.setProperty('--py', (Math.min(scrollY, 600) * -0.06).toFixed(1) + 'px');
    // The background takes the colour of whatever sits in the middle of the screen; stalling chapters turn it to night.
    var mid = innerHeight * 0.5, amb = '';
    for (var i = 0; i < ambEls.length; i++) {
      var b = ambEls[i].getBoundingClientRect();
      if (b.height && b.top <= mid && b.bottom >= mid) { amb = ambEls[i].dataset.amb; if (ambEls[i].tagName === 'LI') break; }
    }
    if (root.dataset.amb !== amb) root.dataset.amb = amb;
    var inTl = r.top < innerHeight && r.bottom > 0;
    ambient.style.setProperty('--depth', inTl ? (+rail.style.getPropertyValue('--p')).toFixed(3) : 0);
  }
  addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  addEventListener('resize', onScroll);
  onScroll();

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
  var qBtn = $('[data-question]'), qText = $('[data-q-text]'), qi = 0;
  qBtn.addEventListener('click', function () {
    qi = (qi + 1) % QUESTIONS.length;
    qBtn.classList.remove('spin'); void qBtn.offsetWidth; qBtn.classList.add('spin');
    qText.classList.add('swap');
    setTimeout(function () { qText.textContent = QUESTIONS[qi]; qText.classList.remove('swap'); }, still.matches ? 0 : 220);
  });

  // ---------- small toys: logo shuffle, the hub, the queue joke ----------
  var COLS = ['#f08a4b', '#1f9e89', '#3a6fe0'], pi = 0;
  function shuffleDots() {
    pi = (pi + 1) % 3;
    for (var k = 0; k < 3; k++) root.style.setProperty('--m' + (k + 1), COLS[(k + pi) % 3]);
  }
  $('[data-shuffle]').addEventListener('click', function () { shuffleDots(); window.scrollTo({ top: 0, behavior: still.matches ? 'auto' : 'smooth' }); });
  var HUB = ['Everything orbits the same question.', 'The lab. Small, but it spins.', 'Three dots, and one still to come.', 'Still here. Try a planet.'];
  var hi = 0, hub = $('[data-hub]'), hubCap = $('[data-hub-cap]');
  hub.addEventListener('click', function () {
    hub.classList.remove('pop'); void hub.offsetWidth; hub.classList.add('pop');
    shuffleDots(); hubCap.textContent = HUB[hi++ % HUB.length];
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
    setTimeout(function () { jokeText.textContent = JOKES[ji++ % JOKES.length]; jokeText.classList.remove('swap'); }, still.matches ? 0 : 200);
  });

  // ---------- rules: open all three to find the fourth ----------
  var rules = $$('[data-rule]'), secret = $('[data-rule-secret]');
  rules.forEach(function (r) {
    r.addEventListener('toggle', function () {
      if (r.open) r.dataset.seen = '1';
      if (secret.hidden && rules.every(function (x) { return x.dataset.seen; })) { secret.hidden = false; }
    });
  });

  // ---------- timeline filter ----------
  var chips = $$('[data-filter]'), entries = $$('.entry'), months = $$('[data-month]'), empty = $('[data-empty]');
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
    empty.hidden = shown > 0;
    onScroll();
  }
  chips.forEach(function (c) { c.addEventListener('click', function () { applyFilter(c.dataset.filter); }); });

  // ---------- detail sheet ----------
  var sheet = $('[data-sheet]'), body = $('[data-sheet-body]');
  var RING = ($('#kl-mark .mr') || { getAttribute: function () { return ''; } }).getAttribute('d');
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
  var FILTER_FOR = { realwake: 'realwake', spinepulse: 'spinepulse', heartfelt: 'pulse', family: 'family', fudge: 'fudge' };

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
      '<div class="s-actions"><a class="s-primary" href="mailto:hello@kindlab.app?subject=' + encodeURIComponent('Through the back door') + '">Write to me</a></div></div>';
  }

  function show(key, fromHash) {
    var parts = key.split(':'), type = parts[0], id = parts[1], html = '';
    if (type === 'project') id = pid(id);
    if (type === 'entry' && byId[id]) { current = byId[id]; html = renderEntry(current); }
    else if (type === 'project' && proj[id]) { current = null; html = renderProject(proj[id]); }
    else if (type === 'bench' && bench[id]) { current = null; html = renderBench(bench[id]); }
    else if (type === 'backdoor') { current = null; html = renderBackdoor(); }
    else return;
    var sk = type === 'entry' ? (current.mood === 'dark' ? 'night' : current.project) : type === 'project' ? id : type === 'bench' ? 'bench' : 'kindlab';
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
    body.classList.remove('swap'); void body.offsetWidth; body.classList.add('swap');
    body.scrollTop = 0;
    prevBtn.hidden = nextBtn.hidden = !current;
    if (current) { prevBtn.disabled = current.i === 0; nextBtn.disabled = current.i === DATA.entries.length - 1; }
    if (!sheet.open) { sheet.showModal(); root.classList.add('locked'); }
    var hash = type === 'entry' ? '#/log/' + id : '#/' + type + (id ? '/' + id : '');
    if (!fromHash && location.hash !== hash) history.pushState({ sheet: 1 }, '', hash);
  }
  function close(fromHash) {
    if (!sheet.open) return;
    var done = function () { sheet.classList.remove('closing'); sheet.close(); root.classList.remove('locked'); if (opener) opener.focus({ preventScroll: true }); };
    if (still.matches) done(); else { sheet.classList.add('closing'); setTimeout(done, 260); }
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
  prevBtn.addEventListener('click', function () { if (current && current.i > 0) show('entry:' + DATA.entries[current.i - 1].id); });
  nextBtn.addEventListener('click', function () { if (current && current.i < DATA.entries.length - 1) show('entry:' + DATA.entries[current.i + 1].id); });
  sheet.addEventListener('cancel', function (ev) { ev.preventDefault(); close(); });
  sheet.addEventListener('click', function (ev) { if (ev.target === sheet) close(); });
  function fromHash() {
    var h = location.hash, m;
    if ((m = h.match(/^#\/log\/([\w-]+)$/))) show('entry:' + m[1], true);
    else if ((m = h.match(/^#\/(project|bench)\/([\w-]+)$/))) show(m[1] + ':' + m[2], true);
    else if (h === '#/backdoor') show('backdoor', true);
    else close(true);
  }
  addEventListener('popstate', fromHash);
  if (location.hash.indexOf('#/') === 0) fromHash();

  // ---------- contact: compose an email in the visitor's own mail app ----------
  var form = $('[data-contact]');
  form.addEventListener('submit', function (ev) {
    ev.preventDefault();
    var name = form.elements.name.value.trim(), msg = form.elements.message.value.trim();
    location.href = 'mailto:hello@kindlab.app?subject=' + encodeURIComponent('Hello KindLab' + (name ? ' from ' + name : '')) + '&body=' + encodeURIComponent(msg);
  });

  // For the curious ones who open the console.
  try { console.log('%ckindlab', 'font: 700 20px sans-serif', '\nCurious? Good. Try the small dot at the very bottom of the page, or write to hello@kindlab.app'); } catch (e) {}
})();
