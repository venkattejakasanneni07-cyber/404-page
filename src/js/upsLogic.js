/**
 * Pure bounded motion logic for the moving yellow UPS light on the power-cut screen.
 * Decoupled from DOM so bounds and bouncing are unit-testable across desktop & mobile viewports.
 */

export function createUpsDotMotion({
  width = 800,
  height = 500,
  margin = 44,
  speed = 115,
  angle = 0.62
} = {}) {
  let boundsW = Math.max(margin * 2 + 40, width);
  let boundsH = Math.max(margin * 2 + 40, height);
  let x = boundsW * 0.5;
  let y = boundsH * 0.48;
  let vx = Math.cos(angle) * speed;
  let vy = Math.sin(angle) * speed;

  function clampPosition() {
    const minX = margin;
    const maxX = Math.max(minX, boundsW - margin);
    const minY = margin;
    const maxY = Math.max(minY, boundsH - margin - 42); // Keep clear of bottom hint text
    x = Math.min(maxX, Math.max(minX, x));
    y = Math.min(maxY, Math.max(minY, y));
  }

  function resize(nextW, nextH) {
    boundsW = Math.max(margin * 2 + 40, nextW);
    boundsH = Math.max(margin * 2 + 40, nextH);
    clampPosition();
    return getPosition();
  }

  function step(rawDt) {
    const dt = Math.min(Math.max(0, rawDt), 0.05);
    const minX = margin;
    const maxX = Math.max(minX, boundsW - margin);
    const minY = margin;
    const maxY = Math.max(minY, boundsH - margin - 42);

    x += vx * dt;
    y += vy * dt;

    if (x <= minX) {
      x = minX;
      vx = Math.abs(vx);
    } else if (x >= maxX) {
      x = maxX;
      vx = -Math.abs(vx);
    }

    if (y <= minY) {
      y = minY;
      vy = Math.abs(vy);
    } else if (y >= maxY) {
      y = maxY;
      vy = -Math.abs(vy);
    }

    return getPosition();
  }

  function resetCenter() {
    x = boundsW * 0.5;
    y = boundsH * 0.45;
    clampPosition();
    return getPosition();
  }

  function getPosition() {
    return { x, y };
  }

  clampPosition();

  return {
    resize,
    step,
    resetCenter,
    getPosition
  };
}
