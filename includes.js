// Shared chrome injection (Phase 6). Single source of truth for the header
// (skip-link + mobile menu) and footer: partials/header.html and
// partials/footer.html. Pages opt in with a data-partials attribute:
//   <script src="./includes.js" data-partials="header footer"></script>
//   <script src="./includes.js" data-partials="footer"></script>  (index/tou)
//
// The script tag sits as the last child of <body>: synchronous XHR blocks the
// parser, so the chrome exists before first paint (no layout shift). Placing
// it earlier would break 'beforeend' (it would append to the *currently
// parsed* end, i.e. mid-page). Requires http(s):// — on file:// the XHR is
// blocked and the page renders without chrome (degraded, logged).
(function () {
  'use strict';
  // currentScript is null during module-script evaluation (dist build tags
  // this as type="module"); fall back to locating the tag by src.
  var script = document.currentScript || document.querySelector('script[src*="includes"]');
  if (!script) return;
  var wanted = (window.__NAGINI_PARTIALS__ || script.getAttribute('data-partials') || 'header footer').split(/\s+/);
  var base = document.baseURI.replace(/[^/]*$/, '');
  var slots = { header: 'afterbegin', footer: 'beforeend' };

  function load(name) {
    var xhr = new XMLHttpRequest();
    xhr.open('GET', base + 'partials/' + name + '.html', false);
    xhr.send(null);
    if (xhr.status < 200 || xhr.status >= 300) {
      throw new Error('partials/' + name + '.html -> HTTP ' + xhr.status);
    }
    return xhr.responseText;
  }

  wanted.forEach(function (name) {
    if (!slots[name]) return;
    try {
      document.body.insertAdjacentHTML(slots[name], load(name));
    } catch (err) {
      // file:// or a missing partial: the page still renders, minus this piece
      console.warn('includes.js: could not inject "' + name + '" (' + err.message + ')');
    }
  });
})();