/**
 * Feature 3: Rohan's Interactive Diary (Oct 14–23, 1999 + Unlocked Epilogue).
 */

import { DIARY_ENTRIES } from './storyData.js';

export function mountDiaryApp(container, winApi, { store, sound, onAnnounce }) {
  let currentIndex = 0;

  function isEntryUnlocked(entry) {
    if (!entry.locked) return true;
    return store.getState().capsuleUnlocked;
  }

  function render() {
    const state = store.getState();
    const visibleEntries = DIARY_ENTRIES;
    const entry = visibleEntries[currentIndex];
    const unlocked = isEntryUnlocked(entry);

    if (unlocked) {
      store.markDiaryRead(entry.id);
    }

    const unlockedCount = visibleEntries.filter((e) => isEntryUnlocked(e)).length;

    container.innerHTML = `
      <div class="diary-layout">
        <div class="diary-index-bar" role="tablist" aria-label="Diary entries">
          ${visibleEntries
            .map((item, idx) => {
              const itemUnlocked = isEntryUnlocked(item);
              const selected = idx === currentIndex;
              const label = item.locked
                ? itemUnlocked
                  ? `Entry ${item.number} · Epilogue`
                  : `Entry ${item.number} · Locked`
                : `Entry ${item.number}`;
              return `
                <button
                  type="button"
                  role="tab"
                  class="diary-tab-btn${!itemUnlocked ? ' is-locked' : ''}"
                  data-entry-idx="${idx}"
                  aria-selected="${selected ? 'true' : 'false'}"
                >
                  ${label}
                </button>
              `;
            })
            .join('')}
        </div>

        <article class="diary-paper" aria-live="polite">
          <div class="diary-entry-meta">
            <span class="diary-entry-date">${entry.date}</span>
            <span class="diary-entry-num mono-tabular">Entry ${entry.number} of ${visibleEntries.length}</span>
          </div>
          ${
            unlocked
              ? `
                <h3 class="diary-entry-title">${entry.title}</h3>
                <div class="diary-entry-prose">
                  ${entry.paragraphs.map((p) => `<p>${p}</p>`).join('')}
                </div>
                <div class="diary-clue-box">
                  <strong>Margin Note:</strong> ${entry.clue}
                </div>
              `
              : `
                <h3 class="diary-entry-title">Locked Epilogue</h3>
                <div class="diary-entry-prose">
                  <p>
                    This final page is stored on Disk 404. Collect all 3 Disk Pieces from Letter Rain, Page Finder, and Recycle Bin, then boot Disk 404 to read Rohan’s epilogue.
                  </p>
                </div>
              `
          }
        </article>

        <div class="diary-nav-row">
          <button
            type="button"
            class="win-btn"
            id="diary-prev-btn"
            ${currentIndex === 0 ? 'disabled' : ''}
          >
            Previous Entry
          </button>
          <span class="mono-tabular" style="font-size:12px;color:#5c5549;">
            Read ${state.readDiaryEntries.length} / ${unlockedCount} unlocked
          </span>
          <button
            type="button"
            class="win-btn"
            id="diary-next-btn"
            ${currentIndex === visibleEntries.length - 1 ? 'disabled' : ''}
          >
            Next Entry
          </button>
        </div>
      </div>
    `;

    winApi.setStatus(`Entry ${entry.number} of ${visibleEntries.length} · ${entry.date}`);

    container.querySelectorAll('[data-entry-idx]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.entryIdx);
        const target = DIARY_ENTRIES[idx];
        if (!isEntryUnlocked(target)) {
          sound.playLaugh();
          currentIndex = idx;
          render();
          onAnnounce(`Diary Entry ${target.number} is locked.`);
          return;
        }
        if (idx !== currentIndex) {
          sound.playClick();
          currentIndex = idx;
          render();
          onAnnounce(`Opened Diary Entry ${target.number}.`);
        }
      });
    });

    const prevBtn = container.querySelector('#diary-prev-btn');
    const nextBtn = container.querySelector('#diary-next-btn');

    prevBtn.addEventListener('click', () => {
      if (currentIndex > 0) {
        sound.playClick();
        currentIndex -= 1;
        render();
      }
    });

    nextBtn.addEventListener('click', () => {
      if (currentIndex < visibleEntries.length - 1) {
        currentIndex += 1;
        if (!isEntryUnlocked(visibleEntries[currentIndex])) {
          sound.playLaugh();
        } else {
          sound.playClick();
        }
        render();
      }
    });
  }

  function handleKeydown(e) {
    if (e.key === 'ArrowLeft' && currentIndex > 0) {
      sound.playClick();
      currentIndex -= 1;
      render();
    } else if (e.key === 'ArrowRight' && currentIndex < DIARY_ENTRIES.length - 1) {
      sound.playClick();
      currentIndex += 1;
      render();
    }
  }

  container.addEventListener('keydown', handleKeydown);
  render();

  return {
    onRefresh: render,
    cleanup() {
      container.removeEventListener('keydown', handleKeydown);
    }
  };
}
