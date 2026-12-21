// Runs before the page paints, so a saved theme never flashes the other one.
(function () {
  try {
    var t = localStorage.getItem('kl-theme');
    if (t === 'light' || t === 'dark') document.documentElement.dataset.theme = t;
  } catch (e) {}
  document.documentElement.classList.add('js');
})();
