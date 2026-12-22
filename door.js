// The door on behind-the-prompts/: it answers when you knock, watches you, and opens for Jonas.
(function () {
  var $ = function (s) { return document.querySelector(s); };
  var frame = $('[data-frame]'), says = $('[data-says]'), pupil = $('[data-pupil]'), knocks = 0, sleep;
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

  $('[data-knock]').addEventListener('click', function () {
    says.textContent = lines[knocks++ % lines.length];
    frame.classList.remove('hit'); void frame.offsetWidth;
    frame.classList.add('hit', 'awake');
    clearTimeout(sleep);
    sleep = setTimeout(function () { frame.classList.remove('awake'); }, 6000);
  });

  // The eye follows the finger or the mouse.
  addEventListener('pointermove', look, { passive: true });
  addEventListener('pointerdown', look, { passive: true });
  function look(e) {
    var r = pupil.getBoundingClientRect(), x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2;
    var d = Math.hypot(x, y) || 1, k = Math.min(1, d / 90);
    pupil.style.transform = 'translate(' + (x / d * 2.9 * k).toFixed(2) + 'px,' + (y / d * 1.7 * k).toFixed(2) + 'px)';
  }

  $('[data-enter]').addEventListener('click', function (e) {
    if (calm.matches || e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    var to = this.href;
    says.textContent = 'Ah, Jonas. Mind the step.';
    frame.classList.add('open');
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
