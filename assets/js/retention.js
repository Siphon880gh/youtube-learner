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
      }
    });
    // A local lesson hydrates its title after load; refresh the unit title before the click.
    box.addEventListener('click', function () { var x = unit(); u.title = x.title; u.path = x.path; }, true);
  }






  var HAS = { review: false, reminders: false, recency: false, diary: false };
  global.LearnytRetention = { get: get };
  document.addEventListener('learnyt:lessons-rendered', function (e) { if (global.LearnytRetention.onLessons) global.LearnytRetention.onLessons((e.detail && e.detail.lessons) || []); });
  function boot() {
    initLessonPage();
    // storage.js may have rendered the Home list before this deferred script loaded.
    if (global.LEARNYT_RENDERED_LESSONS && global.LearnytRetention.onLessons) global.LearnytRetention.onLessons(global.LEARNYT_RENDERED_LESSONS);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})(window);
