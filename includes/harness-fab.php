<?php
declare(strict_types=1);

/**
 * Floating "Add / edit with AI" helper (harness-first).
 * The app has no built-in AI (keeps it free). This points the learner at this app's folder so they can open it in
 * Cursor, Claude Code or another AI harness and create/edit lessons with their own tokens. Purely informational.
 */
function layout_harness_fab(): void
{
    $dir = basename(LEARNYT_ROOT);
    $focus = 'focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 focus-visible:ring-offset-2';
    ?>
  <div class="hfab fixed right-4 bottom-4 sm:right-6 sm:bottom-6 z-40 flex flex-col items-end gap-2" data-hfab>
    <section id="hfab-panel" class="hfab__panel w-[min(24rem,calc(100vw-2rem))] max-h-[70vh] overflow-auto rounded-xl border border-slate-200 bg-white text-slate-800 shadow-lg p-4 text-sm leading-relaxed" role="dialog" aria-modal="false" aria-labelledby="hfab-title" hidden data-hfab-panel>
      <div class="flex items-start justify-between gap-2">
        <h2 id="hfab-title" class="text-base font-semibold text-slate-900">Add or edit lessons with AI</h2>
        <button type="button" class="-mr-1 -mt-1 h-8 w-8 shrink-0 rounded-md text-lg leading-none text-slate-500 hover:bg-slate-100 hover:text-slate-900 <?= $focus ?>" data-hfab-close aria-label="Close">&times;</button>
      </div>
      <p class="mt-1 text-slate-600">YouTube Learner has no built-in AI, which keeps it free. Use the AI tool you already have, with your own tokens:</p>
      <ol class="mt-3 list-decimal space-y-2 pl-5">
        <li>Open system search (<kbd class="hfab__kbd">&#8984;</kbd>&nbsp;<kbd class="hfab__kbd">Space</kbd> for Spotlight on a Mac, or the Windows search box) and find the folder named:
          <span class="mt-1.5 flex flex-wrap items-center gap-2">
            <code class="rounded-md border border-slate-200 bg-slate-100 px-2 py-0.5 font-mono font-semibold text-slate-900" data-hfab-dir><?= e($dir) ?></code>
            <button type="button" class="rounded-full border border-slate-300 bg-white px-3 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 <?= $focus ?>" data-hfab-copy="<?= e($dir) ?>" aria-label="Copy folder name <?= e($dir) ?>">Copy</button>
          </span>
        </li>
        <li>Open that folder in <strong>Cursor</strong>, <strong>Claude Code</strong>, or your favorite AI harness.</li>
        <li>Paste a YouTube URL in the chat and ask it to run the <strong>youtube-lesson</strong> skill (<code class="font-mono text-xs">.agents/skills/youtube-lesson/</code>). It writes the lesson to <code class="font-mono text-xs">data/lessons/</code>; you can also ask it to read or edit existing lessons there.</li>
        <li>Refresh <a class="underline hover:text-slate-900" href="index.php">Lessons</a> to study it.</li>
      </ol>
      <p class="mt-2 min-h-[1.25rem] text-xs text-slate-500" data-hfab-copied role="status" aria-live="polite"></p>
    </section>
    <button type="button" class="hfab__toggle inline-flex items-center gap-2 rounded-full bg-slate-900 text-white shadow-lg px-4 h-11 text-sm font-semibold hover:bg-slate-700 <?= $focus ?>" data-hfab-toggle aria-expanded="false" aria-controls="hfab-panel" aria-label="Add or edit lessons with AI: how to use your own AI tool" title="Add / edit lessons with AI">
      <?= yt_play_mark(16, 'shrink-0') ?><span class="hfab__label">Add / edit with AI</span>
    </button>
  </div>
<?php
}
