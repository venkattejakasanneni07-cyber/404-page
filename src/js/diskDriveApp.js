/**
 * Feature 5: Disk 404 Floppy Drive & Special Final Ending (Restored 1999 Time Capsule).
 */

import { DESK_MEMORY_PHOTO, DISK_PIECES } from './storyData.js';
import { ICONS } from './icons.js';

export function mountDiskDriveApp(
  container,
  winApi,
  { store, sound, onOpenApp, onGoHome, onAnnounce }
) {
  function render() {
    const state = store.getState();
    const allFound = state.allPiecesCollected;
    const capsuleOpen = state.capsuleUnlocked && allFound;

    container.innerHTML = `
      <div class="disk-layout">
        <div class="disk-summary-banner">
          <div style="width:44px;height:44px;flex-shrink:0;" aria-hidden="true">${ICONS['disk-404']}</div>
          <div>
            <h3 class="disk-summary-title">
              ${
                allFound
                  ? 'All 3 Disk Pieces Found — Disk 404 Ready'
                  : `Disk pieces found: ${state.collectedCount}/${state.totalPieces}`
              }
            </h3>
            <p class="disk-summary-sub">
              ${
                allFound
                  ? 'All corrupted sectors from October 23, 1999 have been reconstructed. You can now boot Rohan’s missing page.'
                  : 'Recover all three floppy sectors scattered across Rohan’s computer to rebuild the missing 404 page.'
              }
            </p>
          </div>
        </div>

        ${
          allFound && !capsuleOpen
            ? `
              <div style="display:flex;justify-content:flex-start;">
                <button type="button" class="win-btn win-btn-olive" id="btn-boot-disk404">
                  Insert &amp; Boot Disk 404
                </button>
              </div>
            `
            : ''
        }

        ${
          capsuleOpen
            ? `
              <article class="capsule-panel" aria-label="Restored 1999 Time Capsule">
                <div class="capsule-header">
                  <p class="capsule-kicker">HTTP 200 OK · RESTORED FROM C:\\ROHAN\\HOMEPAGE\\TERRACE1999.HTML</p>
                  <h3 class="capsule-title">Welcome Home — Pune, October 23, 1999</h3>
                </div>

                <figure class="capsule-photo-frame">
                  <img
                    src="${DESK_MEMORY_PHOTO}"
                    alt="A warm 1999 evening photograph of Rohan's wooden computer desk in Pune with a glowing beige CRT monitor, floppy disks, steel chai tumbler, notebook, and brass table lamp"
                    class="capsule-photo-img"
                    referrerpolicy="no-referrer"
                  />
                  <figcaption class="capsule-photo-caption">
                    IMG_OCT99.JPG · Upstairs study desk, 10:15 PM before the monsoon power cut.
                  </figcaption>
                </figure>

                <div class="capsule-letter">
                  <p>
                    <strong>You found the missing page.</strong>
                  </p>
                  <p>
                    When you clicked that broken link, you landed inside my half-saved goodbye before I left for college hostel. The power went out before I could finish copying this page onto Disk 404—so thank you for exploring my diary, playing Letter Rain, searching the local drive, and unlocking my deleted draft.
                  </p>
                  <p>
                    Keep the desk lamp warm, do not let anyone throw away the floppy disks, and open <strong>Diary Entry #6</strong> whenever you want to read the postscript I tucked away for you.
                  </p>
                  <p class="capsule-signature">— Rohan Bhaiya · Oct 23, 1999</p>
                </div>

                <div style="display:flex;flex-wrap:wrap;gap:10px;">
                  <button type="button" class="win-btn win-btn-olive" id="btn-final-go-home">
                    Go Home / Exit
                  </button>
                  <button type="button" class="win-btn" id="btn-open-epilogue">
                    Read Unlocked Diary Epilogue
                  </button>
                </div>
              </article>
            `
            : ''
        }

        <div class="disk-sector-list" aria-label="Disk 404 sectors">
          ${DISK_PIECES.map((piece) => {
            const found = state.collectedPieces.includes(piece.id);
            const appId =
              piece.id === 'piece-rain'
                ? 'letter-rain'
                : piece.id === 'piece-finder'
                  ? 'page-finder'
                  : 'recycle-bin';
            return `
              <div class="disk-sector-card${found ? ' is-found' : ''}">
                <div class="disk-sector-top">
                  <span class="disk-sector-name">${piece.name}</span>
                  <span class="disk-sector-status">${found ? 'RECOVERED' : 'MISSING'}</span>
                </div>
                <p class="disk-sector-hint">
                  ${found ? piece.foundSummary : piece.hint}
                </p>
                ${
                  !found
                    ? `
                      <div style="margin-top:6px;">
                        <button type="button" class="win-btn win-btn-sm" data-jump-app="${appId}">
                          Open ${piece.sourceApp}
                        </button>
                      </div>
                    `
                    : ''
                }
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;

    winApi.setStatus(
      capsuleOpen
        ? 'Disk 404 booted · 1999 Time Capsule restored'
        : `Disk pieces found: ${state.collectedCount}/${state.totalPieces}`
    );

    const bootBtn = container.querySelector('#btn-boot-disk404');
    if (bootBtn) {
      bootBtn.addEventListener('click', () => {
        sound.playBoot();
        store.unlockCapsule();
        onAnnounce('Disk 404 booted! Rohan’s 1999 Time Capsule and Diary Epilogue are now unlocked.');
        render();
      });
    }

    const goHomeBtn = container.querySelector('#btn-final-go-home');
    if (goHomeBtn && typeof onGoHome === 'function') {
      goHomeBtn.addEventListener('click', () => {
        sound.playBoot();
        onGoHome();
      });
    }

    const epilogueBtn = container.querySelector('#btn-open-epilogue');
    if (epilogueBtn) {
      epilogueBtn.addEventListener('click', () => {
        sound.playClick();
        onOpenApp('diary');
      });
    }

    container.querySelectorAll('[data-jump-app]').forEach((btn) => {
      btn.addEventListener('click', () => {
        sound.playClick();
        onOpenApp(btn.dataset.jumpApp);
      });
    });

    // Resilient image fallback if asset ever fails
    const img = container.querySelector('.capsule-photo-img');
    if (img) {
      img.addEventListener('error', () => {
        img.alt = '1999 Pune study desk memory card (offline photo fallback)';
        img.style.background = 'linear-gradient(135deg, #2d3b31 0%, #5c3d1e 100%)';
      });
    }
  }

  render();

  return {
    onRefresh: render
  };
}
