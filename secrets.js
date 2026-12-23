// The twelve gaps in the ring. Every small secret on the site closes one dash of the ring in the logo.
// Progress stays in this browser (localStorage 'kl-ring'); nothing is sent anywhere.
// window.KLRing: find(id), has(id), render(), notebook(), pick(colour), reset().
(function () {
  var root = document.documentElement;
  var KEY = 'kl-ring', PICK = 'kl-dot';
  // Order = position in the ring, clockwise. The hint shows until it is found, the note afterwards.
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
  var INK = ['#f08a4b', '#1f9e89', '#3a6fe0'];
  function read() { try { var a = JSON.parse(localStorage.getItem(KEY) || '[]'); return Array.isArray(a) ? a : []; } catch (e) { return []; } }
  function write(a) { try { localStorage.setItem(KEY, JSON.stringify(a)); } catch (e) {} }
  function getPick() { try { var c = localStorage.getItem(PICK); return DOTS.some(function (d) { return d[0] === c; }) ? c : ''; } catch (e) { return ''; } }
  var mem = read(), box = document.querySelector('[data-found]'), hideT;
  var known = function (id) { return LIST.some(function (x) { return x[0] === id; }); };
  mem = mem.filter(known);

  function render() {
    LIST.forEach(function (x, i) {
      if (mem.indexOf(x[0]) > -1) { root.style.setProperty('--d' + (i + 1), INK[Math.floor(i / 4)]); root.style.setProperty('--w' + (i + 1), 3); }
      else { root.style.removeProperty('--d' + (i + 1)); root.style.removeProperty('--w' + (i + 1)); }
    });
    var c = getPick();
    if (c && mem.length === LIST.length) root.style.setProperty('--m4', c); else root.style.removeProperty('--m4');
    var n = document.querySelector('[data-ring-count]');
    if (n) n.textContent = !mem.length ? 'The ring has twelve gaps' : mem.length < LIST.length ? mem.length + ' of 12 gaps closed' : 'The ring is closed';
  }
  function toast(i) {
    if (!box) return;
    var sheet = document.querySelector('[data-sheet]');
    (sheet && sheet.open ? sheet : document.body).appendChild(box);
    box.innerHTML = '<button type="button" data-open="notebook"><svg class="mark" viewBox="0 0 48 48" aria-hidden="true"><use href="#kl-mark"/></svg><span><b></b><i></i></span></button>';
    box.querySelector('b').textContent = LIST[i][1];
    box.querySelector('i').textContent = mem.length === LIST.length ? 'The ring is closed. Come and see.' : 'One gap closed. ' + mem.length + ' of 12';
    try { if (box.showPopover) { if (box.matches(':popover-open')) box.hidePopover(); box.showPopover(); } } catch (e) {}
    box.classList.remove('on'); void box.offsetWidth; box.classList.add('on');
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
      (c ? 'From now on this is how KindLab looks in your browser. Nobody else sees it exactly like this.' : 'I keep that place open for what comes next. You closed the whole ring, so here it belongs to you. Which colour?') + '</p>' +
      '<div class="nb-dots">' + DOTS.map(function (d) { return '<button type="button" data-dot="' + d[0] + '" aria-pressed="' + (d[0] === c) + '" aria-label="' + d[1] + '"><svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="10" fill="' + d[0] + '"/></svg></button>'; }).join('') + '</div>' +
      '<p class="s-actions"><a class="s-primary" href="mailto:hello@kindlab.app?subject=' + encodeURIComponent('I closed the ring') + '">Tell me you closed it</a></p></div>';
    return '<div class="c-kl nb"><p class="meta">' + mem.length + ' of 12</p><h2 id="sheet-title">' + (full ? 'The ring is closed' : 'Twelve gaps in a ring') + '</h2>' +
      '<p class="lead">' + (full ? 'You looked at everything twice. That is most of the job.' : 'The open dot in the logo is drawn with twelve dashes. Each one hides something small on this site.') + '</p>' + end +
      '<ol class="nb-list">' + items + '</ol>' +
      '<p class="nb-foot">Kept only in this browser.' + (mem.length ? ' <button type="button" data-ring-reset>Forget everything</button>' : '') + '</p></div>';
  }
  window.KLRing = {
    find: find, render: render, notebook: notebook, hide: hide,
    has: function (id) { return mem.indexOf(id) > -1; },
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
