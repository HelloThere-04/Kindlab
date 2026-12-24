// KindLab scenes: one small animated picture per project, shown at the top of its detail sheet.
// SVG only (no inline styles, the CSP forbids them). Scroll-linked parts read --s (0 to 1) set by site.js.
(function () {
  // Deterministic "random" so the stars never jump between visits.
  function rng(seed) { return function () { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }; }
  function stars(n, seed, h) {
    var r = rng(seed), out = '';
    for (var i = 0; i < n; i++) out += '<circle class="star t' + (i % 4) + '" cx="' + (r() * 400).toFixed(1) + '" cy="' + (r() * h).toFixed(1) + '" r="' + (0.5 + r() * 1.1).toFixed(2) + '"/>';
    return '<g class="stars">' + out + '</g>';
  }
  var svg = function (cls, inner, label) { return '<div class="scene ' + cls + '" aria-hidden="true"><svg viewBox="0 0 400 220" preserveAspectRatio="xMidY' + (cls === 'sc-rw' || cls === 'sc-night' ? 'Max' : 'Mid') + ' slice">' + inner + '</svg>' + (label || '') + '</div>'; };

  var S = {};
  // RealWake: night sky, then the sun rises over the hills as you scroll (like Happy Sunrise in the app).
  S.realwake = function () {
    return svg('sc-rw',
      '<defs><linearGradient id="rwDawn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2b2350"/><stop offset=".6" stop-color="#b8607a"/><stop offset="1" stop-color="#ffb37a"/></linearGradient>' +
      '<radialGradient id="rwSun" cx="50%" cy="45%"><stop offset="0" stop-color="#fff3d6"/><stop offset=".55" stop-color="#ffc98a"/><stop offset="1" stop-color="#ff9a6b"/></radialGradient>' +
      '<radialGradient id="rwHalo"><stop offset="0" stop-color="#ffc98a" stop-opacity=".55"/><stop offset="1" stop-color="#ffc98a" stop-opacity="0"/></radialGradient></defs>' +
      '<rect width="400" height="220" fill="#070a1c"/><rect class="rw-dawn" width="400" height="220" fill="url(#rwDawn)"/>' + stars(60, 7, 150) +
      '<g class="rw-sun"><circle cx="200" cy="150" r="90" fill="url(#rwHalo)"/>' +
      '<g class="rw-rays" stroke="#ffc98a" stroke-opacity=".45" stroke-width="2.5" stroke-linecap="round"><path d="M200 82v-14M200 218v14M132 150h-14M268 150h14M152 102l-10-10M248 102l10-10M152 198l-10 10M248 198l10 10"/></g>' +
      '<circle cx="200" cy="150" r="44" fill="url(#rwSun)"/><ellipse class="rw-eye" cx="186" cy="144" rx="3.6" ry="5" fill="#5b3418"/><ellipse cx="214" cy="144" rx="3.6" ry="5" fill="#5b3418"/>' +
      '<path d="M186 160q14 11 28 0" fill="none" stroke="#5b3418" stroke-width="3" stroke-linecap="round"/></g>' +
      '<path d="M-10 170C70 140 140 150 200 165S330 140 410 158V230H-10Z" fill="#1b2350"/><path d="M-10 195C90 172 170 205 250 190S360 180 410 192V230H-10Z" fill="#0a0d22"/>',
      '<p class="sc-cap"><span class="cap-a">Rings through Silent mode…</span><span class="cap-b">…and stops once you are really up.</span></p>');
  };
  // SpinePulse: a spine in a C-curve that straightens as you scroll, with the edge glow.
  S.spinepulse = function () {
    var v = '', close = '';
    for (var i = 0; i < 7; i++) { v += '<g class="v v' + i + '"><rect x="186" y="' + (170 - i * 22) + '" width="28" height="17" rx="7"/>'; close += '</g>'; }
    // Colours from the SpinePulse logo (twisted teal ribbons).
    return svg('sc-sp', '<defs><linearGradient id="spRib" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#1993c2"/><stop offset=".55" stop-color="#1fc2c4"/><stop offset="1" stop-color="#3ff0cf"/></linearGradient>' +
      '<radialGradient id="spBg" cx=".5" cy=".38" r=".75"><stop offset="0" stop-color="#123236"/><stop offset=".6" stop-color="#0b1c1f"/><stop offset="1" stop-color="#060e10"/></radialGradient></defs>' +
      '<rect width="400" height="220" fill="url(#spBg)"/><rect class="sp-glow" x="3" y="3" width="394" height="214" rx="14" fill="none" stroke="#1fc2c4" stroke-width="6"/>' + v + close,
      '<p class="sc-cap"><span class="cap-a">Slouch detected.</span><span class="cap-b">Better. Keep going.</span></p>');
  };
  // Heartfelt: a heart beating in slow lava light, slowing down as you scroll.
  S.heartfelt = function () {
    return svg('sc-hf', '<defs><radialGradient id="hfLava"><stop offset="0" stop-color="#f07a9a" stop-opacity=".7"/><stop offset="1" stop-color="#f07a9a" stop-opacity="0"/></radialGradient></defs>' +
      '<rect width="400" height="220" fill="#24101a"/><circle class="lava la" cx="120" cy="90" r="120" fill="url(#hfLava)"/><circle class="lava lb" cx="300" cy="150" r="110" fill="url(#hfLava)"/>' +
      '<g class="hf-rings" fill="none" stroke="#f7b3c4" stroke-width="1.5"><circle class="ring r1" cx="200" cy="112" r="30"/><circle class="ring r2" cx="200" cy="112" r="30"/></g>' +
      '<path class="hf-heart" d="M200 142s-34-20-34-45a17 17 0 0 1 34-6 17 17 0 0 1 34 6c0 25-34 45-34 45Z" fill="#d9466f"/>',
      '<p class="sc-cap"><span class="cap-a">Feel your pulse…</span><span class="cap-b">…then slow it down.</span></p>');
  };
  // PulseLab: a pulse wave running across a measuring grid.
  S.pulselab = function () {
    var grid = '';
    for (var x = 0; x <= 400; x += 20) grid += 'M' + x + ' 0V220';
    for (var y = 0; y <= 220; y += 20) grid += 'M0 ' + y + 'H400';
    var beat = function (o) { return 'M' + o + ' 120h40l10-8 8 8h14l8-58 10 92 8-34h12l10 6h60'; };
    return svg('sc-pl', '<rect width="400" height="220" fill="#0b1630"/><path d="' + grid + '" stroke="#85a6f2" stroke-opacity=".12" stroke-width="1"/>' +
      '<g class="pl-wave"><path d="' + beat(0) + beat(200) + beat(400) + beat(600) + '" fill="none" stroke="#85a6f2" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/></g>' +
      '<rect class="pl-scan" x="0" y="0" width="6" height="220" fill="#85a6f2" opacity=".35"/>',
      '<p class="sc-cap"><span class="cap-a">Tiny colour changes in your skin…</span><span class="cap-b">…become a heartbeat.</span></p>');
  };
  // Family: a bicycle wheel that turns as you scroll, and a running stitch.
  S.family = function () {
    var sp = '';
    for (var i = 0; i < 16; i++) { var a = i * Math.PI / 8; sp += 'M200 110L' + (200 + 62 * Math.cos(a)).toFixed(1) + ' ' + (110 + 62 * Math.sin(a)).toFixed(1); }
    var st = ''; for (var k = -40; k < 840; k += 16) st += 'M' + k + ' 196h9';
    return svg('sc-fam', '<rect width="400" height="220" fill="#1a1230"/>' +
      '<g class="fam-wheel"><g class="fam-spin"><circle cx="200" cy="110" r="70" fill="none" stroke="#b39cf0" stroke-width="7"/><circle cx="200" cy="110" r="62" fill="none" stroke="#b39cf0" stroke-opacity=".4" stroke-width="2"/>' +
      '<path d="' + sp + '" stroke="#e4dbff" stroke-opacity=".7" stroke-width="1.2"/><circle cx="200" cy="110" r="7" fill="#e4dbff"/></g></g>' +
      '<g class="fam-stitch"><path d="' + st + '" stroke="#f0b8d0" stroke-width="2" stroke-linecap="round"/></g>',
      '<p class="sc-cap"><span class="cap-a">A bike workshop in Oberkirch…</span><span class="cap-b">…and a sewing school in Mbandaka.</span></p>');
  };
  // The bench: a blueprint with a flask that bubbles.
  S.bench = function () {
    var grid = ''; for (var x = 0; x <= 400; x += 16) grid += 'M' + x + ' 0V220'; for (var y = 0; y <= 220; y += 16) grid += 'M0 ' + y + 'H400';
    return svg('sc-bn', '<rect width="400" height="220" fill="#1f1808"/><path d="' + grid + '" stroke="#e3b25f" stroke-opacity=".1"/>' +
      '<path d="M186 40h28M190 40v42l-30 70a10 10 0 0 0 9 14h62a10 10 0 0 0 9-14l-30-70V40" fill="none" stroke="#e3b25f" stroke-width="3" stroke-linejoin="round"/>' +
      '<path d="M172 132h56l11 24a8 8 0 0 1-7 10h-64a8 8 0 0 1-7-10Z" fill="#e3b25f" fill-opacity=".35"/>' +
      '<g class="bubbles" fill="#f6d79a"><circle class="b b0" cx="192" cy="150" r="3"/><circle class="b b1" cx="205" cy="154" r="2.2"/><circle class="b b2" cx="214" cy="148" r="2.6"/><circle class="b b3" cx="199" cy="156" r="1.8"/></g>',
      '<p class="sc-cap"><span class="cap-a">Some experiments sleep…</span><span class="cap-b">…none are thrown away.</span></p>');
  };
  // KindLab: the mark, its open slot turning slowly, among faint stars.
  S.kindlab = function (ring) {
    return svg('sc-kl', '<rect width="400" height="220" fill="#0d1015"/>' + stars(40, 3, 220) +
      '<g transform="translate(152 62) scale(2)"><circle cx="14" cy="14" r="9" fill="#f08a4b"/><circle cx="34" cy="14" r="9" fill="#1f9e89"/><circle cx="14" cy="34" r="9" fill="#3a6fe0"/>' +
      '<g class="kl-ring"><path d="' + ring + '" fill="none" stroke="#8a93a1" stroke-width="1.5"/></g></g>',
      '<p class="sc-cap"><span class="cap-a">Three dots for what exists…</span><span class="cap-b">…and one for what comes next.</span></p>');
  };
  // The notebook: the same sky, with the ring as far as this visitor has closed it (colours come from secrets.js).
  S.ring = function () {
    return svg('sc-ring', '<rect width="400" height="220" fill="#0d1015"/>' + stars(40, 5, 220) + '<use href="#kl-mark" x="146" y="42" width="108" height="108"/>');
  };
  // A stalling chapter: night, a slow moon, and the questions come back.
  S.night = function () {
    return svg('sc-night', '<rect width="400" height="220" fill="#05070f"/>' + stars(70, 11, 220) +
      '<g class="nt-moon"><circle cx="300" cy="62" r="24" fill="#e9e4d4"/><circle cx="311" cy="55" r="22" fill="#05070f"/></g>' +
      '<g class="nt-q" fill="#8a93a1"><text x="70" y="150" font-size="44" font-family="Space Grotesk, sans-serif">?</text><text class="q2" x="140" y="96" font-size="22" font-family="Space Grotesk, sans-serif">?</text><text class="q3" x="215" y="176" font-size="30" font-family="Space Grotesk, sans-serif">?</text></g>' +
      '<path d="M-10 196C80 186 160 200 240 192S350 186 410 194V230H-10Z" fill="#0b0f1c"/>',
      '<p class="sc-cap"><span class="cap-a">Not every week moves forward…</span><span class="cap-b">…some just ask better questions.</span></p>');
  };
  // Behind the prompts: the door from its public page. Behind it, one colour for each of the course's seven parts.
  S.prompts = function (ring) {
    var parts = ['#f08a4b', '#e8ab3f', '#137060', '#2453c4', '#5d3fae', '#8f2447', '#2a303b'].map(function (c, i) { return '<rect x="152" y="' + (40 + i * 26) + '" width="96" height="27" fill="' + c + '"/>'; }).join('');
    return svg('sc-pr', '<defs><clipPath id="prHole"><path d="M152 220V58a18 18 0 0 1 18-18h60a18 18 0 0 1 18 18v162Z"/></clipPath></defs><rect width="400" height="220" fill="#161b0c"/>' +
      '<path d="M142 220V54a24 24 0 0 1 24-24h68a24 24 0 0 1 24 24v166Z" fill="#39431f"/><g clip-path="url(#prHole)">' + parts +
      '<g class="pr-leaf"><rect x="152" y="40" width="96" height="180" fill="#0e1116"/><g transform="translate(170 58) scale(1.25)"><circle cx="14" cy="14" r="9" fill="#f08a4b"/><circle cx="34" cy="14" r="9" fill="#1f9e89"/><circle cx="14" cy="34" r="9" fill="#3a6fe0"/><path d="' + ring + '" fill="none" stroke="#8a93a1" stroke-width="1.6"/></g><circle cx="236" cy="146" r="5" fill="#e8ab3f"/></g></g>',
      '<p class="sc-cap"><span class="cap-a">One student…</span><span class="cap-b">…seven parts.</span></p>');
  };
  // Fudge Labs: a slab on parchment that gets sliced as you scroll.
  S.fudge = function () {
    var slab = function (x, cls) { return '<g class="' + cls + '"><rect x="' + x + '" y="112" width="70" height="46" rx="6" fill="#3a2216"/><rect x="' + x + '" y="112" width="70" height="10" rx="5" fill="#4d2e1e"/>' +
      '<path d="M' + (x + 10) + ' 118q10-5 20 0t20 0" stroke="#6b4430" stroke-width="2" fill="none" opacity=".6"/></g>'; };
    return svg('sc-fl', '<rect width="400" height="220" fill="#1d130e"/><path d="M60 150h280l-14 30H74Z" fill="#e8dcc6" opacity=".9"/>' +
      slab(95, 'fl-s1') + slab(165, 'fl-s2') + slab(235, 'fl-s3') +
      '<g class="steam" fill="none" stroke="#e8dcc6" stroke-width="2" stroke-linecap="round"><path class="w1" d="M150 100q-6-10 0-20t0-20"/><path class="w2" d="M200 98q-6-10 0-20t0-20"/><path class="w3" d="M250 100q-6-10 0-20t0-20"/></g>' +
      '<g fill="#2a170e"><rect class="chunk" x="72" y="62" width="14" height="10" rx="2"/><rect class="chunk" x="318" y="48" width="12" height="9" rx="2"/></g>',
      '<p class="sc-cap"><span class="cap-a">One recipe at a time…</span><span class="cap-b">…then ask who wants a bite.</span></p>');
  };
  S.pulse = S.pulselab;
  window.KLScenes = S;
})();
