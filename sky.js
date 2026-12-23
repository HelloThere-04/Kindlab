// The sky: one light per log entry, on one canvas behind the page. Real data, not decoration.
//   intro  - lights circle the lab; angle = project, distance = age (older is further out)
//   stage  - while you scroll they scatter, then gather into the logo: three dots and an open ring
//   still  - leave the page alone for a while at the top and they write a word
// No libraries. With Reduce Motion nothing moves by itself; the sky is drawn once per scroll or pointer event.
(function () {
  var $ = function (s) { return document.querySelector(s); };
  var root = document.documentElement;
  var cv = $('[data-sky]'), orbit = $('[data-orbit]'), stage = $('[data-stage]'), pin = $('.stage-pin');
  var ctx = cv && cv.getContext && cv.getContext('2d');
  if (!ctx || !orbit || !stage) return;
  var still = matchMedia('(prefers-reduced-motion: reduce)'), sysDark = matchMedia('(prefers-color-scheme: dark)');
  var DATA = JSON.parse($('#kl-data').textContent).entries; // newest first
  var TAU = Math.PI * 2;
  var clamp = function (x) { return x < 0 ? 0 : x > 1 ? 1 : x; };
  var smooth = function (a, b, x) { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
  var mix = function (a, b, k) { return a + (b - a) * k; };
  var rnd = (function (s) { return function () { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; })(4711);

  // ---------- the lights ----------
  var RGB = { rw: [240, 138, 75], sp: [31, 158, 137], hf: [217, 70, 111], pl: [217, 70, 111], fam: [122, 90, 200], bn: [200, 144, 50], fl: [150, 98, 66] };
  var SKY = { rw: [255, 160, 100], sp: [64, 214, 190], hf: [250, 110, 148], pl: [250, 110, 148], fam: [170, 142, 250], bn: [240, 190, 96], fl: [214, 154, 118] };
  var LOGO = [[240, 138, 75], [31, 158, 137], [58, 111, 224]];
  // Where each project lives (in turns, clockwise from the top). Planets first, the bench between two of them.
  var HOME = { rw: 0, sp: 0.2, hf: 0.4, pl: 0.4, fl: 0.6, fam: 0.8, bn: 0.9 };
  var GROUP = { rw: 'RealWake', sp: 'SpinePulse', hf: 'Heartfelt', fam: 'Family websites', fl: 'Fudge Labs', bn: 'The bench' };
  var grp = function (c) { return c === 'pl' ? 'hf' : c; };
  var N = DATA.length;
  var lights = DATA.map(function (e, i) {
    var age = i / (N - 1); // by rank, not by days, so a busy week does not end up in one clump
    return { e: e, i: i, c: e.c, g: grp(e.c), age: age, tw: rnd() * TAU, sx: rnd(), sy: rnd(), drift: rnd() * TAU, x: 0, y: 0, lx: 0, ly: 0 };
  });
  // Best of many candidates: keeps lights apart from each other and from the planets.
  var placed = [0, 0.2, 0.4, 0.6, 0.8].map(function (a) { return [Math.sin(a * TAU) * 0.75, -Math.cos(a * TAU) * 0.75, 0.21]; });
  var turn = {}; // each project winds outwards from the newest entry to the oldest, so its line reads as a shape
  lights.forEach(function (l) {
    var best = -9, j = turn[l.g] = (turn[l.g] === undefined ? rnd() * 3 : turn[l.g] + 1.15);
    for (var k = 0; k < 60; k++) {
      var home = HOME[l.c], a = home === undefined ? rnd() * TAU : (home + (Math.sin(j) + (rnd() - 0.5) * 0.7) * (l.c === 'bn' ? 0.13 : 0.095)) * TAU;
      var r = 0.36 + l.age * 0.76 + (rnd() - 0.5) * 0.05, x = Math.sin(a) * r, y = -Math.cos(a) * r, d = 9;
      placed.forEach(function (p) { d = Math.min(d, Math.hypot(p[0] - x, p[1] - y) - p[2]); });
      if (d > best) { best = d; l.a = a; l.r = r; }
    }
    placed.push([Math.sin(l.a) * l.r, -Math.cos(l.a) * l.r, 0]);
  });
  // The logo: twelve lights for the ring, the rest packed into three discs like seeds in a sunflower.
  (function () {
    var disc = N - 12, at = [[14, 14], [34, 14], [14, 34]];
    lights.forEach(function (l, i) {
      if (i >= disc) { var a = (i - disc + 0.5) / 12 * TAU; l.m = [34 + 8 * Math.cos(a), 34 + 8 * Math.sin(a)]; l.ring = i - disc; return; }
      var d = i % 3, k = Math.floor(i / 3), n = Math.ceil((disc - d) / 3), rr = 6.8 * Math.sqrt((k + 0.4) / n);
      l.m = [at[d][0] + rr * Math.cos(k * 2.4), at[d][1] + rr * Math.sin(k * 2.4)]; l.disc = d;
    });
  })();
  // The word the lights write when nobody disturbs them.
  (function () {
    var arc = function (cx, cy, r, a, b, n) { var o = []; for (var i = 0; i <= n; i++) o.push([cx + r * Math.cos(mix(a, b, i / n)), cy + r * Math.sin(mix(a, b, i / n))]); return o; };
    var S = [[[0, 0], [0, 10]], [[4.6, 3.8], [0.7, 6.9], [4.9, 10]], [[8, 4], [8, 10]], [[11, 10], [11, 4]], arc(13.2, 6.2, 2.2, Math.PI, TAU, 8).concat([[15.4, 10]]), arc(21, 7.1, 2.9, 0, TAU, 20), [[23.9, 0], [23.9, 10]]];
    var len = S.map(function (s) { var t = 0; for (var i = 1; i < s.length; i++) t += Math.hypot(s[i][0] - s[i - 1][0], s[i][1] - s[i - 1][1]); return t; });
    var total = len.reduce(function (a, b) { return a + b; }, 0), left = N - 1, pts = [[8, 1.3, -1]];
    S.forEach(function (s, si) {
      var n = si === S.length - 1 ? left : Math.max(2, Math.round((N - 1) * len[si] / total)); n = Math.min(n, left); left -= n;
      for (var k = 0; k < n; k++) {
        var closed = si === 5, d = len[si] * (closed ? k / n : n > 1 ? k / (n - 1) : 0), j = 1, seg = 0;
        for (; j < s.length; j++) { seg = Math.hypot(s[j][0] - s[j - 1][0], s[j][1] - s[j - 1][1]); if (d <= seg || j === s.length - 1) break; d -= seg; }
        var q = seg ? Math.min(1, d / seg) : 0;
        pts.push([mix(s[j - 1][0], s[j][0], q), mix(s[j - 1][1], s[j][1], q), si]);
      }
    });
    lights.forEach(function (l, i) { l.w = pts[i] || pts[0]; });
  })();

  // ---------- planets ----------
  var nodes = [].slice.call(orbit.querySelectorAll('.node:not(.hub)')).map(function (el, i) {
    return { el: el, a: i * 0.2 * TAU, g: ['rw', 'sp', 'hf', 'fl', 'fam'][i], ox: 0, oy: 0, vx: 0, vy: 0, drag: false, x: 0, y: 0 };
  });
  orbit.classList.add('live');
  nodes.forEach(function (n) {
    var sx = 0, sy = 0, far = 0;
    n.el.addEventListener('pointerdown', function (ev) { if (ev.button) return; n.drag = true; far = 0; sx = ev.clientX; sy = ev.clientY; try { n.el.setPointerCapture(ev.pointerId); } catch (e) {} });
    n.el.addEventListener('pointermove', function (ev) {
      if (!n.drag) return;
      var dx = ev.clientX - sx, dy = ev.clientY - sy, d = Math.hypot(dx, dy); far = Math.max(far, d);
      if (d < 5) return;
      var pull = d > 0 ? 190 * (1 - Math.exp(-d / 190)) / d : 0; // the further, the harder
      n.ox = dx * pull; n.oy = dy * pull; n.vx = n.vy = 0; wake();
      if (d > 80) KLRing.find('pull');
    });
    ['pointerup', 'pointercancel'].forEach(function (t) { n.el.addEventListener(t, function () { if (!n.drag) return; n.drag = false; if (far > 30) sound.note(n.g, 0, 0.5); wake(); }); });
    // A pull is not a tap.
    n.el.addEventListener('click', function (ev) { if (far > 8) { ev.stopPropagation(); ev.preventDefault(); far = 0; } });
    n.el.addEventListener('pointerenter', function (ev) { if (ev.pointerType === 'mouse') { focusG = n.g; startCon(n.g); } });
    n.el.addEventListener('pointerleave', function () { if (focusG === n.g) focusG = ''; });
    n.el.addEventListener('focus', function () { if (n.el.matches(':focus-visible')) { focusG = n.g; startCon(n.g); } });
    n.el.addEventListener('blur', function () { focusG = ''; });
    n.el.addEventListener('keydown', function (ev) {
      var k = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[ev.key];
      if (!k) return; ev.preventDefault(); n.ox += k[0] * 60; n.oy += k[1] * 60; if (Math.hypot(n.ox, n.oy) > 80) KLRing.find('pull'); wake();
    });
  });

  // ---------- constellations: each project's entries, joined in the order they happened ----------
  var ORDER = ['rw', 'sp', 'hf', 'bn', 'fam', 'fl'], oi = 0, con = null, focusG = '', nextCon = 0;
  var sets = {}; ORDER.forEach(function (g) { sets[g] = lights.filter(function (l) { return l.g === g; }).reverse(); });
  var skyCap = $('[data-sky-cap]'), hubCap = $('[data-hub-cap]');
  function startCon(g) {
    if (con && con.g === g && con.out === 0) return;
    con = { g: g, t: performance.now(), played: 0, out: 0 };
    if (!hubCap.textContent) skyCap.textContent = GROUP[g] + ', ' + sets[g].length + ' entries, joined in the order they happened.';
    wake();
  }

  // ---------- sound: off until asked for. Every project has its own note, every constellation is a small melody ----------
  var sound = (function () {
    var ac, out, on = false, btn = $('[data-sound]'), lab = $('[data-sound-label]');
    var BASE = { rw: 0, sp: 3, hf: 5, fl: 1, fam: 7, bn: 2, kl: 4 }, SC = [0, 2, 4, 7, 9];
    btn.addEventListener('click', function () {
      on = !on;
      if (on && !ac) {
        var A = window.AudioContext || window.webkitAudioContext; if (!A) { on = false; return; }
        ac = new A(); out = ac.createGain(); out.gain.value = 0.5;
        var d = ac.createDelay(1), f = ac.createGain(), lp = ac.createBiquadFilter(); d.delayTime.value = 0.38; f.gain.value = 0.38; lp.type = 'lowpass'; lp.frequency.value = 2200;
        out.connect(lp); lp.connect(ac.destination); lp.connect(d); d.connect(f); f.connect(d); f.connect(ac.destination);
      }
      if (ac) { if (on) ac.resume(); else ac.suspend(); }
      btn.setAttribute('aria-pressed', String(on)); lab.textContent = on ? 'Quiet, please' : 'Hear the sky';
      if (on) { con = null; startCon(ORDER[oi++ % ORDER.length]); }
    });
    document.addEventListener('visibilitychange', function () { if (ac && on) { if (document.hidden) ac.suspend(); else ac.resume(); } });
    return { note: function (g, step, vol) {
      if (!on || !ac) return;
      var s = (BASE[g] || 0) + step, hz = 220 * Math.pow(2, (SC[((s % 5) + 5) % 5] + 12 * Math.floor(s / 5)) / 12), t = ac.currentTime;
      [[1, 1, 'sine'], [2.004, 0.25, 'triangle']].forEach(function (p) {
        var o = ac.createOscillator(), v = ac.createGain(); o.type = p[2]; o.frequency.value = hz * p[0];
        v.gain.setValueAtTime(0.0001, t); v.gain.exponentialRampToValueAtTime((vol || 0.3) * p[1] * 0.5, t + 0.02); v.gain.exponentialRampToValueAtTime(0.0001, t + 1.8);
        o.connect(v); v.connect(out); o.start(t); o.stop(t + 1.9);
      });
    } };
  })();

  // ---------- pointer: lights lean towards it, and say what they are ----------
  var ptr = { x: -999, y: -999, on: false }, near = null, tag = document.createElement('a');
  tag.className = 'sky-tag'; tag.tabIndex = -1; tag.setAttribute('aria-hidden', 'true'); document.body.appendChild(tag);
  function setNear(l) {
    if (l === near) return; near = l;
    tag.classList.toggle('on', !!l); root.classList.toggle('on-light', !!l);
    if (!l) return;
    tag.href = '#/log/' + l.e.id; tag.className = 'sky-tag on c-' + l.c;
    tag.textContent = ''; var b = document.createElement('b'); b.textContent = l.e.long; tag.appendChild(b); tag.appendChild(document.createTextNode(l.e.title));
    sound.note(l.g, Math.round((1 - l.age) * 7), 0.25);
  }
  var free = function (t) { return !(t && t.closest && t.closest('a,button,input,textarea,summary,dialog,.top,.sky-tag')); };
  function pick(x, y, reach) {
    if (state.gather > 0.25 || state.word > 0.3 || !state.live) return null;
    var best = null, d = reach;
    lights.forEach(function (l) { var q = Math.hypot(l.x - x, l.y - y); if (q < d) { d = q; best = l; } });
    return best;
  }
  document.addEventListener('pointermove', function (ev) {
    calm();
    if (ev.pointerType !== 'mouse') return;
    ptr.x = ev.clientX; ptr.y = ev.clientY; ptr.on = true;
    if (ev.target.closest && ev.target.closest('.sky-tag')) return;
    setNear(free(ev.target) ? pick(ev.clientX, ev.clientY, 24) : null); wake();
  }, { passive: true });
  document.documentElement.addEventListener('pointerleave', function () { ptr.on = false; setNear(null); });
  document.addEventListener('click', function (ev) {
    if (ev.target.closest && ev.target.closest('.sky-tag')) { setTimeout(setNear, 0, null); return; }
    if (!free(ev.target)) { setNear(null); return; }
    var l = pick(ev.clientX, ev.clientY, matchMedia('(pointer: coarse)').matches ? 30 : 24), was = near;
    if (!l) { setNear(null); return; }
    // Mouse: one click opens it. Touch: the first tap names the light, a second one (or a tap on the name) opens it.
    if (ptr.on || l === was) { setNear(null); KLOpen('entry:' + l.e.id); } else { setNear(l); wake(); }
  });

  // ---------- stillness ----------
  var lastMove = performance.now(), wordOn = false, WAIT = 18000;
  function calm() { lastMove = performance.now(); if (wordOn) { wordOn = false; wake(); } }
  ['scroll', 'keydown', 'pointerdown', 'touchstart', 'wheel'].forEach(function (t) { addEventListener(t, calm, { passive: true }); });
  setInterval(function () {
    if (wordOn || document.hidden || performance.now() - lastMove < WAIT) return;
    if (scrollY > 260 || !state.live || $('[data-sheet]').open) return;
    wordOn = true; setNear(null); con = null; wake();
    setTimeout(function () { if (wordOn) KLRing.find('still'); }, 3400);
  }, 1000);

  // ---------- drawing ----------
  var W = 0, H = 0, D = 1, state = { gather: 0, scatter: 0, word: 0, live: true }, born = performance.now() + 250, spin = 0, last = 0, raf = 0;
  function size() { D = Math.min(2, devicePixelRatio || 1); W = innerWidth; H = innerHeight; cv.width = Math.round(W * D); cv.height = Math.round(H * D); wake(); }
  function isDark() { return root.dataset.theme ? root.dataset.theme === 'dark' : sysDark.matches; }
  function wake() { if (!raf) { last = 0; raf = requestAnimationFrame(frame); } }

  function frame(now) {
    raf = 0;
    var dt = last ? Math.min(0.05, (now - last) / 1000) : 0.016; last = now;
    var quiet = still.matches, or = orbit.getBoundingClientRect(), sr = stage.getBoundingClientRect();
    // Nothing of the sky on screen: stop until the next scroll.
    var end = quiet ? or.bottom + 60 : sr.bottom;
    state.live = end > 0;
    if (!state.live) { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cv.width, cv.height); setNear(null); return; }
    var sheetOpen = $('[data-sheet]').open;
    if (!sheetOpen || quiet) draw(now, dt, quiet, or, sr);
    if (!quiet && !document.hidden) raf = requestAnimationFrame(frame);
    else if (quiet && (nodes.some(function (n) { return n.drag || Math.abs(n.ox) + Math.abs(n.oy) > 0.5; }) || (con && now - con.t < 6000) || now - born < 400)) raf = requestAnimationFrame(frame);
  }

  function draw(now, dt, quiet, or, sr) {
    ctx.setTransform(D, 0, 0, D, 0, 0); ctx.clearRect(0, 0, W, H);
    var dark = isDark(), pal = dark ? SKY : RGB, ink = dark ? [236, 239, 244] : [40, 46, 58];
    var cx = or.left + or.width / 2, cy = or.top + or.height / 2, R = or.width / 2;
    var travel = sr.height - H, p = quiet || travel <= 0 ? 0 : clamp(-sr.top / travel);
    var scatter = quiet ? 0 : smooth(H * 0.95, H * 0.1, sr.top), gather = quiet ? 0 : smooth(0.24, 0.52, p), shape = smooth(0.46, 0.58, p);
    state.scatter = scatter; state.gather = gather;
    state.word += ((wordOn ? 1 : 0) - state.word) * (quiet ? 1 : 1 - Math.exp(-dt * (wordOn ? 1.6 : 5)));
    var word = state.word < 0.002 ? 0 : state.word;
    var intro = quiet ? 1 : clamp((now - born) / 1900); intro = 1 - Math.pow(1 - intro, 3);
    if (!quiet) spin += dt * TAU / 260;
    orbit.style.setProperty('--hush', (1 - word * 0.9).toFixed(3));

    // planets: on their orbit, or on a spring
    if (or.bottom > -100) nodes.forEach(function (n) {
      if (!n.drag) { if (quiet) { n.ox = n.oy = 0; } else { n.vx += (-150 * n.ox - 9 * n.vx) * dt; n.vy += (-150 * n.oy - 9 * n.vy) * dt; n.ox += n.vx * dt; n.oy += n.vy * dt; if (Math.abs(n.ox) + Math.abs(n.oy) + Math.abs(n.vx) + Math.abs(n.vy) < 0.05) n.ox = n.oy = n.vx = n.vy = 0; } }
      var a = n.a + spin, bx = Math.sin(a) * R * 0.75 * intro, by = -Math.cos(a) * R * 0.75 * intro;
      n.x = cx + bx + n.ox; n.y = cy + by + n.oy;
      n.el.style.transform = 'translate3d(' + (bx + n.ox).toFixed(2) + 'px,' + (by + n.oy).toFixed(2) + 'px,0) scale(' + mix(0.3, 1, intro).toFixed(3) + ')';
      // the thread back to the lab, bowed when it is pulled
      var stretch = Math.hypot(n.ox, n.oy), al = (dark ? 0.2 : 0.16) * intro * (1 - scatter) * (1 - word) + Math.min(0.5, stretch / 200);
      if (al > 0.01) {
        ctx.strokeStyle = 'rgba(' + (stretch > 4 ? pal[n.g] : ink) + ',' + al.toFixed(3) + ')'; ctx.lineWidth = Math.max(0.6, 1.3 - stretch / 260);
        ctx.beginPath(); ctx.moveTo(cx, cy); ctx.quadraticCurveTo(cx + bx * 0.6, cy + by * 0.6, n.x, n.y); ctx.stroke();
      }
    });

    // where every light is right now
    var mw = Math.min(W * 0.62, H * 0.40, 340), mk = mw / 48, mx = W / 2 - mw / 2, my = sr.top > 0 ? sr.top + H * 0.17 : Math.min(0, sr.bottom - H) + H * 0.17;
    var ws = Math.min(or.width * 1.04, W - 48) / 24, wx = cx - ws * 12, wy = cy - ws * 5, t = quiet ? 0 : now / 1000;
    lights.forEach(function (l) {
      var a = l.a + spin + (1 - intro) * 1.6, r = l.r * R * intro + Math.sin(t * 0.4 + l.drift) * 2.5;
      var x = cx + Math.sin(a) * r, y = cy - Math.cos(a) * r;
      if (scatter > 0) {
        var fx = W * (0.04 + 0.92 * l.sx) + Math.sin(t * 0.25 + l.drift) * 14, fy = H * (l.sy < 0.8 ? 0.12 + 0.64 * l.sy : 0.84 + 0.55 * (l.sy - 0.8)) + Math.cos(t * 0.21 + l.drift) * 14;
        x = mix(x, fx, scatter); y = mix(y, fy, scatter);
      }
      if (gather > 0) { var g = smooth(0, 1, clamp(gather * 1.5 - l.sx * 0.5)); x = mix(x, mx + l.m[0] * mk, g); y = mix(y, my + l.m[1] * mk, g); l.k = g; } else l.k = 0;
      if (word) { var w = smooth(0, 1, clamp(word * 1.35 - l.sy * 0.35)); x = mix(x, wx + l.w[0] * ws, w); y = mix(y, wy + l.w[1] * ws, w); }
      var gx = 0, gy = 0;
      if (ptr.on && !word && gather < 0.3) { var dx = ptr.x - x, dy = ptr.y - y, d = Math.hypot(dx, dy); if (d < 120 && d > 0.5) { var f = (1 - d / 120) * Math.min(14, d * 0.5); gx = dx / d * f; gy = dy / d * f; } }
      l.lx += (gx - l.lx) * 0.15; l.ly += (gy - l.ly) * 0.15; l.x = x + l.lx; l.y = y + l.ly;
    });

    // constellations take turns while the intro is on screen
    if (!quiet && !focusG && !con && !word && scatter < 0.2 && now > born + 3200 && now > nextCon) startCon(ORDER[oi++ % ORDER.length]);
    var hot = '', heat = 0;
    if (con) {
      var set = sets[con.g], age = now - con.t, dur = 260 * set.length, k = quiet ? set.length : age / 260;
      if (!con.out && (word || scatter > 0.5 || (con.g !== focusG && age > dur + 2200))) con.out = now;
      var fade = con.out ? 1 - (now - con.out) / 700 : 1;
      if (fade <= 0) { con = null; nextCon = now + 1600; }
      else {
        hot = con.g; heat = fade; ctx.lineWidth = 1.4; ctx.lineCap = 'round'; ctx.strokeStyle = 'rgba(' + pal[con.g] + ',' + (0.6 * fade).toFixed(3) + ')'; ctx.beginPath();
        for (var i = 0; i < set.length && i <= k; i++) {
          if (i) { var q = clamp(k - i + 1), A = set[i - 1], B = set[i]; ctx.moveTo(A.x, A.y); ctx.lineTo(mix(A.x, B.x, q), mix(A.y, B.y, q)); }
          if (con.played <= i && k >= i && !con.out) { con.played = i + 1; sound.note(con.g, i % 6, 0.3); }
        }
        ctx.stroke();
      }
    }
    if (word > 0.6) {
      ctx.strokeStyle = 'rgba(' + ink + ',' + ((word - 0.6) * 0.5).toFixed(3) + ')'; ctx.lineWidth = 1.2; ctx.beginPath();
      var first = null, prev = null;
      lights.forEach(function (l) { if (prev && prev.w[2] === l.w[2] && l.w[2] >= 0) { ctx.moveTo(prev.x, prev.y); ctx.lineTo(l.x, l.y); } if (l.w[2] === 5) { if (!first) first = l; } else if (first && prev && prev.w[2] === 5) { ctx.moveTo(prev.x, prev.y); ctx.lineTo(first.x, first.y); } prev = l; });
      ctx.stroke();
    }

    // the logo closes: discs grow out of the lights, the ring stays open
    if (shape > 0) {
      [[14, 14], [34, 14], [14, 34]].forEach(function (c, i) { ctx.globalAlpha = shape; ctx.fillStyle = 'rgb(' + LOGO[i] + ')'; ctx.beginPath(); ctx.arc(mx + c[0] * mk, my + c[1] * mk, 9 * mk * mix(0.55, 1, shape), 0, TAU); ctx.fill(); });
      ctx.globalAlpha = 1;
      var open = smooth(0.62, 0.8, p), br = open * (0.5 + 0.5 * Math.sin(t * 1.6));
      if (open > 0) { var hx = mx + 34 * mk, hy = my + 34 * mk, gr = ctx.createRadialGradient(hx, hy, 0, hx, hy, 15 * mk); gr.addColorStop(0, 'rgba(255,205,130,' + (0.16 + 0.34 * br).toFixed(3) + ')'); gr.addColorStop(1, 'rgba(255,205,130,0)'); ctx.fillStyle = gr; ctx.fillRect(hx - 15 * mk, hy - 15 * mk, 30 * mk, 30 * mk); }
    }

    lights.forEach(function (l) {
      var c = pal[l.c] || ink, k = l.k;
      if (k > 0 && l.disc !== undefined) c = [mix(c[0], LOGO[l.disc][0], k) | 0, mix(c[1], LOGO[l.disc][1], k) | 0, mix(c[2], LOGO[l.disc][2], k) | 0];
      else if (k > 0) { var gcol = dark ? [138, 147, 161] : [154, 163, 178]; c = [mix(c[0], gcol[0], k) | 0, mix(c[1], gcol[1], k) | 0, mix(c[2], gcol[2], k) | 0]; }
      var base = mix(4.2, 2.3, l.age), tw = quiet ? 0.9 : 0.78 + 0.22 * Math.sin(t * 1.3 + l.tw), alpha = mix(mix(1, 0.55, l.age), 1, Math.max(k, word, scatter * 0.5)) * mix(tw, 1, k) * intro;
      if (hot) { if (l.g === hot) { base += 1.4 * heat; alpha = mix(alpha, 1, heat); } else alpha *= 1 - 0.55 * heat; }
      if (word) base = mix(base, 4.2, word);
      if (l === near) { base += 3; alpha = 1; }
      if (k > 0 && l.disc !== undefined) base = mix(base, 2.1 * mk, k);
      if (dark && k < 0.9) { ctx.fillStyle = 'rgba(' + c + ',' + (alpha * 0.13 * (1 - k)).toFixed(3) + ')'; ctx.beginPath(); ctx.arc(l.x, l.y, base * 3.4, 0, TAU); ctx.fill(); }
      ctx.fillStyle = ctx.strokeStyle = 'rgba(' + c + ',' + clamp(alpha).toFixed(3) + ')';
      if (l.ring !== undefined && k > 0.02) { // a dot that stretches into its dash
        var ha = 0.13 * k, aa = (l.ring + 0.5) / 12 * TAU, rr = 8 * mk;
        if (k > 0.985) { ctx.lineWidth = 1.5 * mk; ctx.lineCap = 'butt'; ctx.beginPath(); ctx.arc(mx + 34 * mk, my + 34 * mk, rr, aa - ha, aa + ha); ctx.stroke(); return; }
      }
      ctx.beginPath(); ctx.arc(l.x, l.y, base, 0, TAU); ctx.fill();
    });
    if (near) {
      var tx = Math.max(12, Math.min(W - 12 - tag.offsetWidth, near.x - tag.offsetWidth / 2)), ty = near.y - tag.offsetHeight - 14; if (ty < 76) ty = near.y + 16;
      tag.style.transform = 'translate3d(' + tx.toFixed(1) + 'px,' + ty.toFixed(1) + 'px,0)';
    }
  }

  addEventListener('scroll', function () { if (near && !ptr.on) setNear(null); wake(); }, { passive: true });
  addEventListener('resize', size);
  document.addEventListener('visibilitychange', wake);
  document.addEventListener('kl-theme', wake);
  document.addEventListener('kl-sheet', wake);
  still.addEventListener('change', wake); sysDark.addEventListener('change', wake);
  size();
})();
