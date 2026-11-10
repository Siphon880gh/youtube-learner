/* Floating "Add / edit with AI" helper (harness-first). youtube-learner copy of the series engine helper.
   Opens a small non-modal panel; Esc, the close button, or a click outside closes it and returns focus. */
(function () {
  'use strict';
  function boot() {
    var root = document.querySelector('[data-hfab]');
    if (!root) return;
    var toggle = root.querySelector('[data-hfab-toggle]');
    var panel = root.querySelector('[data-hfab-panel]');
    var status = root.querySelector('[data-hfab-copied]');
    if (!toggle || !panel) return;
    function isOpen() { return !panel.hidden; }
    function open() {
      panel.hidden = false; toggle.setAttribute('aria-expanded', 'true');
      var first = panel.querySelector('[data-hfab-copy]') || panel.querySelector('button, a');
      if (first) first.focus();
    }
    function close(restore) {
      if (!isOpen()) return;
      panel.hidden = true; toggle.setAttribute('aria-expanded', 'false');
      if (status) status.textContent = '';
      if (restore) toggle.focus();
    }
    toggle.addEventListener('click', function () { isOpen() ? close(false) : open(); });
    root.querySelectorAll('[data-hfab-close]').forEach(function (b) { b.addEventListener('click', function () { close(true); }); });
    document.addEventListener('keydown', function (e) {
      if ((e.key === 'Escape' || e.key === 'Esc') && isOpen()) { e.preventDefault(); close(true); }
    });
    document.addEventListener('pointerdown', function (e) { if (isOpen() && !root.contains(e.target)) close(false); });
    function fallbackCopy(text) {
      var ta = document.createElement('textarea'); ta.value = text; ta.setAttribute('readonly', '');
      ta.style.position = 'fixed'; ta.style.opacity = '0'; document.body.appendChild(ta); ta.select();
      var ok = false; try { ok = document.execCommand('copy'); } catch (err) { ok = false; }
      document.body.removeChild(ta); return ok;
    }
    root.querySelectorAll('[data-hfab-copy]').forEach(function (b) {
      b.addEventListener('click', function () {
        var text = b.getAttribute('data-hfab-copy') || '';
        function done(ok) { if (status) status.textContent = ok ? 'Copied “' + text + '”. Paste it into system search.' : 'Copy failed — select the folder name and copy it.'; }
        if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text).then(function () { done(true); }, function () { done(fallbackCopy(text)); });
        else done(fallbackCopy(text));
      });
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
