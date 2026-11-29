/**
 * Pure simulation engine for the Letter Rain mini-game.
 * Completely DOM-free so rules, scoring, difficulty, and Disk Piece 1 unlock
 * can be verified deterministically with node:test.
 */

export const GAME_DURATION_SEC = 45;
export const MAX_LIVES = 5;
export const DISK_PIECE_SCORE_TARGET = 120;

const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ'; // Omits easily confused I/O on retro pixel font

export function createLetterRainGame({ width = 520, height = 290, rng = Math.random } = {}) {
  const particlePool = Array.from({ length: 48 }, () => ({
    active: false,
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    life: 0,
    maxLife: 0.4,
    color: '#e6b24c'
  }));
  let particleCursor = 0;

  const state = {
    phase: 'title', // 'title' | 'playing' | 'paused' | 'gameover'
    width,
    height,
    score: 0,
    combo: 0,
    bestCombo: 0,
    caughtCount: 0,
    missedCount: 0,
    lives: MAX_LIVES,
    timeLeft: GAME_DURATION_SEC,
    elapsed: 0,
    level: 1,
    spawnTimer: 0.3,
    nextId: 1,
    letters: [],
    sectorSpawned: false,
    pieceEarnedThisRun: false,
    hitFlash: 0,
    missFlash: 0,
    endReason: null // 'time' | 'lives'
  };

  function resize(newWidth, newHeight) {
    state.width = Math.max(240, newWidth);
    state.height = Math.max(180, newHeight);
    state.letters.forEach((tile) => {
      tile.x = Math.min(Math.max(28, tile.x), state.width - 28);
    });
  }

  function spawnParticles(x, y, color, count = 8) {
    for (let i = 0; i < count; i += 1) {
      const p = particlePool[particleCursor];
      particleCursor = (particleCursor + 1) % particlePool.length;
      const angle = (Math.PI * 2 * i) / count + rng() * 0.4;
      const speed = 45 + rng() * 85;
      p.active = true;
      p.x = x;
      p.y = y;
      p.vx = Math.cos(angle) * speed;
      p.vy = Math.sin(angle) * speed - 18;
      p.life = 0.35 + rng() * 0.15;
      p.maxLife = p.life;
      p.color = color;
    }
  }

  function getDifficultyParams(elapsedSec) {
    const level = Math.min(5, 1 + Math.floor(elapsedSec / 9));
    const spawnInterval = Math.max(0.62, 1.32 - (level - 1) * 0.16);
    const minSpeed = 48 + (level - 1) * 14;
    const maxSpeed = 72 + (level - 1) * 18;
    const maxActive = Math.min(6, 3 + Math.floor(level / 2));
    return { level, spawnInterval, minSpeed, maxSpeed, maxActive };
  }

  function pickUniqueChar() {
    const activeChars = new Set(state.letters.map((item) => item.char));
    for (let attempt = 0; attempt < 20; attempt += 1) {
      const candidate = ALPHABET[Math.floor(rng() * ALPHABET.length)];
      if (!activeChars.has(candidate)) {
        return candidate;
      }
    }
    return ALPHABET[Math.floor(rng() * ALPHABET.length)];
  }

  function spawnLetter(forceSector = false) {
    const { minSpeed, maxSpeed } = getDifficultyParams(state.elapsed);
    const char = pickUniqueChar();
    const margin = 34;
    const usableW = Math.max(40, state.width - margin * 2);

    // Choose X avoiding direct overlap with very recent spawns
    let x = margin + rng() * usableW;
    for (let tries = 0; tries < 6; tries += 1) {
      const candidate = margin + rng() * usableW;
      const tooClose = state.letters.some((t) => t.y < 70 && Math.abs(t.x - candidate) < 42);
      if (!tooClose) {
        x = candidate;
        break;
      }
    }

    const isSector = forceSector;
    const speed = isSector
      ? Math.max(46, minSpeed * 0.85)
      : minSpeed + rng() * (maxSpeed - minSpeed);

    const tile = {
      id: state.nextId++,
      char,
      x,
      y: -18,
      radius: isSector ? 22 : 19,
      speed,
      isSector
    };
    state.letters.push(tile);
    return tile;
  }

  function start() {
    state.phase = 'playing';
    state.score = 0;
    state.combo = 0;
    state.bestCombo = 0;
    state.caughtCount = 0;
    state.missedCount = 0;
    state.lives = MAX_LIVES;
    state.timeLeft = GAME_DURATION_SEC;
    state.elapsed = 0;
    state.level = 1;
    state.spawnTimer = 0.85;
    state.letters = [];
    state.sectorSpawned = false;
    state.pieceEarnedThisRun = false;
    state.hitFlash = 0;
    state.missFlash = 0;
    state.endReason = null;
    particlePool.forEach((p) => {
      p.active = false;
    });
    // Spawn one welcoming opening letter so screen is immediately alive
    spawnLetter(false);
    return getSnapshot();
  }

  function togglePause() {
    if (state.phase === 'playing') {
      state.phase = 'paused';
    } else if (state.phase === 'paused') {
      state.phase = 'playing';
    }
    return state.phase;
  }

  function step(rawDt, { alreadyHasPiece = false } = {}) {
    const dt = Math.min(Math.max(0, rawDt), 0.05);
    const events = {
      missed: false,
      gameOver: false,
      spawnedSector: false
    };

    // Decay flashes and particles even during brief pause transitions
    if (state.hitFlash > 0) state.hitFlash = Math.max(0, state.hitFlash - dt);
    if (state.missFlash > 0) state.missFlash = Math.max(0, state.missFlash - dt);

    for (let i = 0; i < particlePool.length; i += 1) {
      const p = particlePool[i];
      if (!p.active) continue;
      p.life -= dt;
      if (p.life <= 0) {
        p.active = false;
      } else {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += 180 * dt;
      }
    }

    if (state.phase !== 'playing') {
      return events;
    }

    state.elapsed += dt;
    state.timeLeft = Math.max(0, GAME_DURATION_SEC - state.elapsed);

    const diff = getDifficultyParams(state.elapsed);
    state.level = diff.level;

    // Spawn logic
    state.spawnTimer -= dt;
    if (state.spawnTimer <= 0 && state.letters.length < diff.maxActive) {
      const shouldSpawnSector =
        !alreadyHasPiece &&
        !state.sectorSpawned &&
        (state.score >= 40 || state.elapsed >= 12);

      if (shouldSpawnSector) {
        state.sectorSpawned = true;
        spawnLetter(true);
        events.spawnedSector = true;
      } else {
        spawnLetter(false);
      }
      state.spawnTimer = diff.spawnInterval;
    }

    // Move active letters
    const floorY = state.height - 16;
    const survivors = [];
    for (let i = 0; i < state.letters.length; i += 1) {
      const tile = state.letters[i];
      tile.y += tile.speed * dt;
      if (tile.y >= floorY) {
        // Missed letter
        state.missedCount += 1;
        state.combo = 0;
        state.lives = Math.max(0, state.lives - 1);
        state.missFlash = 0.25;
        events.missed = true;
        spawnParticles(tile.x, floorY, '#c94c42', 6);
        if (tile.isSector && !state.pieceEarnedThisRun) {
          // Allow another sector tile later if missed
          state.sectorSpawned = false;
        }
      } else {
        survivors.push(tile);
      }
    }
    state.letters = survivors;

    if (state.lives <= 0) {
      state.phase = 'gameover';
      state.endReason = 'lives';
      events.gameOver = true;
    } else if (state.timeLeft <= 0) {
      state.phase = 'gameover';
      state.endReason = 'time';
      events.gameOver = true;
    }

    return events;
  }

  function consumeTileAtIndex(idx) {
    const [tile] = state.letters.splice(idx, 1);
    state.caughtCount += 1;
    state.combo += 1;
    state.bestCombo = Math.max(state.bestCombo, state.combo);

    const multiplier = Math.min(3, 1 + Math.floor((state.combo - 1) / 4));
    const basePoints = tile.isSector ? 35 : 10;
    const pointsAwarded = basePoints * multiplier;
    state.score += pointsAwarded;
    state.hitFlash = 0.14;

    spawnParticles(tile.x, tile.y, tile.isSector ? '#e6b24c' : '#8fd18b', tile.isSector ? 14 : 8);

    let unlockedPiece = false;
    if (!state.pieceEarnedThisRun && (tile.isSector || state.score >= DISK_PIECE_SCORE_TARGET)) {
      state.pieceEarnedThisRun = true;
      unlockedPiece = true;
    }

    return {
      hit: true,
      tile,
      pointsAwarded,
      combo: state.combo,
      isSector: tile.isSector,
      unlockedPiece
    };
  }

  function catchByKey(rawChar) {
    if (state.phase !== 'playing') {
      return { hit: false };
    }
    const target = String(rawChar || '').trim().toUpperCase();
    if (!/^[A-Z]$/.test(target)) {
      return { hit: false };
    }

    // Match the lowest (most urgent) falling letter with this character
    let bestIdx = -1;
    let lowestY = -Infinity;
    for (let i = 0; i < state.letters.length; i += 1) {
      const tile = state.letters[i];
      if (tile.char === target && tile.y > lowestY) {
        lowestY = tile.y;
        bestIdx = i;
      }
    }

    if (bestIdx === -1) {
      state.combo = 0;
      return { hit: false, wrongKey: true };
    }

    return consumeTileAtIndex(bestIdx);
  }

  function catchByPoint(x, y) {
    if (state.phase !== 'playing') {
      return { hit: false };
    }

    let bestIdx = -1;
    let bestDist = Infinity;
    for (let i = 0; i < state.letters.length; i += 1) {
      const tile = state.letters[i];
      const dx = tile.x - x;
      const dy = tile.y - y;
      const dist = Math.hypot(dx, dy);
      const hitRadius = tile.radius + 16; // Generous tap/click radius
      if (dist <= hitRadius && dist < bestDist) {
        bestDist = dist;
        bestIdx = i;
      }
    }

    if (bestIdx === -1) {
      state.combo = 0;
      return { hit: false, wrongTap: true };
    }

    return consumeTileAtIndex(bestIdx);
  }

  function getSnapshot() {
    return {
      phase: state.phase,
      score: state.score,
      combo: state.combo,
      bestCombo: state.bestCombo,
      caughtCount: state.caughtCount,
      missedCount: state.missedCount,
      lives: state.lives,
      maxLives: MAX_LIVES,
      timeLeft: Math.ceil(state.timeLeft),
      level: state.level,
      letters: state.letters,
      particles: particlePool,
      hitFlash: state.hitFlash,
      missFlash: state.missFlash,
      pieceEarnedThisRun: state.pieceEarnedThisRun,
      endReason: state.endReason
    };
  }

  return {
    resize,
    start,
    togglePause,
    step,
    catchByKey,
    catchByPoint,
    spawnLetter,
    getSnapshot
  };
}
