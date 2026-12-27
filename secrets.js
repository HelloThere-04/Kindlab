// The twelve secrets. A small moon (footer, notice, notebook) fills up with every one that is found; the logo itself never changes before the end.
// Progress stays in this browser (localStorage 'kl-ring'); nothing is sent anywhere.
// window.KLRing: find(id), has(id), render(), notebook(), pick(colour), picked(), full(), dots, reset().
// The last secret sends 'kl-full', which starts the celebration (finale.js).
(function () {
  var root = document.documentElement;
  var KEY = 'kl-ring', PICK = 'kl-dot';
  // The hint shows until it is found, the note afterwards.
  var LIST = [
    ['hub', 'The middle', 'Everything circles something.', 'You touched the centre and the colours changed places.'],
    ['pull', 'Gravity', 'Planets hold on to their orbit. How tightly?', 'You pulled a planet out of its orbit. It came back. They do.'],
    ['question', 'The eighth question', 'Seven questions take turns. Keep asking.', 'What would you build if nobody was watching?'],
    ['still', 'Stillness', 'Stay at the top and do nothing. Really nothing.', 'You did nothing for a while, and the lights had something to say.'],
    ['queue', 'The honest queue', 'Something is next. It takes a few tries to get the truth.', 'You asked until the joke ran out.'],
    ['knock', 'Good manners', 'One door on this page is not a metaphor.', 'You knocked, although it said the course is not for you.'],
    ['rule', 'The fourth rule', 'Three rules are on the door.', 'Rest is part of the build.'],
    ['night', 'Night shift', 'Some entries carry a moon. Stay with one.', 'You stayed with a chapter where nothing moved forward.'],
    ['oldest', 'First light', 'The oldest light is the furthest one out.', 'You went back to where the log begins.'],
    ['heart', 'Borrowed rhythm', 'One of the projects has a heart. Tap along with it.', 'For a moment the heart followed you.'],
    ['eclipse', 'Eclipse', 'Day, night, day, night. Quickly.', 'You made the sun and the moon meet.'],
    ['door', 'The back door', 'The last full stop on the page is not a full stop.', 'You found the questions I have not answered.'],
  ];
  var DOTS = [['#7a5ac8', 'Violet'], ['#e8b13a', 'Gold'], ['#5fa84f', 'Moss'], ['#35a7d4', 'Sky'], ['#8b5a3c', 'Fudge'], ['#8a93a1', 'Moon']];
  function read() { try { var a = JSON.parse(localStorage.getItem(KEY) || '[]'); return Array.isArray(a) ? a : []; } catch (e) { return []; } }
  function write(a) { try { localStorage.setItem(KEY, JSON.stringify(a)); } catch (e) {} }
  function getPick() { try { var c = localStorage.getItem(PICK); return DOTS.some(function (d) { return d[0] === c; }) ? c : ''; } catch (e) { return ''; } }
  var mem = read(), box = document.querySelector('[data-found]'), hideT;
  var known = function (id) { return LIST.some(function (x) { return x[0] === id; }); };
  mem = mem.filter(known);

  // The lit part of a moon, k from 0 (new) to 1 (full): the right edge, then back along the line between day and night.
  function phase(k) {
    if (!k) return '';
    return 'M24 5A19 19 0 0 1 24 43A' + (Math.abs(1 - 2 * k) * 19).toFixed(2) + ' 19 0 0 ' + (k < 0.5 ? 0 : 1) + ' 24 5Z';
  }

  function render() {
    var lit = document.querySelector('#kl-moon .mo-lit');
    if (lit) lit.setAttribute('d', phase(mem.length / LIST.length));
    var c = getPick();
    if (c && mem.length === LIST.length) root.style.setProperty('--m4', c); else root.style.removeProperty('--m4');
    var n = document.querySelector('[data-ring-count]');
    if (n) n.textContent = !mem.length ? 'Twelve small secrets' : mem.length < LIST.length ? mem.length + ' of 12 secrets found' : 'The moon is full';
  }
  function toast(i) {
    if (!box) return;
    var sheet = document.querySelector('[data-sheet]');
    (sheet && sheet.open ? sheet : document.body).appendChild(box);
    box.innerHTML = '<button type="button" data-open="notebook"><svg class="mark" viewBox="0 0 48 48" aria-hidden="true"><use href="#kl-moon"/></svg><span><b></b><i></i></span></button>';
    box.querySelector('b').textContent = LIST[i][1];
    box.querySelector('i').textContent = mem.length === LIST.length ? 'The moon is full.' : 'Secret found. ' + mem.length + ' of 12';
    try { if (box.showPopover) { if (box.matches(':popover-open')) box.hidePopover(); box.showPopover(); } } catch (e) {}
    box.classList.remove('on'); void box.offsetWidth; box.classList.add('on');
    if (mem.length === LIST.length) document.dispatchEvent(new Event('kl-full'));
    clearTimeout(hideT);
    hideT = setTimeout(hide, mem.length === LIST.length ? 9000 : 5200);
  }
  function hide() { if (!box) return; box.classList.remove('on'); setTimeout(function () { try { if (!box.classList.contains('on') && box.hidePopover) box.hidePopover(); } catch (e) {} }, 400); }

  function find(id) {
    if (!known(id) || mem.indexOf(id) > -1) return false;
    mem = read().filter(known); if (mem.indexOf(id) < 0) mem.push(id);
    write(mem); render();
    LIST.forEach(function (x, i) { if (x[0] === id) toast(i); });
    document.dispatchEvent(new CustomEvent('kl-found', { detail: { id: id, n: mem.length } }));
    return true;
  }
  function notebook() {
    var full = mem.length === LIST.length, c = getPick();
    var items = LIST.map(function (x, i) {
      var ok = mem.indexOf(x[0]) > -1;
      return '<li class="' + (ok ? 'ok' : '') + '"><span class="nb-n">' + (i + 1) + '</span><span><b>' + (ok ? x[1] : 'Not found yet') + '</b><span>' + (ok ? x[3] : x[2]) + '</span></span></li>';
    }).join('');
    var end = !full ? '' : '<div class="nb-end"><h3>' + (c ? 'Your fourth dot' : 'The fourth dot is yours') + '</h3><p>' +
      (c ? 'From now on this is how KindLab looks in your browser. Nobody else sees it exactly like this.' : 'I keep that place open for what comes next. You found everything, so here it belongs to you. Which colour?') + '</p>' +
      '<div class="nb-dots">' + DOTS.map(function (d) { return '<button type="button" data-dot="' + d[0] + '" aria-pressed="' + (d[0] === c) + '" aria-label="' + d[1] + '"><svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="10" fill="' + d[0] + '"/></svg></button>'; }).join('') + '</div>' +
      '<p class="s-actions"><button type="button" class="s-primary" data-finale>See the full moon again</button></p></div>';
    return '<div class="c-kl nb"><p class="meta">' + mem.length + ' of 12</p><h2 id="sheet-title">' + (full ? 'The moon is full' : 'Twelve small secrets') + '</h2>' +
      '<p class="lead">' + (full ? 'You looked at everything twice. That is most of the job.' : 'Twelve small things are hidden on this site. With each one you find, the moon fills up a little.') + '</p>' + end +
      '<ol class="nb-list">' + items + '</ol>' +
      '<p class="nb-foot">Kept only in this browser.' + (mem.length ? ' <button type="button" data-ring-reset>Forget everything</button>' : '') + '</p></div>';
  }
  window.KLRing = {
    find: find, render: render, notebook: notebook, hide: hide,
    has: function (id) { return mem.indexOf(id) > -1; },
    full: function () { return mem.length === LIST.length; }, picked: getPick, dots: DOTS,
    pick: function (c) { try { localStorage.setItem(PICK, c); } catch (e) {} render(); },
    reset: function () { mem = []; write(mem); try { localStorage.removeItem(PICK); } catch (e) {} render(); },
  };
  render();
  // The door lives on its own page: a knock there is announced once you are back here.
  addEventListener('pageshow', function () {
    var before = mem.length; mem = read().filter(known); render();
    try { if (sessionStorage.getItem('kl-knocked')) { sessionStorage.removeItem('kl-knocked'); LIST.forEach(function (x, i) { if (x[0] === 'knock') setTimeout(toast, 700, i); }); } } catch (e) {}
    if (before !== mem.length) document.dispatchEvent(new CustomEvent('kl-found', { detail: { id: '', n: mem.length } }));
  });
})();
