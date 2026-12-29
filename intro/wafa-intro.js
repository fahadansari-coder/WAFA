/* WAFA opening intro. Builds the overlay, runs it once per page load, then removes it. */
(function () {
  'use strict';

  var root = document.documentElement;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (reduce) {
    root.classList.remove('wafa-intro-on');
    return;
  }

  var overlay = document.createElement('div');
  overlay.id = 'wafa-intro';
  overlay.setAttribute('role', 'dialog');
  overlay.setAttribute('aria-label', 'Welcome to WAFA');
  overlay.innerHTML =
    '<div class="wi-stack" aria-hidden="true">' +
      '<span class="wi-card c1"></span>' +
      '<span class="wi-card c2"></span>' +
      '<span class="wi-card c3"></span>' +
      '<span class="wi-card c4"></span>' +
    '</div>' +
    '<div class="wi-brand">' +
      '<div class="wi-logo" aria-hidden="true">W</div>' +
      '<div class="wi-word" aria-hidden="true"><span>W</span><span>A</span><span>F</span><span>A</span></div>' +
      '<div class="wi-tag">Print &amp; Document Services</div>' +
    '</div>' +
    '<div class="wi-bar" aria-hidden="true"><i></i></div>' +
    '<button class="wi-skip" type="button">Skip</button>';

  var finished = false;
  var lifting = false;

  function finish() {
    if (finished) return;
    finished = true;
    document.removeEventListener('keydown', onKey);
    root.classList.remove('wafa-intro-on');
    root.classList.add('wafa-intro-reveal');
    setTimeout(function () { root.classList.remove('wafa-intro-reveal'); }, 1100);
    if (overlay.parentNode) overlay.parentNode.removeChild(overlay);
  }

  function lift() {
    if (lifting || finished) return;
    lifting = true;
    overlay.classList.add('wi-out');
    setTimeout(finish, 800);
  }

  function onKey(e) {
    if (e.key === 'Escape') lift();
  }

  document.body.appendChild(overlay);
  overlay.addEventListener('click', lift);
  document.addEventListener('keydown', onKey);
  setTimeout(lift, 3000);
})();
