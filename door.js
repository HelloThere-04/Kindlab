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

  // The note: goes to the Worker kindlab-door, which stores it for Jonas and nobody else.
  var slip = $('[data-slip]'), note = $('[data-note]'), noteSays = $('[data-note-says]'), sent = false;
  slip.addEventListener('click', function () {
    note.hidden = !note.hidden;
    slip.setAttribute('aria-expanded', String(!note.hidden));
    if (!note.hidden) note.elements.message.focus();
  });
  note.addEventListener('submit', function (e) {
    e.preventDefault();
    var f = note.elements, b = note.querySelector('[type=submit]');
    if (f.message.value.trim().length < 2) { noteSays.textContent = 'The note is still empty.'; return f.message.focus(); }
    if (!f.email.value.trim() || !f.email.checkValidity()) { noteSays.textContent = 'I need an address to answer you.'; return f.email.focus(); }
    b.disabled = true; noteSays.textContent = 'Pushing.';
    fetch('note', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ message: f.message.value, email: f.email.value, website: f.website.value }) })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { if (!r.ok) throw new Error(j.error || ''); }); })
      .then(function () {
        sent = true; noteSays.textContent = ''; note.classList.add('gone');
        setTimeout(function () {
          note.hidden = slip.hidden = true;
          says.textContent = "It's under the door. Jonas will answer you by email.";
          frame.classList.add('awake'); clearTimeout(sleep);
          $('[data-knock]').focus({ preventScroll: true });
        }, calm.matches ? 0 : 550);
      })
      .catch(function (x) { b.disabled = false; noteSays.textContent = (x instanceof TypeError ? '' : x.message) || "It got stuck. Your text is still here, so try again in a moment."; });
  });

  $('[data-knock]').addEventListener('click', function () {
    says.textContent = lines[knocks++ % lines.length];
    frame.classList.remove('hit'); void frame.offsetWidth;
    frame.classList.add('hit', 'awake');
    if (!sent) slip.hidden = false;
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
