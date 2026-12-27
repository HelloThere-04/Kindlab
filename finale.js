// The full moon: what happens when somebody has found all twelve secrets.
// Twelve lights fly in and fill the moon, it bursts, settles into the logo as the fourth dot, and the visitor can write to Jonas.
// Starts by itself after the last secret (event 'kl-full' from secrets.js), again from the notebook, or as a preview at #/full-moon.
// Everything moves on one canvas in its own dialog, so it also works on top of an open detail page.
(function () {
  var root = document.documentElement, still = matchMedia('(prefers-reduced-motion: reduce)'), TAU = Math.PI * 2;
  var COL = ['#f08a4b', '#4cc7b0', '#6d97ff', '#f07a9a', '#b39cf0', '#e8b13a'], CREAM = '#f3dfae', LOGO = ['#f08a4b', '#1f9e89', '#3a6fe0'];
  // One light per secret. They come in faster and faster.
  var LAND = [], FLIGHT = 1.15, t0 = 1.7;
  for (var i = 0; i < 12; i++) { LAND.push(t0); t0 += 0.5 - i * 0.028; }
  var FULL = LAND[11] + 0.75, DOCK = FULL + 3.1, SET = DOCK + 1.5, END = SET + 0.5;

  var dlg, cv, ctx, W, H, D, t = 0, last = 0, raf = 0, landed = 0, stage = 0, sparks = [], rings = [], stars = [], bump = 0, flash = 0, next = 0, colour = CREAM, preview = false;
  var clamp = function (x) { return x < 0 ? 0 : x > 1 ? 1 : x; }, mix = function (a, b, k) { return a + (b - a) * k; };
  var soft = function (x) { x = clamp(x); return x * x * (3 - 2 * x); }, out = function (x) { return 1 - Math.pow(1 - clamp(x), 3); };
  var rgba = function (hex, a) { var n = parseInt(hex.slice(1), 16); return 'rgba(' + (n >> 16) + ',' + (n >> 8 & 255) + ',' + (n & 255) + ',' + a.toFixed(3) + ')'; };
  var note = function (step, vol, g) { if (window.KLSound) KLSound.note(g || 'rw', step, vol); };
  var $ = function (s) { return dlg.querySelector(s); };

  var TOPICS = [
    ['An idea', 'I have an idea', 'What if…'],
    ['Partner up', 'Let\'s build something together', 'I do… and I think together we could…'],
    ['Just hello', 'Hello, I found all twelve', 'Hi! The hardest one was…'],
  ];
  function build() {
    dlg = document.createElement('dialog'); dlg.className = 'finale'; dlg.setAttribute('aria-labelledby', 'fi-title'); dlg.tabIndex = -1;
    dlg.innerHTML = '<canvas aria-hidden="true"></canvas>' +
      '<div class="fi-scroll"><div class="fi-card">' +
        '<h2 id="fi-title">You found all&nbsp;twelve.</h2>' +
        '<p class="fi-lead">I keep the fourth dot open for what comes next. In your browser it belongs to you now. Which&nbsp;colour?</p>' +
        '<div class="nb-dots fi-dots">' + KLRing.dots.map(function (d) { return '<button type="button" data-fi-dot="' + d[0] + '" aria-pressed="false" aria-label="' + d[1] + '"><svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="10" fill="' + d[0] + '"/></svg></button>'; }).join('') + '</div>' +
        '<form class="form fi-form"><h3>And what comes next for&nbsp;you?</h3>' +
          '<p>You look closely. If you have an idea, or something we could build together, tell me.</p>' +
          '<fieldset><legend class="line-say">What is it about?</legend>' + TOPICS.map(function (x, i) { return '<label class="fi-topic"><input type="radio" name="topic" value="' + i + '"' + (i ? '' : ' checked') + '><span>' + x[0] + '</span></label>'; }).join('') + '</fieldset>' +
          '<label class="line-say" for="fi-msg">Message</label><textarea id="fi-msg" name="message" rows="4" required></textarea>' +
          '<div class="fi-send"><button type="submit">Write to me</button><button type="button" data-fi-copy>Copy instead</button></div>' +
          '<p class="hint" data-fi-hint role="status"></p></form>' +
        '<p class="fi-more"><button type="button" data-fi-again>Once more</button></p>' +
      '</div></div>' +
      '<p class="fi-line" aria-hidden="true"></p>' +
      '<div class="fi-top"><button type="button" data-fi-sound aria-pressed="false"></button><button type="button" data-fi-skip>Skip</button><button type="button" class="fi-x" data-fi-close aria-label="Close"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>';
    document.body.appendChild(dlg);
    cv = $('canvas'); ctx = cv.getContext('2d');
    dlg.addEventListener('cancel', function (ev) { ev.preventDefault(); close(); });
    dlg.addEventListener('click', click);
    $('form').addEventListener('change', topic);
    $('form').addEventListener('submit', function (ev) {
      ev.preventDefault();
      location.href = 'mailto:hello@kindlab.app?subject=' + encodeURIComponent('All twelve secrets: ' + TOPICS[which()][1]) + '&body=' + encodeURIComponent($('textarea').value.trim());
      hint('Your email app should open now. Nothing happened? Use “Copy instead”.');
    });
    addEventListener('resize', function () { if (dlg.open) { size(); if (still.matches) draw(0); } });
  }
  function which() { return +$('[name="topic"]:checked').value; }
  function topic() { $('textarea').placeholder = TOPICS[which()][2]; }
  function hint(s) { $('[data-fi-hint]').textContent = s || 'Opens your email app with the message filled in. Nothing is stored on this site.'; }
  function soundLabel() { var on = !!(window.KLSound && KLSound.on()), b = $('[data-fi-sound]'); b.textContent = on ? 'Sound on' : 'Turn sound on'; b.setAttribute('aria-pressed', String(on)); }

  function click(ev) {
    var b = ev.target.closest('button');
    if (b && b.matches('[data-fi-close]')) close();
    else if (b && b.matches('[data-fi-skip]')) { sparks = []; rings = []; landed = 12; stage = 3; t = END; line(''); settle(); }
    else if (b && b.matches('[data-fi-again]')) start();
    else if (b && b.matches('[data-fi-sound]')) { if (window.KLSound) KLSound.turn(!KLSound.on()); soundLabel(); note(3, 0.4); }
    else if (b && b.dataset.fiDot) {
      colour = b.dataset.fiDot; if (!preview) KLRing.pick(colour); press();
      var m = logo(); burst(m.x, m.y, 46, [colour, '#ffffff'], 230); ring(m.x, m.y, m.s * 1.5, colour); bump = 1; note(7, 0.45); if (still.matches) draw(0);
    } else if (b && b.matches('[data-fi-copy]')) copy();
    else if (!ev.target.closest('.fi-card') && t > 0.8 && !still.matches && ev.clientX) { // the sky answers wherever it is touched
      var c = COL[next++ % COL.length]; burst(ev.clientX, ev.clientY, 52, [c, c, CREAM], 340, 1.2); ring(ev.clientX, ev.clientY, 70, c); note(next % 9, 0.35);
    }
  }
  function copy() {
    var text = 'To: hello@kindlab.app\nSubject: All twelve secrets: ' + TOPICS[which()][1] + '\n\n' + $('textarea').value.trim();
    var bad = function () { hint('Copying did not work here. The address is hello@kindlab.app.'); };
    if (!navigator.clipboard) return bad();
    navigator.clipboard.writeText(text).then(function () { hint('Copied, with the address. Paste it into any mail app.'); }, bad);
  }
  function press() { dlg.querySelectorAll('[data-fi-dot]').forEach(function (d) { d.setAttribute('aria-pressed', String(d.dataset.fiDot === colour)); }); }

  function play(isPreview) {
    if (!dlg) build();
    if (dlg.open) return;
    preview = !!isPreview && !KLRing.full();
    KLRing.hide(); colour = (!preview && KLRing.picked()) || CREAM;
    dlg.classList.remove('leaving'); dlg.showModal(); root.classList.add('locked', 'in-finale');
    dlg.focus({ preventScroll: true });
    topic(); hint(); start();
  }
  function start() {
    size(); press(); soundLabel(); line('');
    sparks = []; rings = []; landed = 0; stage = 0; bump = flash = 0; t = 0; last = 0;
    dlg.classList.remove('settled'); $('.fi-scroll').scrollTop = 0; $('.fi-card').inert = true;
    if (raf) cancelAnimationFrame(raf); raf = 0;
    if (still.matches) { t = END; landed = 12; stage = 3; settle(); draw(0); return; }
    raf = requestAnimationFrame(frame);
  }
  function settle() { dlg.classList.add('settled'); $('.fi-card').inert = false; }
  function close() {
    if (!dlg.open || dlg.classList.contains('leaving')) return;
    dlg.classList.add('leaving');
    setTimeout(function () {
      if (raf) cancelAnimationFrame(raf); raf = 0; dlg.close(); root.classList.remove('in-finale');
      var sheet = document.querySelector('[data-sheet]'); if (!sheet || !sheet.open) root.classList.remove('locked');
      document.dispatchEvent(new Event('kl-sheet'));
    }, still.matches ? 0 : 380);
  }
  // One big line under the moon, written letter by letter like the scroll chapter.
  function line(s) {
    var p = $('.fi-line'); p.classList.remove('on');
    if (!s) return;
    var ink = document.createElement('span'); ink.className = 'line-ink'; p.style.setProperty('--n', s.length);
    Array.from(s).forEach(function (ch, i) { var c = document.createElement('span'); c.textContent = ch; c.style.setProperty('--i', i); ink.appendChild(c); });
    p.replaceChildren(ink); void p.offsetWidth; p.classList.add('on');
  }

  // ---------- drawing ----------
  function size() {
    W = dlg.clientWidth; H = dlg.clientHeight; D = Math.min(2, devicePixelRatio || 1);
    cv.width = Math.round(W * D); cv.height = Math.round(H * D);
    stars = []; for (var i = 0; i < 110; i++) stars.push([Math.random() * W, Math.random() * H, 0.4 + Math.random() * 1.1, Math.random() * TAU]);
    var L = side(); dlg.style.setProperty('--fi-top', Math.round(mid() + L / 2 + 26) + 'px');
  }
  function side() { return Math.min(170, W * 0.36, H * 0.22); }
  function mid() { return Math.max(64 + side() / 2, H * 0.19); }
  function logo() { var L = side(), k = L / 48; return { L: L, k: k, cx: W / 2, cy: mid() - $('.fi-scroll').scrollTop, x: W / 2 + 10 * k, y: mid() - $('.fi-scroll').scrollTop + 10 * k, s: 9 * k }; }
  function burst(x, y, n, cols, v, long) {
    for (var i = 0; i < n && sparks.length < 620; i++) {
      var a = Math.random() * TAU, s = v * (0.25 + 0.75 * Math.sqrt(Math.random()));
      sparks.push({ x: x, y: y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, a: 0, life: (0.9 + Math.random() * 1.3) * (long || 1), c: cols[i % cols.length], s: (1.2 + Math.random() * 1.7) * (long ? 1.35 : 1), tw: Math.random() * TAU });
    }
  }
  function ring(x, y, r, c, from) { rings.push({ x: x, y: y, r: r, c: c, a: 0, r0: from || 0 }); }

  function frame(now) {
    raf = 0; if (!dlg.open) return;
    var dt = last ? Math.min(0.05, (now - last) / 1000) : 0.016; last = now;
    t += dt; draw(dt);
    if (!document.hidden) raf = requestAnimationFrame(frame);
  }
  document.addEventListener('visibilitychange', function () { if (dlg && dlg.open && !document.hidden && !raf && !still.matches) { last = 0; raf = requestAnimationFrame(frame); } });

  function draw(dt) {
    var R = Math.min(W * 0.24, H * 0.17, 140), cx = W / 2, cy = H * 0.4, big = Math.hypot(W, H);
    ctx.setTransform(D, 0, 0, D, 0, 0); ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = '#fff';
    stars.forEach(function (s) { ctx.globalAlpha = 0.18 + 0.3 * (0.5 + 0.5 * Math.sin(t * 1.4 + s[3])); ctx.beginPath(); ctx.arc(s[0], s[1], s[2], 0, TAU); ctx.fill(); });
    ctx.globalAlpha = 1;

    // what has happened by now
    while (landed < 12 && t >= LAND[landed]) {
      var la = landed / 12 * TAU - Math.PI / 2 + 2.6, lx = cx + Math.cos(la) * R, ly = cy + Math.sin(la) * R, lc = COL[landed % 6];
      burst(lx, ly, 13, [lc, CREAM], 130); ring(cx, cy, R * 1.45, lc, R); bump = 1; note(landed % 10, 0.34); landed++;
    }
    if (stage === 0 && t >= FULL) {
      stage = 1; flash = 1; bump = 1.6; burst(cx, cy, 260, COL.concat('#ffffff'), Math.min(1500, big * 1.15), 1.6); burst(cx, cy, 110, [CREAM], Math.min(700, big * 0.5), 1.3);
      ring(cx, cy, big * 0.62, CREAM, R); ring(cx, cy, big * 0.4, COL[0], R); ring(cx, cy, big * 0.28, COL[1], R);
      [0, 2, 4, 7].forEach(function (n) { note(n, 0.4); }); line('All twelve.');
    }
    if (stage === 1) { [0.55, 0.95, 1.4].forEach(function (d, i) { if (t - dt < FULL + d && t >= FULL + d) { var c = COL[(i * 2 + 1) % 6], fx = W * [0.2, 0.82, 0.5][i], fy = H * [0.24, 0.3, 0.13][i]; burst(fx, fy, 64, [c, c, CREAM], 380, 1.3); ring(fx, fy, 90, c); note(5 + i * 2, 0.3); } }); }
    if (stage === 1 && t >= DOCK) { stage = 2; line(''); }
    if (stage === 2 && t >= SET) { var q = logo(); stage = 3; bump = 1; burst(q.x, q.y, 60, [colour, CREAM, '#ffffff'], 260); ring(q.cx, q.cy, q.L * 1.1, colour); note(4, 0.4); note(9, 0.35); }
    if (stage === 3 && t >= END && !dlg.classList.contains('settled')) settle();
    bump *= Math.exp(-dt * 5); flash *= Math.exp(-dt * 2.6);

    // the moon, first as itself, then as the fourth dot
    var lit = 0; for (var i = 0; i < 12; i++) lit += soft((t - LAND[i]) / 0.35) / 12;
    var m = logo(), go = soft((t - DOCK) / (SET - DOCK)), hold = t > LAND[11] && t < FULL ? soft((t - LAND[11] - 0.1) / 0.6) : 0;
    var breathe = still.matches ? 0 : Math.sin(t * 1.6) * 0.012;
    var x = mix(cx, m.x, go), y = mix(cy, m.y, go) - Math.sin(go * Math.PI) * H * 0.05, r = mix(R * out(t / 1.1), m.s * 0.97, go) * (1 + bump * 0.09 - hold * 0.1 + breathe);
    var tint = go * go, face = tint > 0.98 ? colour : CREAM;
    if (go > 0) LOGO.forEach(function (c, i) {
      var e = out((t - DOCK - 0.1 - i * 0.12) / 1.15); if (!e) return;
      var a = [-0.75, -0.25, 0.75][i] * Math.PI + (1 - e) * 2.6, d = 10 * Math.SQRT2 * m.k * (1 + (1 - e) * 6);
      ctx.fillStyle = rgba(c, clamp(e * 1.6)); ctx.beginPath(); ctx.arc(m.cx + Math.cos(a) * d, m.cy + Math.sin(a) * d, m.s * (1 + bump * 0.05), 0, TAU); ctx.fill();
    });
    var glow = lit * (0.34 + flash * 0.6), gr = r * mix(3.2, 2.4, go);
    if (glow > 0.01) { var g = ctx.createRadialGradient(x, y, r * 0.8, x, y, gr); g.addColorStop(0, rgba(face, glow)); g.addColorStop(1, rgba(face, 0)); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, gr, 0, TAU); ctx.fill(); }
    ctx.fillStyle = '#1b2029'; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(138,147,161,' + (0.45 * (1 - lit)).toFixed(3) + ')'; ctx.lineWidth = 1.2; ctx.stroke();
    if (lit > 0.004) {
      ctx.save(); ctx.beginPath(); ctx.arc(x, y, r, -Math.PI / 2, Math.PI / 2);
      if (lit > 0.996) ctx.arc(x, y, r, Math.PI / 2, Math.PI * 1.5); else ctx.ellipse(x, y, Math.abs(1 - 2 * lit) * r, r, 0, Math.PI / 2, -Math.PI / 2, lit < 0.5);
      ctx.fillStyle = CREAM; ctx.fill();
      if (tint > 0) { ctx.fillStyle = rgba(colour, tint); ctx.fill(); }
      if (tint < 1) { // quiet craters, gone once it is a dot
        ctx.clip(); ctx.fillStyle = 'rgba(176,146,88,' + (0.2 * (1 - tint)).toFixed(3) + ')';
        [[-0.32, -0.28, 0.24], [0.3, 0.12, 0.17], [-0.1, 0.42, 0.2], [0.42, -0.42, 0.11], [-0.58, 0.2, 0.1], [0.08, -0.62, 0.08]].forEach(function (c) { ctx.beginPath(); ctx.arc(x + c[0] * r, y + c[1] * r, c[2] * r, 0, TAU); ctx.fill(); });
      }
      ctx.restore();
    }

    ctx.globalCompositeOperation = 'lighter';
    // lights on their way in, each with a tail
    if (landed < 12) for (i = landed; i < 12; i++) {
      var u = (t - LAND[i]) / FLIGHT + 1; if (u <= 0) continue;
      var a0 = i / 12 * TAU - Math.PI / 2, far = Math.max(W, H) * 0.62;
      var fat = 1 + clamp((W - 500) / 900) * 0.5;
      for (var j = 30; j >= 0; j--) {
        var v = u - j * 0.0085; if (v < 0) continue;
        var e = v * v * (1.6 - 0.6 * v), rr = mix(far, R, e), aa = a0 + 2.6 * e, k = 1 - j / 31;
        ctx.fillStyle = rgba(COL[i % 6], (j ? k * k * 0.5 : 1) * clamp(u * 4)); ctx.beginPath(); ctx.arc(cx + Math.cos(aa) * rr, cy + Math.sin(aa) * rr, (j ? 3.6 : 5) * fat * (0.25 + 0.75 * k), 0, TAU); ctx.fill();
      }
    }
    rings = rings.filter(function (q) {
      q.a += dt / 1.15; if (q.a >= 1) return false;
      ctx.strokeStyle = rgba(q.c, 0.55 * Math.pow(1 - q.a, 2)); ctx.lineWidth = 1 + 5 * (1 - q.a); ctx.beginPath(); ctx.arc(q.x, q.y, mix(q.r0, q.r, out(q.a)), 0, TAU); ctx.stroke(); return true;
    });
    ctx.lineCap = 'round';
    sparks = sparks.filter(function (p) {
      p.a += dt; if (p.a >= p.life) return false;
      var f = Math.exp(-dt * 1.9); p.vx *= f; p.vy = p.vy * f + 62 * dt; p.x += p.vx * dt; p.y += p.vy * dt;
      var k = 1 - p.a / p.life, al = k * (p.a > p.life * 0.5 ? 0.55 + 0.45 * Math.sin(t * 22 + p.tw) : 1);
      ctx.strokeStyle = rgba(p.c, clamp(al)); ctx.lineWidth = p.s * (0.6 + k); ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - p.vx * 0.035, p.y - p.vy * 0.035 - 0.01); ctx.stroke(); return true;
    });
    ctx.globalCompositeOperation = 'source-over';
    if (flash > 0.02) { var fl = ctx.createRadialGradient(cx, cy, 0, cx, cy, big * 0.7); fl.addColorStop(0, rgba('#fff6df', flash * 0.9)); fl.addColorStop(0.35, rgba('#f3dfae', flash * 0.4)); fl.addColorStop(1, rgba('#7a5ac8', 0)); ctx.fillStyle = fl; ctx.fillRect(0, 0, W, H); }
  }

  // Let the last secret finish first (the eclipse runs for a few seconds), then begin.
  document.addEventListener('kl-full', function () {
    (function wait(n) { setTimeout(function () { if (document.querySelector('.eclipse') && n < 12) wait(n + 1); else if (KLRing.full()) play(); }, n ? 500 : 1900); })(0);
  });
  document.addEventListener('click', function (ev) { if (ev.target.closest('[data-finale]')) play(); });
  function fromHash() { if (location.hash === '#/full-moon') { history.replaceState({}, '', location.pathname + location.search); play(true); } }
  addEventListener('hashchange', fromHash); fromHash();
})();
