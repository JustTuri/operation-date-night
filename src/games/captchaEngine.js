/**
 * PURE CAPTCHA ENGINE (Zero DOM dependencies)
 * ---------------------------------------------------------------------------
 * Handles memory-grid selection validation, the intentional first-attempt
 * recalibration gag, and slider tolerance checking.
 */

export function evaluateGridCaptcha({ tiles, selectedIds, attemptCount, triggerFirstAttemptRecalibration }) {
  const expectedIds = tiles.filter((t) => t.isTarget).map((t) => t.id).sort();
  const actualIds = [...new Set(selectedIds)].sort();

  const matches =
    expectedIds.length === actualIds.length &&
    expectedIds.every((id, i) => id === actualIds[i]);

  if (!matches) {
    return { ok: false, reason: 'mismatch' };
  }

  if (triggerFirstAttemptRecalibration && attemptCount === 0) {
    return { ok: false, reason: 'recalibrate' };
  }

  return { ok: true, reason: 'verified' };
}

export function evaluateSliderCaptcha(value, min = 76, max = 88) {
  const v = Number(value);
  return Number.isFinite(v) && v >= min && v <= max;
}

/**
 * Returns a new shuffled copy of tiles (Fisher-Yates). Guarantees order changes
 * when length > 1 so a reshuffle always looks visibly scrambled!
 */
export function shuffleTiles(tiles, randomFn = Math.random) {
  const copy = [...tiles];
  if (copy.length <= 1) return copy;

  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(randomFn() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }

  // Ensure it actually changed position from original order
  const unchanged = copy.every((t, idx) => t.id === tiles[idx].id);
  if (unchanged) {
    [copy[0], copy[1]] = [copy[1], copy[0]];
  }
  return copy;
}
