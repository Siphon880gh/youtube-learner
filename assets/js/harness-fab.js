/* Floating "Add / edit with AI" helper (harness-first). Identical in every app that renders the hfab markup
   (series apps: views/partials/harness-fab.php; youtube-learner: includes/harness-fab.php).
   Opens a small non-modal panel; Esc, the close button, or a click outside closes it and returns focus.
   The panel is an accordion of two tiles, one open at a time: "about" (how to use your own AI harness) and "path"
   (a folder path the browser remembers, shown as a path or as a cd command).
   Storage: localStorage harnessAi:<data-hfab-app-id>:path | :mode | :openTile (unique per app, so apps sharing an
   origin never overwrite each other). Works without storage, it just forgets. */
(function () {
  'use strict';
  function cleanPath(v) {
    v = String(v || '').trim();
    if (v.length > 1 && ((v[0] === '"' && v[v.length - 1] === '"') || (v[0] === "'" && v[v.length - 1] === "'"))) v = v.slice(1, -1).trim();
    return v;
  }
  function cdCommand(p) {
    if (!p) return '';
    if (/^[A-Za-z]:[\\/]/.test(p) || /^\\\\/.test(p)) return 'cd /d "' + p + '"';      // Windows cmd
    if (p === '~') return 'cd ~';
    var home = '';
    if (p.indexOf('~/') === 0) { home = '~/'; p = p.slice(2); }
    if (p.indexOf('!') !== -1) return 'cd ' + home + "'" + p.replace(/'/g, "'\\''") + "'"; // avoid shell history expansion
    return 'cd ' + home + '"' + p.replace(/(["\\$`])/g, '\\$1') + '"';
  }
  function boot() {
    var root = document.querySelector('[data-hfab]');
    if (!root) return;
    var toggle = root.querySelector('[data-hfab-toggle]');
    var panel = root.querySelector('[data-hfab-panel]');
    var status = root.querySelector('[data-hfab-copied]');
    if (!toggle || !panel) return;
    var folder = root.getAttribute('data-hfab-folder') || '';
    var NS = 'harnessAi:' + (root.getAttribute('data-hfab-app-id') || folder || location.pathname) + ':';
    function load(k) { try { return window.localStorage.getItem(NS + k); } catch (e) { return null; } }
    function save(k, v) { try { if (v === null || v === '') window.localStorage.removeItem(NS + k); else window.localStorage.setItem(NS + k, v); } catch (e) { /* storage unavailable */ } }

    /* accordion */
    var tiles = root.querySelectorAll('[data-hfab-tile]');
    function body(name) { return root.querySelector('[data-hfab-body="' + name + '"]'); }
    function setTile(name, remember) {
      Array.prototype.forEach.call(tiles, function (b) {
        var t = b.getAttribute('data-hfab-tile'), on = t === name;
        b.setAttribute('aria-expanded', on ? 'true' : 'false');
        var bd = body(t); if (bd) bd.hidden = !on;
      });
      if (remember && name) save('openTile', name);
    }
    function storedTile() { return load('openTile') === 'path' ? 'path' : 'about'; }
    Array.prototype.forEach.call(tiles, function (b) {
      b.addEventListener('click', function () {
        if (b.getAttribute('aria-expanded') === 'true') setTile('', false); else setTile(b.getAttribute('data-hfab-tile'), true);
      });
    });

    /* folder path + Path/Command switch */
    var input = root.querySelector('[data-hfab-path]');
    var sw = root.querySelector('[data-hfab-switch]');
    var out = root.querySelector('[data-hfab-out]');
    var outCopy = root.querySelector('[data-hfab-out-copy]');
    var outHint = root.querySelector('[data-hfab-out-hint]');
    function mode() { return load('mode') === 'command' ? 'command' : 'path'; }
    function render() {
      if (!input || !out) return;
      var p = cleanPath(input.value), cmd = mode() === 'command';
      if (sw) sw.setAttribute('aria-checked', cmd ? 'true' : 'false');
      Array.prototype.forEach.call(root.querySelectorAll('[data-hfab-mode-label]'), function (l) { l.classList.toggle('is-on', l.getAttribute('data-hfab-mode-label') === (cmd ? 'command' : 'path')); });
      var text = p ? (cmd ? cdCommand(p) : p) : '';
      out.textContent = text || (cmd ? 'cd "/your/path/' + folder + '"' : 'Type or paste the folder path above.');
      out.classList.toggle('is-empty', !text);
      if (outCopy) { outCopy.disabled = !text; outCopy.setAttribute('aria-label', cmd ? 'Copy cd command' : 'Copy folder path'); }
      if (outHint) outHint.hidden = !text;
    }
    function setMode(m) { save('mode', m); render(); }
    if (input) {
      input.value = load('path') || '';
      input.addEventListener('input', function () { save('path', cleanPath(input.value)); render(); });
      input.addEventListener('change', function () { var c = cleanPath(input.value); if (c !== input.value) input.value = c; save('path', c); render(); });
    }
    var clear = root.querySelector('[data-hfab-clear]');
    if (clear && input) clear.addEventListener('click', function () { input.value = ''; save('path', null); render(); input.focus(); if (status) status.textContent = 'Saved folder path cleared.'; });
    if (sw) sw.addEventListener('click', function () { setMode(mode() === 'command' ? 'path' : 'command'); });
    Array.prototype.forEach.call(root.querySelectorAll('[data-hfab-mode-label]'), function (l) { l.addEventListener('click', function () { setMode(l.getAttribute('data-hfab-mode-label')); if (sw) sw.focus(); }); });
    render();

    function isOpen() { return !panel.hidden; }
    function open() {
      setTile(storedTile(), false); render();
      panel.hidden = false; toggle.setAttribute('aria-expanded', 'true');
      var first = storedTile() === 'path' && input ? input : (panel.querySelector('[data-hfab-copy]') || panel.querySelector('button, a'));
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
    function flash(b) { b.classList.add('is-copied'); clearTimeout(b._hfabT); b._hfabT = setTimeout(function () { b.classList.remove('is-copied'); }, 1600); }
    function copy(text, what, back) {
      function done(ok) { if (status) status.textContent = ok ? 'Copied ' + what + '.' : 'Copy failed. Select the text and copy it.'; if (back) { back.focus(); if (ok) flash(back); } }
      if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text).then(function () { done(true); }, function () { done(fallbackCopy(text)); });
      else done(fallbackCopy(text));
    }
    root.querySelectorAll('[data-hfab-copy]').forEach(function (b) {
      b.addEventListener('click', function () { var t = b.getAttribute('data-hfab-copy') || ''; copy(t, '\u201c' + t + '\u201d. Paste it into system search', b); });
    });
    if (outCopy && input) outCopy.addEventListener('click', function () {
      var p = cleanPath(input.value); if (!p) return;
      var cmd = mode() === 'command';
      copy(cmd ? cdCommand(p) : p, cmd ? 'the cd command' : 'the folder path', outCopy);
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
