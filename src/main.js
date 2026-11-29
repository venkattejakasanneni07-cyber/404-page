/**
 * INSERT DISK 404 — Main Application Entry (Pure Vanilla JS ES Module).
 * Complete Loop Flow:
 *   1. "/" (Main Vintage Story Page) -> change URL or visit /something
 *   2. Any non-root path (e.g. "/something") -> Stage 1: Insert Disk 404 (Boot Computer)
 *   3. Click Boot Computer -> Stage 2: Power-Cut Blackout (Catch Moving Yellow UPS Dot)
 *   4. Catch Yellow UPS Dot -> Stage 3: Cousin's Retro Desktop (Find all 3 Clues)
 *   5. All 3 Clues Found + Boot Disk 404 -> Click "Go Home / Exit" -> Loops back to "/" (Main Vintage Story Page)
 */

import { DISK_PIECES } from './js/storyData.js';
import { createProgressStore } from './js/state.js';
import { createSoundEngine } from './js/sound.js';
import { ICONS } from './js/icons.js';
import { createWindowManager } from './js/windowManager.js';
import { createUpsDotMotion } from './js/upsLogic.js';
import { normalizePathname, resolveRoute } from './js/router.js';
import { mountDiaryApp } from './js/diaryApp.js';
import { mountLetterRainApp } from './js/letterRainApp.js';
import { mountPageFinderApp } from './js/pageFinderApp.js';
import { mountRecycleBinApp } from './js/recycleBinApp.js';
import { mountDiskDriveApp } from './js/diskDriveApp.js';

function hydrateIcons() {
  const errorIconSlot = document.getElementById('error-dialog-icon');
  if (errorIconSlot) errorIconSlot.innerHTML = ICONS.warning;

  document.querySelectorAll('[data-icon]').forEach((slot) => {
    const key = slot.dataset.icon;
    if (ICONS[key]) {
      slot.innerHTML = ICONS[key];
    }
  });
}

