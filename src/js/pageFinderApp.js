/**
 * Feature 2: Page Finder retro missing-page search utility.
 */

import { runPageSearch } from './searchLogic.js';

const SUGGESTED_QUERIES = ['404', 'rohan', 'monsoon', 'diary', 'hostel'];

export function mountPageFinderApp(container, winApi, { store, sound, onCollectPiece, onAnnounce }) {
  let lastResult = null;
  const searchHistory = [];

  container.innerHTML = `
    <div class="finder-layout">
      <form class="finder-form" id="page-finder-form" novalidate>
        <label class="finder-label" for="page-finder-input">
          Search missing pages, local addresses, or filenames on this computer:
        </label>
        <div class="finder-input-row">
          <input
            type="search"
            id="page-finder-input"
            class="win-input"
            placeholder="e.g. monsoon, rohan, 404, or a filename from Diary..."
            autocomplete="off"
          />
          <button type="submit" class="win-btn win-btn-primary">Search</button>
        </div>
      </form>

      <div class="finder-suggestions" aria-label="Quick search terms">
        <span>Try searching:</span>
        ${SUGGESTED_QUERIES.map(
          (term) => `<button type="button" class="finder-chip-btn" data-suggest="${term}">${term}</button>`
        ).join('')}
      </div>

      <div class="finder-results" id="page-finder-results" aria-live="polite"></div>
      <div class="finder-history" id="page-finder-history"></div>
    </div>
  `;

  const formEl = container.querySelector('#page-finder-form');
  const inputEl = container.querySelector('#page-finder-input');
  const resultsEl = container.querySelector('#page-finder-results');
  const historyEl = container.querySelector('#page-finder-history');

  function renderHistory() {
    if (searchHistory.length === 0) {
      historyEl.innerHTML = '';
      return;
    }
    historyEl.innerHTML = `<span>Recent searches: ${searchHistory.slice(0, 5).join(' · ')}</span>`;
  }

  function renderResult() {
    const state = store.getState();

    if (!lastResult) {
      resultsEl.innerHTML = `
        <h3 class="finder-result-title">Local Disk Index Ready</h3>
        <p class="finder-result-body">
          This computer’s local web server lost its index during the October 23 power cut. Type a page name or clue above and press Enter to scan the hard drive.
        </p>
        <p class="finder-result-meta">
          Hint: Rohan wrote down the exact name of his missing homepage in his Diary (Entry #3) and left a trace inside Recycle Bin.
        </p>
      `;
      winApi.setStatus('Ready to search local drive C:');
      return;
    }

    if (!lastResult.ok) {
      resultsEl.innerHTML = `
        <p class="finder-error-msg">${lastResult.message}</p>
        <p class="finder-result-meta">Try one of the suggested terms above, or look through Rohan’s Diary for clues.</p>
      `;
      winApi.setStatus('Empty search query');
      return;
    }

    if (!lastResult.found) {
      resultsEl.innerHTML = `
        <p class="finder-error-msg">404 — ${lastResult.message}</p>
        <p class="finder-result-body">${lastResult.suggestion}</p>
        <p class="finder-result-meta">Indexed sectors scanned: 12 · Matches: 0</p>
      `;
      winApi.setStatus(`No match for "${lastResult.query}"`);
      return;
    }

    const { entry } = lastResult;
    const grantsPiece = entry.grantsPiece;
    const alreadyCollected = grantsPiece && state.collectedPieces.includes(grantsPiece);

    resultsEl.innerHTML = `
      <h3 class="finder-result-title">${entry.title}</h3>
      <p class="finder-result-path">${entry.path} · ${entry.status}</p>
      <p class="finder-result-body">${entry.body}</p>
      ${
        grantsPiece
          ? alreadyCollected
            ? `<p class="finder-result-meta" style="color:#2f653c;font-weight:600;">Disk Piece 2 (Sector B) has already been recovered to Disk 404.</p>`
            : `<button type="button" class="win-btn win-btn-olive" id="btn-recover-finder-piece">Recover Disk Piece 2</button>`
          : `<p class="finder-result-meta">Status: Local record verified.</p>`
      }
    `;

    winApi.setStatus(`Match found: ${entry.title}`);

    const recoverBtn = resultsEl.querySelector('#btn-recover-finder-piece');
    if (recoverBtn) {
      recoverBtn.addEventListener('click', () => {
        onCollectPiece('piece-finder');
        renderResult();
      });
    }
  }

  function executeSearch(query) {
    const result = runPageSearch(query);
    lastResult = result;

    if (!result.ok) {
      sound.playLaugh();
      onAnnounce(result.message);
    } else if (!result.found) {
      sound.playLaugh();
      if (!searchHistory.includes(result.query)) {
        searchHistory.unshift(result.query);
      }
      onAnnounce(result.message);
    } else {
      sound.playClick();
      if (!searchHistory.includes(result.query)) {
        searchHistory.unshift(result.query);
      }
      onAnnounce(`Found ${result.entry.title}.`);
    }

    renderHistory();
    renderResult();
  }

  formEl.addEventListener('submit', (e) => {
    e.preventDefault();
    executeSearch(inputEl.value);
  });

  container.querySelectorAll('[data-suggest]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const term = btn.dataset.suggest;
      inputEl.value = term;
      executeSearch(term);
    });
  });

  renderResult();

  return {
    onRefresh: renderResult
  };
}
