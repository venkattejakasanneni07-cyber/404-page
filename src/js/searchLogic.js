/**
 * Pure Page Finder search engine and Recycle Bin decryption logic.
 * Decoupled from DOM for deterministic unit testing.
 */

import { PAGE_FINDER_ENTRIES, RECYCLE_BIN_FILES } from './storyData.js';

export function normalizeQuery(raw) {
  return String(raw || '')
    .trim()
    .toLowerCase()
    .replace(/^\/+/, '');
}

export function runPageSearch(rawQuery) {
  const trimmed = String(rawQuery || '').trim();
  if (!trimmed) {
    return {
      ok: false,
      found: false,
      reason: 'empty',
      message: 'Please type a page name, keyword, or clue before searching.'
    };
  }

  const normalized = normalizeQuery(trimmed);

  // 1. Exact keyword match
  for (const entry of PAGE_FINDER_ENTRIES) {
    if (entry.keys.some((key) => normalizeQuery(key) === normalized)) {
      return {
        ok: true,
        found: true,
        query: trimmed,
        entry
      };
    }
  }

  // 2. Partial inclusion match (either direction for forgiving retro search)
  for (const entry of PAGE_FINDER_ENTRIES) {
    const matched = entry.keys.some((key) => {
      const k = normalizeQuery(key);
      return normalized.includes(k) || (normalized.length >= 3 && k.includes(normalized));
    });
    if (matched) {
      return {
        ok: true,
        found: true,
        query: trimmed,
        entry
      };
    }
  }

  return {
    ok: true,
    found: false,
    query: trimmed,
    message: `No local page or sector matched "${trimmed}".`,
    suggestion: 'Tip: Check Rohan’s Diary (Entry #3) or Recycle Bin browser_history.bak for the exact filename.'
  };
}

export function validateRecyclePasskey(fileId, rawInput) {
  const file = RECYCLE_BIN_FILES.find((item) => item.id === fileId);
  if (!file || !file.encrypted) {
    return {
      ok: false,
      reason: 'not-encrypted',
      message: 'This file does not require a passkey.'
    };
  }

  const code = String(rawInput || '').trim();
  if (!code) {
    return {
      ok: false,
      reason: 'empty',
      message: 'Enter the 4-digit passkey to decrypt this file.'
    };
  }

  if (code !== file.passkey) {
    return {
      ok: false,
      reason: 'mismatch',
      message: `Passkey "${code}" rejected. Hint: Check the year on the calendar in Diary Entry #4.`
    };
  }

  return {
    ok: true,
    file,
    grantsPiece: file.grantsPiece || null,
    message: 'Passkey accepted! File decrypted and Disk Piece 3 recovered.'
  };
}
