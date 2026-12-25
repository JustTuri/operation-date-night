/**
 * PURE MAZE COLLISION ENGINE (Zero DOM dependencies — fully unit-testable)
 * ---------------------------------------------------------------------------
 * Guarantees reliable collision detection:
 * - Out-of-canvas bounds always counts as failure.
 * - Point must lie inside at least one walkable corridor/start/finish rect.
 * - Fast mouse sweeps are sampled along the segment from prevPoint -> currPoint
 *   so players CANNOT "tunnel" across thin walls by flicking their cursor!
 */

export function isPointInRect(x, y, r) {
  return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
}

export function isPointWalkable(x, y, level, width, height) {
  if (x < 0 || y < 0 || x > width || y > height) return false;
  if (isPointInRect(x, y, level.start) || isPointInRect(x, y, level.finish)) return true;
  return level.corridors.some((rect) => isPointInRect(x, y, rect));
}

export function isPointInFinish(x, y, level) {
  return isPointInRect(x, y, level.finish);
}

export function isPointInStart(x, y, level) {
  return isPointInRect(x, y, level.start);
}

/**
 * Evaluates a cursor/pointer movement step from prevPos -> nextPos.
 * Samples intermediate points every <= 3px to prevent wall tunneling.
 * Returns: { status: 'ok' | 'hit_wall' | 'out_of_bounds' | 'win' }
 */
export function evaluateMazeStep({ prevPos, nextPos, level, width, height }) {
  if (nextPos.x < 0 || nextPos.y < 0 || nextPos.x > width || nextPos.y > height) {
    return { status: 'out_of_bounds' };
  }

  if (!prevPos) {
    if (!isPointWalkable(nextPos.x, nextPos.y, level, width, height)) {
      return { status: 'hit_wall' };
    }
    return isPointInFinish(nextPos.x, nextPos.y, level)
      ? { status: 'win' }
      : { status: 'ok' };
  }

  const dx = nextPos.x - prevPos.x;
  const dy = nextPos.y - prevPos.y;
  const dist = Math.hypot(dx, dy);
  const steps = Math.max(1, Math.ceil(dist / 3));

  for (let i = 1; i <= steps; i++) {
    const t = i / steps;
    const sx = prevPos.x + dx * t;
    const sy = prevPos.y + dy * t;
    if (!isPointWalkable(sx, sy, level, width, height)) {
      return { status: 'hit_wall' };
    }
    if (isPointInFinish(sx, sy, level)) {
      return { status: 'win' };
    }
  }

  return { status: 'ok' };
}
