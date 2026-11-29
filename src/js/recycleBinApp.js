/**
 * Feature 4: Mysterious Recycle Bin with deleted clues and encrypted secret file.
 */

import { RECYCLE_BIN_FILES } from './storyData.js';
import { validateRecyclePasskey } from './searchLogic.js';

export function mountRecycleBinApp(container, winApi, { store, sound, onCollectPiece, onAnnounce }) {
  let selectedId = RECYCLE_BIN_FILES[0].id;
  let feedbackText = '';
  let feedbackType = '';

  function render() {
    const state = store.getState();
    const selectedFile = RECYCLE_BIN_FILES.find((f) => f.id === selectedId) || RECYCLE_BIN_FILES[0];
    const isDecrypted =
      !selectedFile.encrypted || state.decryptedFiles.includes(selectedFile.id);
    const diaryEntry4Read = state.readDiaryEntries.includes('entry-4');

    container.innerHTML = `
      <div class="recycle-layout">
        <p class="recycle-intro">
          5 deleted items found from October 1999. Select a file to inspect its contents.
        </p>

        <div class="recycle-list" role="listbox" aria-label="Deleted files in Recycle Bin">
          ${RECYCLE_BIN_FILES.map((file) => {
            const selected = file.id === selectedFile.id;
            const fileUnlocked = !file.encrypted || state.decryptedFiles.includes(file.id);
            const statusLabel = file.encrypted
              ? fileUnlocked
                ? 'Decrypted'
                : 'Locked'
              : file.size;
            return `
              <button
                type="button"
                role="option"
                class="recycle-row"
                data-file-id="${file.id}"
                aria-selected="${selected ? 'true' : 'false'}"
              >
                <span class="recycle-file-name">${file.name}</span>
                <span class="recycle-row-meta recycle-row-path">${file.originalPath}</span>
                <span class="recycle-row-meta mono-tabular">${statusLabel}</span>
              </button>
            `;
          }).join('')}
        </div>

        <section class="recycle-preview" aria-label="File preview">
          <div class="recycle-preview-header">
            <h3 class="recycle-preview-title">${selectedFile.name}</h3>
            <span class="mono-tabular" style="font-size:12px;color:#5c5549;">
              Deleted ${selectedFile.deletedAt} · ${selectedFile.size}
            </span>
          </div>

          <pre class="recycle-preview-content">${
            selectedFile.encrypted
              ? isDecrypted
                ? selectedFile.decryptedContent
                : selectedFile.lockedPreview
              : selectedFile.content
          }</pre>

          ${
            selectedFile.encrypted && !isDecrypted
              ? `
                <form class="decrypt-form" id="recycle-decrypt-form" novalidate>
                  <label class="finder-label" for="recycle-passkey-input">
                    Enter 4-digit passkey to unlock ${selectedFile.name}:
                  </label>
                  <div class="decrypt-input-row">
                    <input
                      type="text"
                      id="recycle-passkey-input"
                      class="win-input"
                      inputmode="numeric"
                      maxlength="8"
                      placeholder="4-digit year"
                      autocomplete="off"
                    />
                    <button type="submit" class="win-btn win-btn-primary">Unlock File</button>
                    ${
                      diaryEntry4Read
                        ? `<button type="button" class="win-btn" id="btn-autofill-clue">Use Diary Clue (1999)</button>`
                        : ''
                    }
                  </div>
                  ${
                    feedbackText
                      ? `<p class="decrypt-feedback ${feedbackType === 'error' ? 'is-error' : 'is-success'}" role="status">${feedbackText}</p>`
                      : ''
                  }
                </form>
              `
              : ''
          }

          ${
            selectedFile.encrypted && isDecrypted
              ? `
                <p class="decrypt-feedback is-success" style="margin-top:12px;">
                  File restored. Disk Piece 3 (Sector C) is saved to Disk 404.
                </p>
              `
              : ''
          }
        </section>
      </div>
    `;

    winApi.setStatus(`${RECYCLE_BIN_FILES.length} objects · Selected: ${selectedFile.name}`);

    container.querySelectorAll('[data-file-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        sound.playClick();
        selectedId = btn.dataset.fileId;
        feedbackText = '';
        feedbackType = '';
        render();
      });
    });

    const decryptForm = container.querySelector('#recycle-decrypt-form');
    if (decryptForm) {
      const inputEl = container.querySelector('#recycle-passkey-input');
      const clueBtn = container.querySelector('#btn-autofill-clue');

      const attemptUnlock = (rawCode) => {
        const result = validateRecyclePasskey(selectedFile.id, rawCode);
        if (!result.ok) {
          sound.playLaugh();
          feedbackText = result.message;
          feedbackType = 'error';
          onAnnounce(result.message);
          render();
          const refreshedInput = container.querySelector('#recycle-passkey-input');
          if (refreshedInput) refreshedInput.focus();
          return;
        }

        store.markFileDecrypted(selectedFile.id);
        feedbackText = result.message;
        feedbackType = 'success';
        if (result.grantsPiece) {
          onCollectPiece(result.grantsPiece);
        }
        render();
      };

      decryptForm.addEventListener('submit', (e) => {
        e.preventDefault();
        attemptUnlock(inputEl.value);
      });

      if (clueBtn) {
        clueBtn.addEventListener('click', () => {
          sound.playClick();
          attemptUnlock('1999');
        });
      }
    }
  }

  render();

  return {
    onRefresh: render
  };
}
