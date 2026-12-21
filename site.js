// KindLab: theme switch, scroll reveals, timeline rail and filter, contact form. No libraries, no tracking.
(function () {
  var root = document.documentElement;
  var still = window.matchMedia('(prefers-reduced-motion: reduce)');
  var sysDark = window.matchMedia('(prefers-color-scheme: dark)');

  // Theme: follows the system until the visitor picks one, then remembers it.
  var toggle = document.querySelector('[data-theme-toggle]');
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

  // Header line once the page has scrolled.
  var top = document.querySelector('.top');

  // Reveal on scroll, with a small stagger for items that arrive together.
  var items = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      var n = 0;
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.style.setProperty('--d', (n++ * 0.07) + 's');
        e.target.classList.add('in');
        io.unobserve(e.target);
      });
    }, { rootMargin: '0px 0px -8% 0px' });
    items.forEach(function (el) { io.observe(el); });
  } else {
    items.forEach(function (el) { el.classList.add('in'); });
  }

  // Timeline rail fills as you read down; the hero orbit drifts a little.
  var list = document.querySelector('[data-entries]');
  var rail = document.createElement('span');
  rail.className = 'rail';
  rail.setAttribute('aria-hidden', 'true');
  list.prepend(rail);
  var orbit = document.querySelector('[data-parallax]');
  var ticking = false;
  function onScroll() {
    ticking = false;
    top.classList.toggle('scrolled', window.scrollY > 4);
    if (still.matches) { rail.style.setProperty('--p', 1); orbit.style.setProperty('--py', '0px'); return; }
    var r = list.getBoundingClientRect();
    var p = (window.innerHeight * 0.6 - r.top) / r.height;
    rail.style.setProperty('--p', Math.max(0, Math.min(1, p)).toFixed(3));
    var y = Math.min(window.scrollY, 600);
    orbit.style.setProperty('--py', (y * -0.06).toFixed(1) + 'px');
  }
  window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  still.addEventListener('change', onScroll);
  onScroll();

  // Filter: All, one project, or learnings only.
  var chips = document.querySelectorAll('[data-filter]');
  var entries = list.querySelectorAll('.entry');
  var empty = document.querySelector('[data-empty]');
  chips.forEach(function (chip) {
    chip.addEventListener('click', function () {
      var f = chip.dataset.filter;
      chips.forEach(function (c) { c.setAttribute('aria-pressed', c === chip ? 'true' : 'false'); });
      var shown = 0;
      entries.forEach(function (e) {
        var ok = f === 'all' || e.dataset.project === f || e.dataset.kind === f;
        e.hidden = !ok;
        if (ok) { shown++; e.classList.add('in'); }
      });
      empty.hidden = shown > 0;
      onScroll();
    });
  });

  // Contact: compose an email in the visitor's own mail app. Nothing is sent to or stored by this site.
  var form = document.querySelector('[data-contact]');
  form.addEventListener('submit', function (ev) {
    ev.preventDefault();
    var name = form.elements.name.value.trim();
    var msg = form.elements.message.value.trim();
    var subject = 'Hello KindLab' + (name ? ' from ' + name : '');
    location.href = 'mailto:kindlab.apps@gmail.com?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(msg);
  });
})();