function initApp() {
  const store = createProgressStore();
  const initial = store.getState();
  const sound = createSoundEngine(initial.soundEnabled);

  // Unlock Web Audio & laugh audio on the user's very first gesture (desktop & mobile)
  const unlockOnce = () => {
    sound.unlock();
    window.removeEventListener('pointerdown', unlockOnce);
    window.removeEventListener('keydown', unlockOnce);
  };
  window.addEventListener('pointerdown', unlockOnce, { passive: true });
  window.addEventListener('keydown', unlockOnce);

  // Stage DOM References
  const stageMain = document.getElementById('stage-main');
  const stageError = document.getElementById('stage-error');
  const stageBlackout = document.getElementById('stage-blackout');
  const stageDesktop = document.getElementById('stage-desktop');

  // Stage 0 (Vintage Main Story Page) controls
  const addressForm = document.getElementById('vintage-address-form');
  const addressInput = document.getElementById('vintage-address-input');
  const btnMainSound = document.getElementById('btn-main-sound');
  const mainRestoredBanner = document.getElementById('main-restored-banner');

  // Stage 1 (404 Error) controls
  const requestedPathEl = document.getElementById('requested-path');
  const btnBootComputer = document.getElementById('btn-boot-computer');
  const btnErrorSound = document.getElementById('btn-error-sound');
  const announcerEl = document.getElementById('sr-announcer');

  // Stage 2 (Blackout UPS) controls
  const btnUpsDot = document.getElementById('btn-ups-dot');
  const blackoutHintSub = document.getElementById('blackout-hint-sub');

  // Stage 3 (Desktop) controls
  const windowLayerEl = document.getElementById('window-layer');
  const taskbarWindowsEl = document.getElementById('taskbar-windows');
  const taskbarDiskBtn = document.getElementById('taskbar-disk-btn');
  const taskbarDiskFullEl = document.getElementById('taskbar-disk-full');
  const taskbarDiskShortEl = document.getElementById('taskbar-disk-short');
  const noteDiskProgressEl = document.getElementById('note-disk-progress');
  const desktopDiskIconEl = document.getElementById('desktop-icon-disk404');

  const btnSoundToggle = document.getElementById('btn-sound-toggle');
  const soundToggleIcon = document.getElementById('sound-toggle-icon');
  const soundToggleLabel = document.getElementById('sound-toggle-label');

  const btnStart = document.getElementById('btn-start');
  const startMenu = document.getElementById('start-menu');
  const btnBackTo404 = document.getElementById('btn-back-to-404');
  const btnResetProgress = document.getElementById('btn-reset-progress');

  const resetBackdrop = document.getElementById('reset-confirm-backdrop');
  const btnResetCancel = document.getElementById('btn-reset-cancel');
  const btnResetCancelX = document.getElementById('btn-reset-cancel-x');
  const btnResetConfirm = document.getElementById('btn-reset-confirm');

  const btnToggleNote = document.getElementById('btn-toggle-note');
  const desktopNoteBody = document.getElementById('desktop-note-body');
  const btnNoteOpenDisk = document.getElementById('btn-note-open-disk');

  const toastEl = document.getElementById('discovery-toast');
  const toastTitleEl = document.getElementById('discovery-toast-title');
  const toastDescEl = document.getElementById('discovery-toast-desc');
  const btnCloseToast = document.getElementById('btn-close-toast');
  const clockEl = document.getElementById('taskbar-clock');

  let toastTimer = null;

  // Blackout UPS Moving Yellow Dot state
  let upsRafId = null;
  let upsLastTs = 0;
  let upsMotion = null;

  hydrateIcons();

  function announce(message) {
    if (!announcerEl) return;
    announcerEl.textContent = '';
    window.requestAnimationFrame(() => {
      announcerEl.textContent = message;
    });
  }

  function showToast(title, desc) {
    if (toastTimer) {
      window.clearTimeout(toastTimer);
    }
    toastTitleEl.textContent = title;
    toastDescEl.textContent = desc;
    toastEl.hidden = false;
    toastTimer = window.setTimeout(() => {
      toastEl.hidden = true;
    }, 6500);
  }

  btnCloseToast.addEventListener('click', () => {
    sound.playClick();
    toastEl.hidden = true;
    if (toastTimer) window.clearTimeout(toastTimer);
  });

  function syncSoundUI(enabled) {
    sound.setEnabled(enabled);
    const label = enabled ? 'Sound: On' : 'Sound: Off';
    if (btnMainSound) {
      btnMainSound.textContent = label;
      btnMainSound.setAttribute('aria-pressed', String(enabled));
    }
    btnErrorSound.textContent = label;
    btnErrorSound.setAttribute('aria-pressed', String(enabled));
    soundToggleLabel.textContent = label;
    soundToggleIcon.innerHTML = enabled ? ICONS.soundOn : ICONS.soundOff;
    btnSoundToggle.setAttribute('aria-pressed', String(enabled));
  }

  function toggleSound() {
    const next = !store.getState().soundEnabled;
    store.setSoundEnabled(next);
    syncSoundUI(next);
    if (next) {
      sound.unlock();
      sound.playClick();
    }
    announce(next ? 'Retro computer sounds turned on.' : 'Retro computer sounds muted.');
  }

  if (btnMainSound) btnMainSound.addEventListener('click', toggleSound);
  btnErrorSound.addEventListener('click', toggleSound);
  btnSoundToggle.addEventListener('click', toggleSound);

  function syncProgressUI(state) {
    const progressLabel = `Disk pieces found: ${state.collectedCount}/${state.totalPieces}`;
    const shortLabel = `Disk: ${state.collectedCount}/${state.totalPieces}`;
    if (taskbarDiskFullEl) taskbarDiskFullEl.textContent = progressLabel;
    if (taskbarDiskShortEl) taskbarDiskShortEl.textContent = shortLabel;
    taskbarDiskBtn.setAttribute(
      'aria-label',
      `Disk pieces found: ${state.collectedCount} of ${state.totalPieces}. Click to open Disk 404`
    );
    noteDiskProgressEl.textContent = progressLabel;
    taskbarDiskBtn.classList.toggle('is-complete', state.allPiecesCollected);
    desktopDiskIconEl.classList.toggle('is-ready', state.allPiecesCollected);

    if (mainRestoredBanner) {
      mainRestoredBanner.hidden = !(state.allPiecesCollected && state.capsuleUnlocked);
    }

    if (state.allPiecesCollected && state.capsuleUnlocked) {
      btnNoteOpenDisk.textContent = 'Go Home / Exit';
      btnNoteOpenDisk.classList.add('win-btn-olive');
    } else if (state.allPiecesCollected) {
      btnNoteOpenDisk.textContent = 'Boot Disk 404!';
      btnNoteOpenDisk.classList.remove('win-btn-olive');
    } else {
      btnNoteOpenDisk.textContent = 'Check Disk 404';
      btnNoteOpenDisk.classList.remove('win-btn-olive');
    }
  }

  const windowManager = createWindowManager({
    layerEl: windowLayerEl,
    taskbarWindowsEl,
    sound,
    onAnnounce: announce
  });

  function handleCollectPiece(pieceId) {
    const result = store.collectPiece(pieceId);
    if (!result.added) return;

    const piece = DISK_PIECES.find((p) => p.id === pieceId);
    sound.playDiscovery();
    const count = result.state.collectedCount;
    const total = result.state.totalPieces;

    const title = piece ? `${piece.name} (${count}/${total})` : `Disk Piece Found (${count}/${total})`;
    const desc = result.state.allPiecesCollected
      ? 'All 3 Disk Pieces collected! Open Disk 404 to restore the page and unlock Go Home.'
      : piece
        ? piece.foundSummary
        : 'Progress saved to Disk 404.';

    showToast(title, desc);
    announce(`${title}. ${desc}`);
    windowManager.refreshAll();
  }

  function setVisibleStage(stageName) {
    document.body.dataset.stage = stageName;
    stageMain.hidden = stageName !== 'main';
    stageError.hidden = stageName !== 'error';
    stageBlackout.hidden = stageName !== 'blackout';
    stageDesktop.hidden = stageName !== 'desktop';
  }

  // Blackout UPS Moving Yellow Dot lifecycle
  function stopUpsDotLoop() {
    if (upsRafId !== null) {
      window.cancelAnimationFrame(upsRafId);
      upsRafId = null;
    }
    upsLastTs = 0;
  }

  function applyUpsDotPosition(pos) {
    btnUpsDot.style.transform = `translate3d(${pos.x.toFixed(1)}px, ${pos.y.toFixed(1)}px, 0)`;
  }

  function startUpsDotLoop() {
    stopUpsDotLoop();
    const rect = stageBlackout.getBoundingClientRect();
    const width = Math.max(260, rect.width || window.innerWidth);
    const height = Math.max(260, rect.height || window.innerHeight);
    const isNarrow = width < 600;

    upsMotion = createUpsDotMotion({
      width,
      height,
      margin: 42,
      speed: isNarrow ? 92 : 128,
      angle: 0.64
    });

    const reducedMotion =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    applyUpsDotPosition(upsMotion.resetCenter());
    if (reducedMotion) {
      return;
    }

    const tick = (ts) => {
      if (document.body.dataset.stage !== 'blackout') {
        stopUpsDotLoop();
        return;
      }
      if (!upsLastTs) upsLastTs = ts;
      const dt = (ts - upsLastTs) / 1000;
      upsLastTs = ts;

      const nextPos = upsMotion.step(dt);
      applyUpsDotPosition(nextPos);
      upsRafId = window.requestAnimationFrame(tick);
    };

    upsRafId = window.requestAnimationFrame(tick);
  }

  window.addEventListener('resize', () => {
    if (document.body.dataset.stage === 'blackout' && upsMotion) {
      const rect = stageBlackout.getBoundingClientRect();
      const pos = upsMotion.resize(rect.width, rect.height);
      applyUpsDotPosition(pos);
    }
  });

  // Route-Aware Stage Navigation (Runs the complete "/" <-> "/something" loop)
  function pushUrlPath(pathname) {
    try {
      if (window.location.pathname !== pathname) {
        window.history.pushState({}, '', pathname);
      }
    } catch {
      // Ignore history pushState restrictions in sandboxed environments
    }
  }

  function showMainPage({ updateUrl = true } = {}) {
    closeStartMenu();
    windowManager.closeAll();
    stopUpsDotLoop();
    if (updateUrl) {
      pushUrlPath('/');
    }
    if (addressInput) {
      addressInput.value = '/';
    }
    setVisibleStage('main');
    syncProgressUI(store.getState());
    announce('Opened the 1999 Vintage Main Story Page.');
  }

  function showErrorPage(pathname, { updateUrl = true } = {}) {
    const cleanPath = normalizePathname(pathname);
    const displayPath = cleanPath === '/' ? '/requested-page' : cleanPath;
    closeStartMenu();
    windowManager.closeAll();
    stopUpsDotLoop();
    if (updateUrl) {
      pushUrlPath(displayPath);
    }
    requestedPathEl.textContent = displayPath;
    setVisibleStage('error');
    btnBootComputer.focus();
    announce(`404: ${displayPath} does not exist. Press Boot Computer to explore.`);
  }

  function navigateToPath(rawPath, { updateUrl = true } = {}) {
    const route = resolveRoute(rawPath);
    if (route.stage === 'main') {
      showMainPage({ updateUrl });
    } else {
      showErrorPage(route.pathname, { updateUrl });
    }
  }

  function enterBlackout() {
    closeStartMenu();
    windowManager.closeAll();
    sound.unlock();
    sound.playPowerOff();
    blackoutHintSub.textContent =
      'Tap or click the moving yellow UPS light to restore power and boot the desktop.';
    setVisibleStage('blackout');
    startUpsDotLoop();
    btnUpsDot.focus();
    announce('Power cut! Click or tap the moving yellow UPS light to restore backup power.');
  }

  function enterDesktop({ playPowerSound = true } = {}) {
    stopUpsDotLoop();
    setVisibleStage('desktop');
    if (playPowerSound) {
      sound.playPowerOn();
    }
    announce(
      "Power restored. Entered my cousin's computer desktop. Find all 3 Disk Pieces to unlock Go Home."
    );
    const firstIcon = document.querySelector('.desktop-icon');
    if (firstIcon) firstIcon.focus();
  }

  function exitToMainHomePage() {
    const state = store.getState();
    if (!state.allPiecesCollected) return;
    store.unlockCapsule();
    sound.playBoot();
    showMainPage({ updateUrl: true });
    announce('All 3 disk pieces recovered! Returned safely to the vintage main page.');
  }

  function openApp(appId, openerEl = null) {
    closeStartMenu();

    const sharedDeps = {
      store,
      sound,
      onCollectPiece: handleCollectPiece,
      onOpenApp: (targetId) => openApp(targetId),
      onGoHome: exitToMainHomePage,
      onAnnounce: announce,
      isWindowFocused: () => windowManager.getActiveId() === appId
    };

    if (appId === 'diary') {
      windowManager.open('diary', (body, api) => mountDiaryApp(body, api, sharedDeps), openerEl);
    } else if (appId === 'letter-rain') {
      windowManager.open(
        'letter-rain',
        (body, api) => mountLetterRainApp(body, api, sharedDeps),
        openerEl
      );
    } else if (appId === 'page-finder') {
      windowManager.open(
        'page-finder',
        (body, api) => mountPageFinderApp(body, api, sharedDeps),
        openerEl
      );
    } else if (appId === 'recycle-bin') {
      windowManager.open(
        'recycle-bin',
        (body, api) => mountRecycleBinApp(body, api, sharedDeps),
        openerEl
      );
    } else if (appId === 'disk-404') {
      windowManager.open(
        'disk-404',
        (body, api) => mountDiskDriveApp(body, api, sharedDeps),
        openerEl
      );
    }
  }

  // Stage 0 (Vintage Main Page) — Retro Address Bar & Archive Missing Links
  if (addressForm) {
    addressForm.addEventListener('submit', (e) => {
      e.preventDefault();
      sound.unlock();
      sound.playClick();
      navigateToPath(addressInput.value, { updateUrl: true });
    });
  }

  document.querySelectorAll('[data-nav-path]').forEach((link) => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      sound.unlock();
      sound.playClick();
      navigateToPath(link.dataset.navPath, { updateUrl: true });
    });
  });

  // Sync browser Back / Forward buttons cleanly
  window.addEventListener('popstate', () => {
    navigateToPath(window.location.pathname, { updateUrl: false });
  });

  // Stage 1 -> Stage 2 (Boot Computer triggers power cut blackout!)
  btnBootComputer.addEventListener('click', () => enterBlackout());

  // Stage 2: Clicking the moving yellow UPS dot powers ON the computer; missing it plays laugh!
  btnUpsDot.addEventListener('click', (e) => {
    e.stopPropagation();
    enterDesktop({ playPowerSound: true });
  });

  stageBlackout.addEventListener('click', (e) => {
    if (e.target.closest('#btn-ups-dot')) return;
    sound.playLaugh();
    blackoutHintSub.textContent =
      'Missed in the dark! Tap or click right on the moving yellow UPS light.';
  });

  // Desktop Icons
  document.querySelectorAll('.desktop-icon[data-app]').forEach((btn) => {
    btn.addEventListener('click', () => {
      openApp(btn.dataset.app, btn);
    });
  });

  // Welcome Note Collapse & Quick Disk / Final Go Home Action
  btnToggleNote.addEventListener('click', () => {
    sound.playClick();
    const collapsed = !desktopNoteBody.hidden;
    desktopNoteBody.hidden = collapsed;
    btnToggleNote.setAttribute('aria-expanded', String(!collapsed));
    btnToggleNote.textContent = collapsed ? '+' : '—';
    btnToggleNote.setAttribute('aria-label', collapsed ? 'Expand welcome note' : 'Minimize welcome note');
  });

  btnNoteOpenDisk.addEventListener('click', () => {
    const state = store.getState();
    if (state.allPiecesCollected && state.capsuleUnlocked) {
      exitToMainHomePage();
      return;
    }
    openApp('disk-404', btnNoteOpenDisk);
  });

  taskbarDiskBtn.addEventListener('click', () => openApp('disk-404', taskbarDiskBtn));

  // Start Menu
  function openStartMenu() {
    startMenu.hidden = false;
    btnStart.setAttribute('aria-expanded', 'true');
    const firstItem = startMenu.querySelector('.start-menu-item');
    if (firstItem) firstItem.focus();
  }

  function closeStartMenu() {
    if (!startMenu.hidden) {
      startMenu.hidden = true;
      btnStart.setAttribute('aria-expanded', 'false');
    }
  }

  btnStart.addEventListener('click', (e) => {
    e.stopPropagation();
    sound.playClick();
    if (startMenu.hidden) {
      openStartMenu();
    } else {
      closeStartMenu();
    }
  });

  startMenu.querySelectorAll('[data-start-app]').forEach((btn) => {
    btn.addEventListener('click', () => openApp(btn.dataset.startApp, btnStart));
  });

  btnBackTo404.addEventListener('click', () => {
    sound.playClick();
    showErrorPage(window.location.pathname === '/' ? '/requested-page' : window.location.pathname, {
      updateUrl: true
    });
  });

  // Reset Progress Confirmation Dialog
  function openResetModal() {
    closeStartMenu();
    resetBackdrop.hidden = false;
    btnResetCancel.focus();
  }

  function closeResetModal() {
    resetBackdrop.hidden = true;
    btnStart.focus();
  }

  btnResetProgress.addEventListener('click', () => {
    sound.playClick();
    openResetModal();
  });

  btnResetCancel.addEventListener('click', () => {
    sound.playClick();
    closeResetModal();
  });

  btnResetCancelX.addEventListener('click', () => {
    sound.playClick();
    closeResetModal();
  });

  btnResetConfirm.addEventListener('click', () => {
    sound.playWindowClose();
    windowManager.closeAll();
    const fresh = store.reset();
    syncSoundUI(fresh.soundEnabled);
    toastEl.hidden = true;
    closeResetModal();
    announce('Saved computer progress has been reset.');
  });

  // Dismiss Start Menu on outside click
  document.addEventListener('click', (e) => {
    if (!startMenu.hidden && !startMenu.contains(e.target) && !btnStart.contains(e.target)) {
      closeStartMenu();
    }
  });

  // Global keyboard shortcuts
  document.addEventListener('keydown', (e) => {
    if (document.body.dataset.stage === 'error') {
      if ((e.key === 'Enter' || e.key === ' ') && document.activeElement === document.body) {
        e.preventDefault();
        enterBlackout();
      }
      return;
    }

    if (document.body.dataset.stage === 'desktop' && e.key === 'Escape') {
      if (!resetBackdrop.hidden) {
        closeResetModal();
        return;
      }
      if (!startMenu.hidden) {
        closeStartMenu();
        btnStart.focus();
        return;
      }
      const activeId = windowManager.getActiveId();
      if (activeId) {
        windowManager.close(activeId);
      }
    }
  });

  // Retro 1999 evening clock (ticks gently starting at 10:42 PM)
  let simulatedMinutes = 22 * 60 + 42;
  function updateClock() {
    const hrs24 = Math.floor(simulatedMinutes / 60) % 24;
    const mins = simulatedMinutes % 60;
    const suffix = hrs24 >= 12 ? 'PM' : 'AM';
    const hrs12 = hrs24 % 12 === 0 ? 12 : hrs24 % 12;
    clockEl.textContent = `${hrs12}:${String(mins).padStart(2, '0')} ${suffix}`;
  }
  updateClock();
  window.setInterval(() => {
    simulatedMinutes += 1;
    updateClock();
  }, 60000);

  // Sync store updates to UI
  store.subscribe((nextState) => {
    syncProgressUI(nextState);
    windowManager.refreshAll();
  });

  syncSoundUI(initial.soundEnabled);
  syncProgressUI(initial);

  // Initial route resolution ("/" -> Vintage Main Story Page, "/anything" -> Insert Disk 404)
  const params = new URLSearchParams(window.location.search);
  if (params.get('autostart') === '1') {
    enterDesktop({ playPowerSound: false });
  } else {
    navigateToPath(window.location.pathname, { updateUrl: false });
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initApp);
} else {
  initApp();
}
