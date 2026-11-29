import test from 'node:test';
import assert from 'node:assert/strict';
import { createProgressStore, STORAGE_KEY } from './state.js';
import { runPageSearch, validateRecyclePasskey } from './searchLogic.js';
import {
  createLetterRainGame,
  DISK_PIECE_SCORE_TARGET,
  GAME_DURATION_SEC,
  MAX_LIVES
} from './letterRainLogic.js';
import { createUpsDotMotion } from './upsLogic.js';
import { resolveRoute } from './router.js';

function createMemoryStorage() {
  const map = new Map();
  return {
    getItem(key) {
      return map.has(key) ? map.get(key) : null;
    },
    setItem(key, value) {
      map.set(key, String(value));
    },
    removeItem(key) {
      map.delete(key);
    }
  };
}

test('Progress store collects all 3 unique disk pieces, persists, and unlocks capsule', () => {
  const storage = createMemoryStorage();
  const store = createProgressStore(storage);

  assert.equal(store.getState().collectedCount, 0);
  assert.equal(store.unlockCapsule(), false);

  const r1 = store.collectPiece('piece-rain');
  assert.equal(r1.added, true);
  assert.equal(store.collectPiece('piece-rain').added, false); // Deduplicated
  assert.equal(store.collectPiece('unknown-id').added, false);

  store.collectPiece('piece-finder');
  store.collectPiece('piece-recycle');
  assert.equal(store.getState().collectedCount, 3);
  assert.equal(store.getState().allPiecesCollected, true);
  assert.equal(store.unlockCapsule(), true);

  // Reload from same storage to confirm persistence
  const reloaded = createProgressStore(storage);
  assert.equal(reloaded.getState().collectedCount, 3);
  assert.equal(reloaded.getState().capsuleUnlocked, true);

  // Corrupted storage falls back safely
  storage.setItem(STORAGE_KEY, '{bad-json');
  const recovered = createProgressStore(storage);
  assert.equal(recovered.getState().collectedCount, 0);
});

test('Page Finder validates empty queries, resolves terrace1999 to Disk Piece 2, and handles misses', () => {
  const emptyRes = runPageSearch('   ');
  assert.equal(emptyRes.ok, false);
  assert.equal(emptyRes.reason, 'empty');

  const hitRes = runPageSearch('/terrace1999');
  assert.equal(hitRes.ok, true);
  assert.equal(hitRes.found, true);
  assert.equal(hitRes.entry.grantsPiece, 'piece-finder');

  const partialRes = runPageSearch('monsoon');
  assert.equal(partialRes.ok, true);
  assert.equal(partialRes.found, true);

  const missRes = runPageSearch('nonexistent-xyz-999');
  assert.equal(missRes.ok, true);
  assert.equal(missRes.found, false);
});

test('Recycle Bin decryption validates passkey 1999 and grants Disk Piece 3', () => {
  const empty = validateRecyclePasskey('file-farewell', '');
  assert.equal(empty.ok, false);

  const wrong = validateRecyclePasskey('file-farewell', '2001');
  assert.equal(wrong.ok, false);
  assert.equal(wrong.reason, 'mismatch');

  const ok = validateRecyclePasskey('file-farewell', '1999');
  assert.equal(ok.ok, true);
  assert.equal(ok.grantsPiece, 'piece-recycle');
});

test('Letter Rain simulation spawns letters, scores catches, scales difficulty, handles misses and Disk Piece 1', () => {
  let seed = 0.25;
  const deterministicRng = () => {
    seed = (seed * 9301 + 49297) % 233280;
    return seed / 233280;
  };

  const game = createLetterRainGame({ width: 500, height: 280, rng: deterministicRng });
  const startSnap = game.start();
  assert.equal(startSnap.phase, 'playing');
  assert.equal(startSnap.lives, MAX_LIVES);
  assert.equal(startSnap.timeLeft, GAME_DURATION_SEC);
  assert.equal(startSnap.letters.length, 1);

  // Catch opening letter by keyboard
  const openingChar = startSnap.letters[0].char;
  const catchResult = game.catchByKey(openingChar);
  assert.equal(catchResult.hit, true);
  assert.equal(catchResult.pointsAwarded, 10);
  assert.equal(game.getSnapshot().score, 10);

  // Wrong key and empty-space tap report wrongKey/wrongTap
  const wrongKeyResult = game.catchByKey('Z');
  if (!wrongKeyResult.hit) {
    assert.equal(wrongKeyResult.wrongKey, true);
  }
  const wrongTapResult = game.catchByPoint(5, 250);
  assert.equal(wrongTapResult.hit, false);
  assert.equal(wrongTapResult.wrongTap, true);

  // Spawn an amber sector tile and catch by point -> unlocks Disk Piece 1
  const sectorTile = game.spawnLetter(true);
  sectorTile.y = 100;
  const pointResult = game.catchByPoint(sectorTile.x, sectorTile.y);
  assert.equal(pointResult.hit, true);
  assert.equal(pointResult.isSector, true);
  assert.equal(pointResult.unlockedPiece, true);
  assert.equal(game.getSnapshot().pieceEarnedThisRun, true);

  // Pause freezes time
  game.togglePause();
  const pausedTime = game.getSnapshot().timeLeft;
  game.step(0.05);
  assert.equal(game.getSnapshot().timeLeft, pausedTime);

  // Resume and let letters fall past floor until lives deplete
  game.togglePause();
  for (let i = 0; i < 6; i += 1) {
    const t = game.spawnLetter(false);
    t.y = 263;
  }
  const stepEvents = game.step(0.05);
  assert.equal(stepEvents.missed, true);
  assert.equal(stepEvents.gameOver, true);
  assert.equal(game.getSnapshot().phase, 'gameover');
  assert.equal(DISK_PIECE_SCORE_TARGET, 120);
});

test('UPS yellow dot motion stays safely inside bounds and bounces on desktop and mobile', () => {
  const dot = createUpsDotMotion({ width: 360, height: 780, margin: 42, speed: 120 });
  const initial = dot.getPosition();
  assert.ok(initial.x >= 42 && initial.x <= 360 - 42);
  assert.ok(initial.y >= 42 && initial.y <= 780 - 84);

  let moved = false;
  for (let i = 0; i < 200; i += 1) {
    const pos = dot.step(0.05);
    if (pos.x !== initial.x || pos.y !== initial.y) moved = true;
    assert.ok(pos.x >= 42 && pos.x <= 360 - 42, `x out of bounds: ${pos.x}`);
    assert.ok(pos.y >= 42 && pos.y <= 780 - 84, `y out of bounds: ${pos.y}`);
  }
  assert.equal(moved, true);

  const resized = dot.resize(1440, 900);
  assert.ok(resized.x >= 42 && resized.x <= 1440 - 42);
});

test('Router serves Vintage Main Page on / and triggers Insert Disk 404 on any /something path', () => {
  assert.deepEqual(resolveRoute('/'), { stage: 'main', pathname: '/' });
  assert.deepEqual(resolveRoute('/index.html'), { stage: 'main', pathname: '/' });
  assert.deepEqual(resolveRoute('/something'), { stage: 'error', pathname: '/something' });
  assert.deepEqual(resolveRoute('missing-chapter/'), { stage: 'error', pathname: '/missing-chapter' });
  assert.deepEqual(resolveRoute('https://example.com/lost-page?x=1'), {
    stage: 'error',
    pathname: '/lost-page'
  });
});

