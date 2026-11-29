/**
 * Feature 1: Letter Rain mini-game window (Canvas 2D + Keyboard + Touch/Click + Quick-Catch Bar).
 * Cleanly disposes animation loop, observers, and global listeners when window closes.
 */

import {
  createLetterRainGame,
  DISK_PIECE_SCORE_TARGET,
  GAME_DURATION_SEC,
  MAX_LIVES
} from './letterRainLogic.js';

export function mountLetterRainApp(
  container,
  winApi,
  { store, sound, onCollectPiece, onAnnounce, isWindowFocused }
) {
  const game = createLetterRainGame();
  let rafId = null;
  let lastTimestamp = 0;
  let lastTouchKeySignature = '';

  container.innerHTML = `
    <div class="rain-layout">
      <div class="rain-hud" aria-label="Letter Rain status">
        <div class="rain-stat">
          <span class="rain-stat-label">SCORE</span>
          <span class="rain-stat-val" id="rain-score">0</span>
        </div>
        <div class="rain-stat">
          <span class="rain-stat-label">TIME</span>
          <span class="rain-stat-val" id="rain-time">${GAME_DURATION_SEC}s</span>
        </div>
        <div class="rain-stat">
          <span class="rain-stat-label">LIVES</span>
          <span class="rain-stat-val" id="rain-lives">${MAX_LIVES}/${MAX_LIVES}</span>
        </div>
        <div class="rain-stat">
          <span class="rain-stat-label">BEST</span>
          <span class="rain-stat-val" id="rain-best">${store.getState().highScore}</span>
        </div>
      </div>

      <div class="rain-stage-wrap" id="rain-stage-wrap">
        <canvas
          class="rain-canvas"
          id="rain-canvas"
          data-testid="letter-rain-canvas"
          aria-label="Letter Rain game board. Press matching letter keys or tap falling letters."
        ></canvas>

        <div class="rain-overlay" id="rain-overlay">
          <h3 class="rain-overlay-title" id="rain-overlay-title">LETTER RAIN</h3>
          <p class="rain-overlay-text" id="rain-overlay-text">
            Type falling letters on your keyboard—or tap them directly—before they hit the floor. Score ${DISK_PIECE_SCORE_TARGET}+ points or catch the amber [DISK] letter to recover Disk Piece 1.
          </p>
          <div class="rain-overlay-stats" id="rain-overlay-stats" hidden></div>
          <div class="rain-overlay-actions">
            <button type="button" class="win-btn win-btn-primary" id="rain-start-btn">Start Game</button>
          </div>
        </div>
      </div>

      <div class="rain-touch-bar" id="rain-touch-bar" aria-label="Tap active falling letters">
        <span class="rain-touch-label">Active letters (tap or type):</span>
        <span class="rain-target-hint">Start the game to catch falling letters.</span>
      </div>

      <div class="rain-controls-row">
        <div class="rain-btn-group">
          <button type="button" class="win-btn win-btn-sm" id="rain-pause-btn" disabled>Pause</button>
          <button type="button" class="win-btn win-btn-sm" id="rain-restart-btn" disabled>Restart</button>
        </div>
        <span class="rain-target-hint mono-tabular" id="rain-level-label">Level 1 · Combo x1</span>
      </div>
    </div>
  `;

  const stageWrap = container.querySelector('#rain-stage-wrap');
  const canvas = container.querySelector('#rain-canvas');
  const ctx = canvas.getContext('2d');
  const overlayEl = container.querySelector('#rain-overlay');
  const overlayTitleEl = container.querySelector('#rain-overlay-title');
  const overlayTextEl = container.querySelector('#rain-overlay-text');
  const overlayStatsEl = container.querySelector('#rain-overlay-stats');
  const startBtn = container.querySelector('#rain-start-btn');
  const pauseBtn = container.querySelector('#rain-pause-btn');
  const restartBtn = container.querySelector('#rain-restart-btn');
  const scoreEl = container.querySelector('#rain-score');
  const timeEl = container.querySelector('#rain-time');
  const livesEl = container.querySelector('#rain-lives');
  const bestEl = container.querySelector('#rain-best');
  const levelLabelEl = container.querySelector('#rain-level-label');
  const touchBarEl = container.querySelector('#rain-touch-bar');

  let canvasWidth = 520;
  let canvasHeight = 290;

  function syncCanvasSize() {
    const rect = stageWrap.getBoundingClientRect();
    const w = Math.max(240, Math.floor(rect.width));
    const h = Math.max(180, Math.floor(rect.height));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvasWidth = w;
    canvasHeight = h;
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    game.resize(w, h);
  }

  function updateHud(snap) {
    scoreEl.textContent = String(snap.score);
    timeEl.textContent = `${snap.timeLeft}s`;
    livesEl.textContent = `${snap.lives}/${snap.maxLives}`;
    bestEl.textContent = String(Math.max(store.getState().highScore, snap.score));
    const mult = Math.min(3, 1 + Math.floor(Math.max(0, snap.combo - 1) / 4));
    levelLabelEl.textContent = `Level ${snap.level} · Combo x${mult}`;
    winApi.setStatus(
      snap.phase === 'playing'
        ? `Playing · Level ${snap.level} · Score ${snap.score}`
        : snap.phase === 'paused'
          ? 'Game paused'
          : snap.phase === 'gameover'
            ? `Game over · Final score ${snap.score}`
            : 'Ready to play Letter Rain'
    );
  }

  function renderTouchBar(snap) {
    if (snap.phase !== 'playing') {
      if (lastTouchKeySignature !== `inactive:${snap.phase}`) {
        lastTouchKeySignature = `inactive:${snap.phase}`;
        touchBarEl.innerHTML = `
          <span class="rain-touch-label">Active letters:</span>
          <span class="rain-target-hint">${
            snap.phase === 'paused'
              ? 'Paused — click Resume to continue.'
              : 'Press Start Game to play by keyboard or tap.'
          }</span>
        `;
      }
      return;
    }

    const sig = snap.letters.map((t) => `${t.id}:${t.char}:${t.isSector ? 1 : 0}`).join('|');
    if (sig === lastTouchKeySignature) return;
    lastTouchKeySignature = sig;

    if (snap.letters.length === 0) {
      touchBarEl.innerHTML = `
        <span class="rain-touch-label">Active letters:</span>
        <span class="rain-target-hint">Incoming...</span>
      `;
      return;
    }

    touchBarEl.innerHTML = `
      <span class="rain-touch-label">Tap or type:</span>
      ${snap.letters
        .map(
          (tile) => `
            <button
              type="button"
              class="rain-letter-key${tile.isSector ? ' is-sector' : ''}"
              data-catch-char="${tile.char}"
              aria-label="${tile.isSector ? `Catch amber Disk Sector letter ${tile.char}` : `Catch letter ${tile.char}`}"
            >
              ${tile.isSector ? `${tile.char} [DISK]` : tile.char}
            </button>
          `
        )
        .join('')}
    `;
  }

  function handleCatchOutcome(outcome) {
    if (!outcome.hit) {
      if (outcome.wrongKey || outcome.wrongTap) {
        sound.playLaugh();
      }
      return;
    }

    if (outcome.isSector) {
      sound.playSectorCatch();
    } else {
      sound.playCatch(outcome.combo);
    }

    const snap = game.getSnapshot();
    store.updateHighScore(snap.score);
    updateHud(snap);
    renderTouchBar(snap);

    if (outcome.unlockedPiece && !store.getState().collectedPieces.includes('piece-rain')) {
      onCollectPiece('piece-rain');
    }
  }

  function renderOverlay(snap) {
    if (snap.phase === 'playing') {
      overlayEl.hidden = true;
      pauseBtn.disabled = false;
      pauseBtn.textContent = 'Pause';
      restartBtn.disabled = false;
      return;
    }

    overlayEl.hidden = false;

    if (snap.phase === 'paused') {
      overlayTitleEl.textContent = 'GAME PAUSED';
      overlayTextEl.textContent = 'Take a sip of chai. Resume whenever you are ready.';
      overlayStatsEl.hidden = true;
      startBtn.textContent = 'Resume';
      pauseBtn.disabled = false;
      pauseBtn.textContent = 'Resume';
      restartBtn.disabled = false;
      return;
    }

    if (snap.phase === 'gameover') {
      const hasPiece = store.getState().collectedPieces.includes('piece-rain');
      overlayTitleEl.textContent = snap.endReason === 'time' ? 'SHIFT COMPLETE' : 'BUFFER OVERFLOW';
      overlayTextEl.textContent = hasPiece
        ? 'Great reflexes! Disk Piece 1 (Sector A) is safely stored on Disk 404.'
        : `Score ${DISK_PIECE_SCORE_TARGET}+ points or catch the glowing amber [DISK] tile to recover Disk Piece 1.`;
      overlayStatsEl.hidden = false;
      overlayStatsEl.innerHTML = `
        <span>Score: <strong>${snap.score}</strong></span>
        <span>Caught: <strong>${snap.caughtCount}</strong></span>
        <span>Best: <strong>${store.getState().highScore}</strong></span>
      `;
      startBtn.textContent = 'Play Again';
      pauseBtn.disabled = true;
      restartBtn.disabled = false;
      return;
    }

    // Title state
    overlayTitleEl.textContent = 'LETTER RAIN';
    overlayTextEl.textContent = `Type falling letters on your keyboard—or tap them directly—before they hit the floor. Score ${DISK_PIECE_SCORE_TARGET}+ points or catch the amber [DISK] letter to recover Disk Piece 1.`;
    overlayStatsEl.hidden = true;
    startBtn.textContent = 'Start Game';
    pauseBtn.disabled = true;
    restartBtn.disabled = true;
  }

  function drawCanvas(snap) {
    // Deep vintage CRT phosphor olive-charcoal well
    ctx.fillStyle = '#131b15';
    ctx.fillRect(0, 0, canvasWidth, canvasHeight);

    // Subtle horizontal grid lines
    ctx.strokeStyle = 'rgba(218, 206, 178, 0.06)';
    ctx.lineWidth = 1;
    for (let y = 32; y < canvasHeight; y += 32) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(canvasWidth, y);
      ctx.stroke();
    }

    // Bottom danger floor line
    const floorY = canvasHeight - 16;
    ctx.fillStyle = snap.missFlash > 0 ? 'rgba(186, 66, 56, 0.45)' : 'rgba(168, 95, 16, 0.35)';
    ctx.fillRect(0, floorY, canvasWidth, 16);
    ctx.strokeStyle = snap.missFlash > 0 ? '#e06458' : '#b8762a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, floorY);
    ctx.lineTo(canvasWidth, floorY);
    ctx.stroke();

    // Subtle hit feedback tint
    if (snap.hitFlash > 0) {
      ctx.fillStyle = `rgba(143, 209, 139, ${snap.hitFlash * 0.45})`;
      ctx.fillRect(0, 0, canvasWidth, canvasHeight);
    }

    // Falling letter tiles
    for (let i = 0; i < snap.letters.length; i += 1) {
      const tile = snap.letters[i];
      const box = tile.radius * 2;
      const left = Math.round(tile.x - tile.radius);
      const top = Math.round(tile.y - tile.radius);

      // Shadow
      ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
      ctx.fillRect(left + 3, top + 3, box, box);

      // Tile body
      ctx.fillStyle = tile.isSector ? '#c9821e' : '#e7e0d0';
      ctx.fillRect(left, top, box, box);

      // 3D retro bevel
      ctx.strokeStyle = tile.isSector ? '#f7d58b' : '#fffaf0';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(left, top + box);
      ctx.lineTo(left, top);
      ctx.lineTo(left + box, top);
      ctx.stroke();

      ctx.strokeStyle = tile.isSector ? '#6b3f04' : '#696254';
      ctx.beginPath();
      ctx.moveTo(left + box, top);
      ctx.lineTo(left + box, top + box);
      ctx.lineTo(left, top + box);
      ctx.stroke();

      // Character glyph
      ctx.fillStyle = tile.isSector ? '#fffaf0' : '#1b1814';
      ctx.font = '700 18px "IBM Plex Mono", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(tile.char, tile.x, tile.isSector ? tile.y - 4 : tile.y + 1);

      if (tile.isSector) {
        ctx.fillStyle = '#fff3d1';
        ctx.font = '700 8px "IBM Plex Mono", monospace';
        ctx.fillText('DISK', tile.x, tile.y + 12);
      }
    }

    // Pooled hit/miss particles
    for (let i = 0; i < snap.particles.length; i += 1) {
      const p = snap.particles[i];
      if (!p.active) continue;
      const alpha = Math.max(0, p.life / p.maxLife);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = p.color;
      ctx.fillRect(p.x - 2, p.y - 2, 5, 5);
    }
    ctx.globalAlpha = 1;
  }

  function startRun() {
    sound.playClick();
    const snap = game.start();
    updateHud(snap);
    renderOverlay(snap);
    renderTouchBar(snap);
    onAnnounce('Letter Rain started. Type or tap falling letters.');
  }

  function handlePauseToggle() {
    sound.playClick();
    game.togglePause();
    const snap = game.getSnapshot();
    updateHud(snap);
    renderOverlay(snap);
    renderTouchBar(snap);
  }

  startBtn.addEventListener('click', () => {
    const snap = game.getSnapshot();
    if (snap.phase === 'paused') {
      handlePauseToggle();
    } else {
      startRun();
    }
  });

  pauseBtn.addEventListener('click', handlePauseToggle);
  restartBtn.addEventListener('click', startRun);

  touchBarEl.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-catch-char]');
    if (!btn) return;
    handleCatchOutcome(game.catchByKey(btn.dataset.catchChar));
  });

  canvas.addEventListener('pointerdown', (e) => {
    const snap = game.getSnapshot();
    if (snap.phase !== 'playing') return;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    handleCatchOutcome(game.catchByPoint(x, y));
  });

  function onKeyDown(e) {
    if (!isWindowFocused()) return;
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const tag = document.activeElement?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA') return;

    const snap = game.getSnapshot();
    if (snap.phase === 'playing' && /^[a-zA-Z]$/.test(e.key)) {
      e.preventDefault();
      handleCatchOutcome(game.catchByKey(e.key));
    }
  }

  window.addEventListener('keydown', onKeyDown);

  const resizeObserver = new ResizeObserver(() => {
    syncCanvasSize();
    drawCanvas(game.getSnapshot());
  });
  resizeObserver.observe(stageWrap);

  function loop(ts) {
    if (!lastTimestamp) lastTimestamp = ts;
    const rawDt = (ts - lastTimestamp) / 1000;
    lastTimestamp = ts;

    const alreadyHasPiece = store.getState().collectedPieces.includes('piece-rain');
    const events = game.step(rawDt, { alreadyHasPiece });
    const snap = game.getSnapshot();

    if (events.missed) {
      sound.playLaugh();
    }
    if (events.spawnedSector) {
      onAnnounce('An amber Disk Sector letter is falling! Catch it to recover Disk Piece 1.');
    }
    if (events.gameOver) {
      store.updateHighScore(snap.score);
      sound.playError();
      renderOverlay(snap);
      onAnnounce(`Letter Rain finished. Final score: ${snap.score}.`);
    }

    updateHud(snap);
    renderTouchBar(snap);
    drawCanvas(snap);

    rafId = window.requestAnimationFrame(loop);
  }

  syncCanvasSize();
  updateHud(game.getSnapshot());
  renderOverlay(game.getSnapshot());
  drawCanvas(game.getSnapshot());
  rafId = window.requestAnimationFrame(loop);

  return {
    onRefresh() {
      bestEl.textContent = String(store.getState().highScore);
    },
    cleanup() {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
      resizeObserver.disconnect();
      window.removeEventListener('keydown', onKeyDown);
    }
  };
}
