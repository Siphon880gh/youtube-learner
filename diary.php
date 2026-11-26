<?php

declare(strict_types=1);

require_once __DIR__ . '/includes/bootstrap.php';
require_once __DIR__ . '/includes/layout.php';

// Diary of completed lessons. Filled by assets/js/retention.js from localStorage (learnyt_progress_v1).
layout_header('Diary', ['nav' => 'diary']);
?>
<div class="mx-auto max-w-3xl px-4 sm:px-6 pt-12 pb-20">
  <h1 class="text-3xl font-semibold tracking-tight text-slate-900 mb-2">Diary</h1>
  <p class="text-slate-600 mb-8">Every lesson you marked complete, newest first, with how many days ago and its channel.</p>
  <div id="rt-diary" aria-live="polite"><p class="text-sm text-slate-500">Loading your diary…</p></div>
</div>
<?php
layout_footer();
