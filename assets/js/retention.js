/**
 * YouTube Learner — learning retention (weng/.agents/skills/learning-retention).
 * Unit: one video lesson (lesson:<id>), completed only by Mark lesson complete at the end of the lesson.
 * Watching the video, scrolling, or opening the lesson never completes it. Category: the video's channel.
 * Spaced review stays with the existing SRS cards (Review page); Home only shows how many are due.
 * State: localStorage learnyt_progress_v1 = { version: 1, retention: {...} } (this file is its only writer).
 */
(function (global) {
  'use strict';
  var C = global.RetentionCore;
  if (!C) return;
  var KEY = 'learnyt_progress_v1';
  var VERSION = 1;
  var OPTS = { pace: { lessonsPerDay: 1, quizzesPerDay: 0 }, reminderTime: '09:00' };
  var LABELS = { lesson: 'lesson', lessons: 'lessons' };

  function readDoc() {
    try {
      var raw = global.localStorage.getItem(KEY);
      var d = raw ? JSON.parse(raw) : null;
      if (!d || typeof d !== 'object' || d.version !== VERSION) return { version: VERSION, retention: null };
      return d;
    } catch (e) { return { version: VERSION, retention: null }; }
  }
  function get() { return C.normalize(readDoc().retention, OPTS); }
  function save(r) {
    var d = readDoc(); d.retention = r;
    try { global.localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) {}
  }
  function lessonHref(id) { return 'lesson.php?v=' + encodeURIComponent(id); }
  function unitHref(unitId) { return lessonHref(unitId.replace(/^lesson:/, '')); }
  /** Catalog snapshot of the lessons this browser can open (saved by Home so other pages can forecast). */
  function catalog(r) { return Array.isArray(r.catalog) ? r.catalog : []; }

  function initLessonPage() {
    var cfg = global.LEARNYT;
    if (!cfg || !cfg.videoId) return;
    var main = document.getElementById('main');
    if (!main) return;
    var box = document.createElement('section');
    box.id = 'rt-complete';
    box.className = 'mx-auto max-w-6xl px-4 sm:px-6 mt-10';
    box.setAttribute('aria-label', 'Lesson completion');
    main.appendChild(box);
    function unit() {
      var h1 = document.querySelector('main h1');
      var title = (cfg.title && cfg.title !== 'Loading…') ? cfg.title : (h1 ? h1.textContent.trim() : cfg.videoId);
      return { id: 'lesson:' + cfg.videoId, title: title, path: [cfg.channel || 'Unknown channel'], kind: 'lesson' };
    }
    var u = unit();
    C.ui.renderMarkComplete(box, {
      get: get, save: save, unit: u, label: 'Mark lesson complete',
      onComplete: function () {
        var r = get();
        var fresh = C.updateBadges(r, { modulesFinished: 0 });
        save(r);
        if (fresh.length) C.ui.banner('Badge earned: ' + fresh.map(function (b) { return b.name; }).join(', ') + '.');
        if (C.ui.refreshChrome) C.ui.refreshChrome();
      }
    });
    // A local lesson hydrates its title after load; refresh the unit title before the click.
    box.addEventListener('click', function () { var x = unit(); u.title = x.title; u.path = x.path; }, true);
  }

  var lastLessons = null;
  function onLessons(lessons) {
    lastLessons = lessons;
    var r = get();
    r.catalog = lessons.map(function (l) { return { id: 'lesson:' + l.id, title: l.title || l.id, path: [l.channel || 'Unknown channel'] }; });
    save(r);
    drawHome();
    if (HAS.recency) decorateList();
  }
  function drawHome() {
    var list = document.getElementById('lesson-list');
    if (!list) return;
    var sec = document.getElementById('rt-home');
    if (!sec) {
      // The card styles set margin: 1.25rem 0, which would cancel mx-auto if those
      // classes lived on the card. Keep the centered column on a wrapper instead,
      // so this panel lines up with the workflow, import, and lesson cards.
      var outer = document.createElement('div');
      outer.className = 'mx-auto max-w-3xl px-4 sm:px-6 pb-12';
      sec = document.createElement('section');
      sec.id = 'rt-home';
      outer.appendChild(sec);
      var wrap = list.closest('section');
      wrap.parentNode.insertBefore(outer, wrap);
    }
    C.ui.renderHome(sec, homeCfg());
    var rv = sec.querySelector('[data-rt-reviews] a');
    if (rv) rv.textContent = 'Review ' + dueCount + ' due card' + (dueCount === 1 ? '' : 's');
  }

  /** One cfg for the Home card, the welcome popover and the corner progress panel. */
  function homeCfg() {
    var r = get();
    var cat = catalog(r);
    var order = cat.map(function (u) { return u.id; }).reverse(); // oldest import first
    var nextId = C.nextUnit(r, order);
    var next = nextId ? cat.filter(function (u) { return u.id === nextId; })[0] : null;
    var done = cat.filter(function (u) { return r.completions[u.id]; }).length;
    var stale = [];
    if (HAS.recency) {
      var rec = C.categoryRecency(r, cat);
      stale = C.staleCategories(rec, 14).map(function (k) { return { key: k, days: rec[k].ago.days }; });
    }
    return {
      get: get, save: save, labels: LABELS, quizGoal: false, title: 'YouTube Learner',
      // Learning dashboard feed (weng/app/learning-dashboard): this app's id and name there.
      hub: { id: 'youtube-learner', name: 'YouTube Learner' },
      theme: { surface: 'var(--rt-yt-surface)', ink: 'var(--rt-yt-ink)', heading: 'var(--rt-yt-heading)', muted: 'var(--rt-yt-muted)', line: 'var(--rt-yt-line)', accent: 'var(--rt-yt-accent)', accentInk: 'var(--rt-yt-accent-ink)', accentSoft: 'var(--rt-yt-accent-soft)', radius: '12px', font: 'Inter, ui-sans-serif, system-ui, sans-serif' },
      highlight: { cards: 'li[data-rt-unit]', idOf: function (li) { return li.getAttribute('data-rt-unit'); } },
      continueHref: next ? unitHref(next.id) : null, continueTitle: next ? next.title : '',
      modules: cat.length ? [{ title: 'your lessons', total: cat.length, remaining: cat.length - done }] : [],
      dueReviews: HAS.review ? dueCount : 0, reviewHref: 'review.php',
      diaryHref: HAS.diary ? 'diary.php' : null, stale: stale, badges: true,
      onReminder: function () { if (HAS.reminders) schedule(); }
    };
  }

  var dueCount = 0;
  /** Due cards from the existing server SRS (the Review page). Browser-only cards wait for a sync, so they are not counted. */
  function loadDue() {
    dueCount = 0;
    if (!global.fetch) return;
    fetch('api/srs.php?action=due', { headers: { Accept: 'application/json' } })
      .then(function (res) { return res.ok ? res.json() : { items: [] }; })
      .then(function (d) { dueCount = ((d && d.items) || []).length; drawHome(); })
      .catch(function () {});
  }

  function schedule() {
    var r = get();
    var cat = catalog(r);
    var nextId = C.nextUnit(r, cat.map(function (u) { return u.id; }).reverse());
    C.ui.scheduleReminder({ get: get, save: save, title: 'YouTube Learner', body: 'Time for today\u2019s lesson.', href: nextId ? unitHref(nextId) : 'index.php' });
  }

  function decorateList() {
    var list = document.getElementById('lesson-list');
    if (!list) return;
    C.ui.injectStyles();
    var r = get();
    Array.prototype.forEach.call(list.querySelectorAll('li[data-rt-unit]'), function (li) {
      var c = r.completions[li.getAttribute('data-rt-unit')];
      var old = li.querySelector('.rt-ago');
      if (old) old.remove();
      var h3 = li.querySelector('h3');
      if (c && h3) h3.parentNode.insertBefore(C.ui.agoBadge(c.completedAt), h3.nextSibling);
    });
    var rec = C.categoryRecency(r, catalog(r));
    var holder = document.getElementById('rt-channels');
    if (!holder) {
      holder = document.createElement('p');
      holder.id = 'rt-channels';
      holder.className = 'text-sm text-slate-500 mb-4';
      list.parentNode.insertBefore(holder, list);
    }
    holder.innerHTML = '';
    var keys = Object.keys(rec).sort();
    if (!keys.length) return;
    holder.appendChild(document.createTextNode('By channel: '));
    keys.forEach(function (k, i) {
      var span = document.createElement('span');
      span.setAttribute('data-rt-cat', k);
      span.textContent = k;
      holder.appendChild(span);
      span.appendChild(C.ui.catBadge(rec[k]));
      if (i < keys.length - 1) holder.appendChild(document.createTextNode(' \u00b7 '));
    });
  }

  function initDiary() {
    var box = document.getElementById('rt-diary');
    if (!box) return;
    C.ui.renderDiary(box, { badges: true, get: get, labels: LABELS, hrefFor: unitHref, emptyText: 'Nothing completed yet. Use Mark lesson complete at the end of a lesson.' });
  }

  var HAS = { review: true, reminders: true, recency: true, diary: true };
  global.LearnytRetention = { get: get, onLessons: onLessons };
  document.addEventListener('learnyt:lessons-rendered', function (e) { if (global.LearnytRetention.onLessons) global.LearnytRetention.onLessons((e.detail && e.detail.lessons) || []); });
  function boot() {
    initLessonPage(); loadDue(); schedule(); initDiary();
    if (C.ui.mountChrome) C.ui.mountChrome(homeCfg);
    // storage.js may have rendered the Home list before this deferred script loaded.
    if (global.LEARNYT_RENDERED_LESSONS && global.LearnytRetention.onLessons) global.LearnytRetention.onLessons(global.LEARNYT_RENDERED_LESSONS);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})(window);
