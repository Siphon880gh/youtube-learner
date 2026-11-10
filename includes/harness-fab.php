<?php
declare(strict_types=1);

/**
 * Floating "Add / edit with AI" helper (harness-first).
 * The app has no built-in AI (keeps it free). This points the learner at this app's folder so they can open it in
 * Cursor, Claude Code or another AI harness and create/edit lessons with their own tokens. Purely informational.
 * Two accordion tiles (one open at a time): how it works, and a folder path the browser remembers (path or cd command).
 * Behaviour lives in assets/js/harness-fab.js; storage id trainer/youtube-learner.
 */
function layout_harness_fab(): void
{
    $dir = basename(LEARNYT_ROOT);
    $focus = 'focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 focus-visible:ring-offset-2';
    $tileBtn = 'flex w-full items-center justify-between gap-2 bg-slate-50 px-3 py-2 text-left font-semibold text-slate-900 hover:bg-slate-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-slate-900';
    $chev = '<svg class="hfab__chev shrink-0" width="12" height="12" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    $ico = static function (string $body, string $cls = 'hfab__ico'): string {
        return '<svg class="' . $cls . '" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' . $body . '</svg>';
    };
    $copyIco = $ico('<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>', 'hfab__ico hfab__ico--copy') . $ico('<path d="M20 6 9 17l-5-5"/>', 'hfab__ico hfab__ico--ok');
    $clearIco = $ico('<circle cx="12" cy="12" r="9.5"/><path d="m15 9-6 6M9 9l6 6"/>');
    $smallBtn = 'hfab__copy inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-slate-300 bg-white px-3 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed ' . $focus;
    ?>
  <div class="hfab fixed right-4 bottom-4 sm:right-6 sm:bottom-6 z-40 flex flex-col items-end gap-2" data-hfab data-hfab-app-id="trainer/youtube-learner" data-hfab-folder="<?= e($dir) ?>">
    <section id="hfab-panel" class="hfab__panel w-[min(24rem,calc(100vw-2rem))] max-h-[78vh] overflow-auto rounded-xl border border-slate-200 bg-white text-slate-800 shadow-lg p-4 text-sm leading-relaxed" role="dialog" aria-modal="false" aria-labelledby="hfab-title" hidden data-hfab-panel>
      <div class="flex items-start justify-between gap-2">
        <h2 id="hfab-title" class="text-base font-semibold text-slate-900">Add or edit lessons with AI</h2>
        <button type="button" class="-mr-1 -mt-1 h-8 w-8 shrink-0 rounded-md text-lg leading-none text-slate-500 hover:bg-slate-100 hover:text-slate-900 <?= $focus ?>" data-hfab-close aria-label="Close">&times;</button>
      </div>
      <div class="mt-2 overflow-hidden rounded-lg border border-slate-200 divide-y divide-slate-200">
        <h3><button type="button" class="<?= $tileBtn ?>" id="hfab-t-about" aria-expanded="false" aria-controls="hfab-p-about" data-hfab-tile="about"><span>How to add or edit with AI</span><?= $chev ?></button></h3>
        <div class="px-3 pt-2 pb-1" id="hfab-p-about" role="region" aria-labelledby="hfab-t-about" data-hfab-body="about" hidden>
          <p class="hfab__role mb-3 rounded-lg bg-slate-100 px-3 py-2 font-semibold text-slate-900"><span class="hfab__badge mr-1 inline-block rounded-full bg-slate-900 px-2 py-px align-[1px] text-[0.7rem] font-bold uppercase tracking-wide text-white">Primary</span> This is where the app&rsquo;s main content comes from: lessons made from YouTube video URLs (saved in <code class="font-mono text-xs">data/lessons/</code>).</p>
          <p class="text-slate-600">YouTube Learner has no built-in AI, which keeps it free. Use the AI tool you already have, with your own tokens:</p>
          <ol class="mt-3 list-decimal space-y-2 pl-5">
            <li>Open system search (<kbd class="hfab__kbd">&#8984;</kbd>&nbsp;<kbd class="hfab__kbd">Space</kbd> for Spotlight on a Mac, or the Windows search box) and find the folder named:
              <span class="mt-1.5 flex flex-wrap items-center gap-2">
                <code class="rounded-md border border-slate-200 bg-slate-100 px-2 py-0.5 font-mono font-semibold text-slate-900" data-hfab-dir><?= e($dir) ?></code>
                <button type="button" class="<?= $smallBtn ?>" data-hfab-copy="<?= e($dir) ?>" aria-label="Copy folder name <?= e($dir) ?>"><?= $copyIco ?><span>Copy</span></button>
              </span>
            </li>
            <li>Open that folder in <strong>Cursor</strong>, <strong>Claude Code</strong>, or your favorite AI harness.</li>
            <li>Paste a YouTube URL in the chat and ask it to run the <strong>youtube-lesson</strong> skill (<code class="font-mono text-xs">.agents/skills/youtube-lesson/</code>). It writes the lesson to <code class="font-mono text-xs">data/lessons/</code>; you can also ask it to read or edit existing lessons there.</li>
            <li>Refresh <a class="underline hover:text-slate-900" href="index.php">Lessons</a> to study it.</li>
          </ol>
          <p class="mt-2 text-xs text-slate-500">Tip: save the folder path under <strong>Your folder path</strong> so you can skip the search next time.</p>
        </div>
        <h3><button type="button" class="<?= $tileBtn ?>" id="hfab-t-path" aria-expanded="false" aria-controls="hfab-p-path" data-hfab-tile="path"><span>Your folder path</span><?= $chev ?></button></h3>
        <div class="px-3 pt-2 pb-1" id="hfab-p-path" role="region" aria-labelledby="hfab-t-path" data-hfab-body="path" hidden>
          <p class="text-slate-600">We can remember your folder path for you here, so next time you can copy it, or a ready-made <code class="font-mono text-xs">cd</code> command, without searching. It stays in this browser only.</p>
          <label class="mt-2 block text-xs font-semibold text-slate-700" for="hfab-path">Full path to your <code class="font-mono"><?= e($dir) ?></code> folder</label>
          <span class="mt-1 flex flex-wrap items-center gap-2">
            <input class="min-w-0 flex-1 rounded-md border border-slate-300 bg-white px-2 py-1 font-mono text-xs text-slate-900 <?= $focus ?>" id="hfab-path" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="/Users/you/&hellip;/<?= e($dir) ?>" data-hfab-path>
            <button type="button" class="<?= $smallBtn ?>" data-hfab-clear aria-label="Clear saved folder path"><?= $clearIco ?><span>Clear</span></button>
          </span>
          <p class="mt-1 text-xs text-slate-500">Mac: right-click the folder in Finder, hold <kbd class="hfab__kbd">Option</kbd>, choose <em>Copy &hellip; as Pathname</em>. Windows: <kbd class="hfab__kbd">Shift</kbd> + right-click, <em>Copy as path</em>.</p>
          <div class="mt-3 flex items-center gap-2 text-xs">
            <span class="hfab__mode cursor-pointer" data-hfab-mode-label="path">Path</span>
            <button type="button" class="hfab__switch <?= $focus ?>" role="switch" aria-checked="false" aria-label="Show as a cd command" data-hfab-switch></button>
            <span class="hfab__mode cursor-pointer" data-hfab-mode-label="command">Command</span>
          </div>
          <span class="mt-2 flex flex-wrap items-center gap-2">
            <code class="hfab__out min-w-0 flex-1 rounded-md border border-dashed border-slate-300 bg-slate-50 px-2 py-1 font-mono text-xs text-slate-900" data-hfab-out aria-live="polite"></code>
            <button type="button" class="<?= $smallBtn ?>" data-hfab-out-copy><?= $copyIco ?><span>Copy</span></button>
          </span>
          <p class="mt-1 text-xs text-slate-500" data-hfab-out-hint hidden>Paste the command into a terminal, or the path into your AI tool&rsquo;s Open Folder.</p>
        </div>
      </div>
      <p class="mt-2 min-h-[1.25rem] text-xs text-slate-500" data-hfab-copied role="status" aria-live="polite"></p>
    </section>
    <button type="button" class="hfab__toggle inline-flex items-center gap-2 rounded-full bg-slate-900 text-white shadow-lg px-4 h-11 text-sm font-semibold hover:bg-slate-700 <?= $focus ?>" data-hfab-toggle aria-expanded="false" aria-controls="hfab-panel" aria-label="Add or edit lessons with AI: how to use your own AI tool" title="Add / edit lessons with AI">
      <?= yt_play_mark(16, 'shrink-0') ?><span class="hfab__label">Add / edit with AI</span>
    </button>
  </div>
<?php
}
