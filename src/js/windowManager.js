/**
 * Retro desktop window manager: opens, focuses, drags (desktop), closes,
 * syncs taskbar buttons, and restores keyboard focus cleanly.
 */

import { ICONS } from './icons.js';

const WINDOW_PRESETS = {
  diary: {
    title: 'Diary.txt — Rohan Sharma (Oct 1999)',
    shortTitle: 'Diary',
    icon: 'diary',
    width: 600,
    height: 510,
    x: 278,
    y: 34
  },
  'letter-rain': {
    title: 'Letter Rain — Typing Arcade',
    shortTitle: 'Letter Rain',
    icon: 'letter-rain',
    width: 610,
    height: 580,
    x: 286,
    y: 22
  },
  'page-finder': {
    title: 'Page Finder — Missing Page Search',
    shortTitle: 'Page Finder',
    icon: 'page-finder',
    width: 580,
    height: 500,
    x: 294,
    y: 44
  },
  'recycle-bin': {
    title: 'Recycle Bin — Deleted Files',
    shortTitle: 'Recycle Bin',
    icon: 'recycle-bin',
    width: 620,
    height: 525,
    x: 278,
    y: 36
  },
  'disk-404': {
    title: 'Drive A: Insert Disk 404',
    shortTitle: 'Disk 404',
    icon: 'disk-404',
    width: 620,
    height: 560,
    x: 282,
    y: 28
  }
};

