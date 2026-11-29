/**
 * Pure state management and safe localStorage persistence for Insert Disk 404.
 * Accepts an optional storage adapter for deterministic unit testing.
 */

import { DISK_PIECES } from './storyData.js';

export const STORAGE_KEY = 'insert_disk_404_progress_v1';

export function createDefaultState() {
  return {
    collectedPieces: [],
    readDiaryEntries: ['entry-1'],
    decryptedFiles: [],
    highScore: 0,
    soundEnabled: true,
    capsuleUnlocked: false
  };
}

export function sanitizeState(raw) {
  const defaults = createDefaultState();
  if (!raw || typeof raw !== 'object') {
    return defaults;
  }

  const validPieceIds = new Set(DISK_PIECES.map((piece) => piece.id));
  const collectedPieces = Array.isArray(raw.collectedPieces)
    ? [...new Set(raw.collectedPieces.filter((id) => validPieceIds.has(id)))]
    : [];

  const readDiaryEntries = Array.isArray(raw.readDiaryEntries)
    ? [...new Set(raw.readDiaryEntries.filter((id) => typeof id === 'string'))]
    : ['entry-1'];

  if (!readDiaryEntries.includes('entry-1')) {
    readDiaryEntries.unshift('entry-1');
  }

  const decryptedFiles = Array.isArray(raw.decryptedFiles)
    ? [...new Set(raw.decryptedFiles.filter((id) => typeof id === 'string'))]
    : [];

  const highScore =
    typeof raw.highScore === 'number' && Number.isFinite(raw.highScore) && raw.highScore > 0
      ? Math.floor(raw.highScore)
      : 0;

  return {
    collectedPieces,
    readDiaryEntries,
    decryptedFiles,
    highScore,
    soundEnabled:
      typeof raw.soundEnabled === 'boolean' ? raw.soundEnabled : defaults.soundEnabled,
    capsuleUnlocked: Boolean(raw.capsuleUnlocked) && collectedPieces.length === DISK_PIECES.length
  };
}

export function createProgressStore(storage = null) {
  const resolvedStorage =
    storage !== null
      ? storage
      : typeof window !== 'undefined' && window.localStorage
        ? window.localStorage
        : null;

  let state = createDefaultState();
  const listeners = new Set();

  function load() {
    if (!resolvedStorage) return state;
    try {
      const rawText = resolvedStorage.getItem(STORAGE_KEY);
      if (rawText) {
        state = sanitizeState(JSON.parse(rawText));
      }
    } catch {
      state = createDefaultState();
    }
    return state;
  }

  function persist() {
    if (!resolvedStorage) return;
    try {
      resolvedStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota / private mode failures cleanly
    }
  }

  function notify() {
    const snapshot = getState();
    listeners.forEach((fn) => fn(snapshot));
  }

  function getState() {
    return {
      ...state,
      collectedPieces: [...state.collectedPieces],
      readDiaryEntries: [...state.readDiaryEntries],
      decryptedFiles: [...state.decryptedFiles],
      totalPieces: DISK_PIECES.length,
      collectedCount: state.collectedPieces.length,
      allPiecesCollected: state.collectedPieces.length === DISK_PIECES.length
    };
  }

  function subscribe(fn) {
    listeners.add(fn);
    return () => listeners.delete(fn);
  }

  function collectPiece(pieceId) {
    const valid = DISK_PIECES.some((p) => p.id === pieceId);
    if (!valid || state.collectedPieces.includes(pieceId)) {
      return { added: false, state: getState() };
    }
    state = {
      ...state,
      collectedPieces: [...state.collectedPieces, pieceId]
    };
    persist();
    notify();
    return { added: true, state: getState() };
  }

  function markDiaryRead(entryId) {
    if (typeof entryId !== 'string' || state.readDiaryEntries.includes(entryId)) {
      return false;
    }
    state = {
      ...state,
      readDiaryEntries: [...state.readDiaryEntries, entryId]
    };
    persist();
    notify();
    return true;
  }

  function markFileDecrypted(fileId) {
    if (typeof fileId !== 'string' || state.decryptedFiles.includes(fileId)) {
      return false;
    }
    state = {
      ...state,
      decryptedFiles: [...state.decryptedFiles, fileId]
    };
    persist();
    notify();
    return true;
  }

  function updateHighScore(score) {
    const clean = Math.max(0, Math.floor(Number(score) || 0));
    if (clean <= state.highScore) {
      return false;
    }
    state = {
      ...state,
      highScore: clean
    };
    persist();
    notify();
    return true;
  }

  function setSoundEnabled(enabled) {
    const next = Boolean(enabled);
    if (next === state.soundEnabled) return;
    state = {
      ...state,
      soundEnabled: next
    };
    persist();
    notify();
  }

  function unlockCapsule() {
    if (state.collectedPieces.length < DISK_PIECES.length) {
      return false;
    }
    if (!state.capsuleUnlocked) {
      state = {
        ...state,
        capsuleUnlocked: true
      };
      persist();
      notify();
    }
    return true;
  }

  function reset() {
    state = createDefaultState();
    persist();
    notify();
    return getState();
  }

  load();

  return {
    getState,
    subscribe,
    collectPiece,
    markDiaryRead,
    markFileDecrypted,
    updateHighScore,
    setSoundEnabled,
    unlockCapsule,
    reset
  };
}
