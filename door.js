// The door on behind-the-prompts/: it answers when you knock, somebody smiles through the peephole, and it opens for Jonas.
(function () {
  var $ = function (s) { return document.querySelector(s); };
  var frame = $('[data-frame]'), says = $('[data-says]'), knocks = 0, sleep;
  var calm = matchMedia('(prefers-reduced-motion: reduce)');
  var lines = [
    "Who's there?",
    "You don't knock like Jonas.",
    'Lovely rhythm, though.',
    'Still only for Jonas. Nothing has changed since your last knock.',
    'All right, one secret: it goes seven layers down.',
    "I'm a door. I have all day.",
    'You know there are other projects, right?',
  ];

  // The letter: goes to the Worker kindlab-door, which stores it for Jonas and nobody else.
  var slip = $('[data-slip]'), note = $('[data-note]'), noteSays = $('[data-note-says]'), sent = false;
  slip.addEventListener('click', function () {
    note.hidden = !note.hidden;
    slip.setAttribute('aria-expanded', String(!note.hidden));
    if (!note.hidden) note.elements.message.focus();
  });
  // Writing, folding, pushing: the letter leaves only when it has been pushed under the door.
  var post = $('[data-post]'), side = document.querySelector('.door-side'), from = 0, moved = 0, held = false;
  var later = function (f, ms) { setTimeout(f, calm.matches ? 0 : ms); };
  note.addEventListener('submit', function (e) {
    e.preventDefault();
    var f = note.elements;
    if (f.message.value.trim().length < 2) { noteSays.textContent = 'The letter is still empty.'; return f.message.focus(); }
    if (!f.email.value.trim() || !f.email.checkValidity()) { noteSays.textContent = 'I need an address to answer you.'; return f.email.focus(); }
    noteSays.textContent = ''; note.classList.add('fold');
    later(function () {
      note.hidden = slip.hidden = true; note.classList.remove('fold');
      side.classList.add('posting'); post.hidden = false; post.className = 'post lands';
      says.textContent = 'Now push it under the door.';
      post.focus({ preventScroll: true });
      frame.scrollIntoView({ block: 'center', behavior: calm.matches ? 'auto' : 'smooth' });
    }, 400);
  });
  post.addEventListener('pointerdown', function (e) { held = true; from = e.clientY; moved = 0; post.className = 'post drag'; post.setPointerCapture(e.pointerId); });
  post.addEventListener('pointermove', function (e) { if (held) { moved = Math.max(-120, Math.min(10, e.clientY - from)); post.style.transform = 'translateY(' + moved + 'px)'; } });
  ['pointerup', 'pointercancel'].forEach(function (n) {
    post.addEventListener(n, function () { if (!held) return; held = false; post.className = 'post'; post.style.transform = ''; if (moved < -34) push(); });
  });
  // A tap or the Enter key pushes it as well. After a small drag that wasn't far enough it stays where it is.
  post.addEventListener('click', function () { if (Math.abs(moved) < 6) push(); moved = 0; });
  function push() {
    if (post.classList.contains('in')) return;
    var f = note.elements, start = Date.now();
    post.className = 'post in'; says.textContent = 'There it goes.';
    fetch('note', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ message: f.message.value, email: f.email.value, website: f.website.value }) })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { if (!r.ok) throw new Error(j.error || ''); }); })
      .then(function () {
        later(function () {
          sent = true; post.hidden = true; side.classList.remove('posting');
          says.textContent = 'Got it. Jonas will answer you by email.';
          frame.classList.remove('hit'); void frame.offsetWidth; frame.classList.add('awake', 'hit'); clearTimeout(sleep);
          $('[data-knock]').focus({ preventScroll: true });
        }, Math.max(0, 900 - (Date.now() - start)));
      })
      .catch(function (x) {
        later(function () {
          post.className = 'post'; says.textContent = 'It came back out.';
          later(function () {
            post.hidden = true; side.classList.remove('posting'); note.hidden = slip.hidden = false;
            noteSays.textContent = (x instanceof TypeError ? '' : x.message) || 'It got stuck. Your letter is still here, so try again in a moment.';
          }, 700);
        }, Math.max(0, 900 - (Date.now() - start)));
      });
  }

  $('[data-knock]').addEventListener('click', function () {
    says.textContent = lines[knocks++ % lines.length];
    // One of the twelve gaps in the ring (see secrets.js); announced back on the main page.
    try { var ring = JSON.parse(localStorage.getItem('kl-ring') || '[]'); if (ring.indexOf('knock') < 0) { ring.push('knock'); localStorage.setItem('kl-ring', JSON.stringify(ring)); sessionStorage.setItem('kl-knocked', '1'); } } catch (e) {}
    frame.classList.remove('hit'); void frame.offsetWidth;
    frame.classList.add('hit', 'awake');
    if (!sent && post.hidden) slip.hidden = false;
    clearTimeout(sleep);
    sleep = setTimeout(function () { frame.classList.remove('awake'); }, 6000);
  });

  $('[data-enter]').addEventListener('click', function (e) {
    if (calm.matches || e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    var to = this.href;
    says.textContent = 'Ah, Jonas. Mind the step.';
    frame.classList.add('open', 'awake');
    setTimeout(function () { location.href = to; }, 950);
  });
  // Coming back with the browser's back button: the door is closed again.
  addEventListener('pageshow', function () { frame.classList.remove('open'); });

  $('[data-picks]').addEventListener('click', function (e) {
    var b = e.target.closest('button');
    if (!b) return;
    b.className = b.hasAttribute('data-right') ? 'yes' : 'no';
    $('[data-pick-says]').textContent = b.dataset.a;
  });
})();