export function createWindowManager({
  layerEl,
  taskbarWindowsEl,
  sound,
  onAnnounce
}) {
  const openWindows = new Map();
  let topZ = 30;
  let activeId = null;

  function renderTaskbar() {
    taskbarWindowsEl.innerHTML = '';
    openWindows.forEach((record, appId) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `taskbar-win-btn${activeId === appId ? ' is-active' : ''}`;
      btn.textContent = record.preset.shortTitle;
      btn.setAttribute('aria-label', `Focus ${record.preset.shortTitle} window`);
      btn.addEventListener('click', () => {
        sound.playClick();
        focus(appId);
      });
      taskbarWindowsEl.appendChild(btn);
    });
  }

  function focus(appId) {
    const record = openWindows.get(appId);
    if (!record) return;
    topZ += 1;
    activeId = appId;
    openWindows.forEach((item, id) => {
      item.el.classList.toggle('is-focused', id === appId);
    });
    record.el.style.zIndex = String(topZ);
    renderTaskbar();
  }

  function close(appId) {
    const record = openWindows.get(appId);
    if (!record) return;
    if (typeof record.cleanup === 'function') {
      record.cleanup();
    }
    record.el.remove();
    openWindows.delete(appId);
    sound.playWindowClose();

    // Activate next highest window if any
    if (activeId === appId) {
      let nextId = null;
      let highest = -1;
      openWindows.forEach((item, id) => {
        const z = Number(item.el.style.zIndex) || 0;
        if (z > highest) {
          highest = z;
          nextId = id;
        }
      });
      activeId = nextId;
      if (nextId) {
        focus(nextId);
      } else {
        renderTaskbar();
        if (record.openerEl && typeof record.openerEl.focus === 'function') {
          record.openerEl.focus();
        }
      }
    } else {
      renderTaskbar();
    }
    onAnnounce(`${record.preset.shortTitle} window closed.`);
  }

  function closeAll() {
    Array.from(openWindows.keys()).forEach((appId) => close(appId));
  }

  function wireDrag(winEl, titlebarEl) {
    let dragging = false;
    let startX = 0;
    let startY = 0;
    let origLeft = 0;
    let origTop = 0;

    titlebarEl.addEventListener('pointerdown', (e) => {
      if (window.innerWidth < 860) return;
      if (e.target.closest('button')) return;
      dragging = true;
      startX = e.clientX;
      startY = e.clientY;
      origLeft = winEl.offsetLeft;
      origTop = winEl.offsetTop;
      titlebarEl.setPointerCapture(e.pointerId);
    });

    titlebarEl.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      const bounds = layerEl.getBoundingClientRect();
      const maxLeft = Math.max(8, bounds.width - winEl.offsetWidth - 8);
      const maxTop = Math.max(8, bounds.height - winEl.offsetHeight - 8);
      const nextLeft = Math.min(maxLeft, Math.max(8, origLeft + (e.clientX - startX)));
      const nextTop = Math.min(maxTop, Math.max(8, origTop + (e.clientY - startY)));
      winEl.style.left = `${nextLeft}px`;
      winEl.style.top = `${nextTop}px`;
    });

    const endDrag = () => {
      dragging = false;
    };
    titlebarEl.addEventListener('pointerup', endDrag);
    titlebarEl.addEventListener('pointercancel', endDrag);
  }

  function open(appId, mountFn, openerEl = null) {
    if (openWindows.has(appId)) {
      focus(appId);
      const existing = openWindows.get(appId);
      if (typeof existing.onRefresh === 'function') {
        existing.onRefresh();
      }
      return existing;
    }

    const preset = WINDOW_PRESETS[appId];
    if (!preset) return null;

    // On narrow viewports, keep only one window open at a time for clean mobile UX
    if (window.innerWidth < 860 && openWindows.size > 0) {
      closeAll();
    }

    const winEl = document.createElement('section');
    winEl.className = 'retro-window';
    winEl.setAttribute('role', 'dialog');
    winEl.setAttribute('aria-label', preset.title);
    winEl.dataset.windowId = appId;

    // Compute safe clamped desktop initial position
    const bounds = layerEl.getBoundingClientRect();
    const width = Math.min(preset.width, Math.max(300, bounds.width - 28));
    const height = Math.min(preset.height, Math.max(320, bounds.height - 28));
    const cascade = (openWindows.size % 4) * 22;
    const maxLeft = Math.max(12, bounds.width - width - 12);
    const maxTop = Math.max(12, bounds.height - height - 12);
    const left = Math.min(maxLeft, Math.max(12, preset.x + cascade));
    const top = Math.min(maxTop, Math.max(12, preset.y + cascade));

    winEl.style.width = `${width}px`;
    winEl.style.height = `${height}px`;
    winEl.style.left = `${left}px`;
    winEl.style.top = `${top}px`;

    winEl.innerHTML = `
      <div class="win-titlebar">
        <div class="win-titlebar-left">
          <span class="win-title-icon" aria-hidden="true">${ICONS[preset.icon] || ''}</span>
          <h2 class="win-title-text" style="margin:0;">${preset.title}</h2>
        </div>
        <button
          type="button"
          class="win-close-btn"
          aria-label="Close ${preset.shortTitle}"
        >×</button>
      </div>
      <div class="win-body"></div>
      <div class="win-statusbar">
        <span class="win-status-left">Ready</span>
        <span class="win-status-right">Esc to close</span>
      </div>
    `;

    const titlebarEl = winEl.querySelector('.win-titlebar');
    const closeBtn = winEl.querySelector('.win-close-btn');
    const bodyEl = winEl.querySelector('.win-body');
    const statusLeftEl = winEl.querySelector('.win-status-left');

    winEl.addEventListener('pointerdown', () => focus(appId));
    closeBtn.addEventListener('click', () => close(appId));
    wireDrag(winEl, titlebarEl);

    layerEl.appendChild(winEl);

    const api = {
      setStatus(text) {
        statusLeftEl.textContent = text;
      },
      close: () => close(appId)
    };

    const hooks = mountFn(bodyEl, api) || {};

    const record = {
      appId,
      preset,
      el: winEl,
      openerEl,
      cleanup: hooks.cleanup || null,
      onRefresh: hooks.onRefresh || null
    };
    openWindows.set(appId, record);

    sound.playWindowOpen();
    focus(appId);
    onAnnounce(`${preset.shortTitle} window opened.`);

    // Move focus gently inside newly opened window for keyboard users
    const firstFocusable = bodyEl.querySelector(
      'input:not([disabled]), button:not([disabled]), [tabindex="0"]'
    );
    if (firstFocusable) {
      firstFocusable.focus();
    } else {
      closeBtn.focus();
    }

    return record;
  }

  function refreshAll() {
    openWindows.forEach((record) => {
      if (typeof record.onRefresh === 'function') {
        record.onRefresh();
      }
    });
  }

  function getActiveId() {
    return activeId;
  }

  return {
    open,
    close,
    closeAll,
    focus,
    refreshAll,
    getActiveId
  };
}
