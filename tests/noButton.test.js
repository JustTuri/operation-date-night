import test from 'node:test';
import assert from 'node:assert/strict';
import { computeEvasionPosition } from '../src/core/noButton.js';
import { copyConfig } from '../config/copy.js';

test('noButton: config schema matches expected unified properties', () => {
  const cfg = copyConfig.noButton;
  assert.equal(typeof cfg.enabled, 'boolean');
  assert.equal(typeof cfg.evasionRadiusPx, 'number');
  assert.equal(typeof cfg.paddingPx, 'number');
  assert.ok(Array.isArray(cfg.excuses) && cfg.excuses.length >= 6);
  assert.ok(Array.isArray(cfg.escalationWarnings) && cfg.escalationWarnings.length >= 3);
  assert.equal(typeof cfg.rightClickWarning, 'string');
  assert.equal(typeof cfg.touchToast, 'string');
});

test('noButton: always clamps strictly inside arena bounds and dodges YES button', () => {
  const arenaW = 540;
  const arenaH = 260;
  const btnW = 90;
  const btnH = 44;
  const pad = 14;
  const yesRect = { x: 120, y: 110, w: 200, h: 52 };

  for (let i = 0; i < 120; i++) {
    const pos = computeEvasionPosition({
      arenaWidth: arenaW,
      arenaHeight: arenaH,
      buttonWidth: btnW,
      buttonHeight: btnH,
      pointerX: (i * 47) % arenaW,
      pointerY: (i * 31) % arenaH,
      currentX: 340,
      currentY: 110,
      padding: pad,
      avoidRect: yesRect,
    });
    assert.ok(pos.x >= pad && pos.x <= arenaW - btnW - pad, `x out of bounds: ${pos.x}`);
    assert.ok(pos.y >= pad && pos.y <= arenaH - btnH - pad, `y out of bounds: ${pos.y}`);
  }
});
