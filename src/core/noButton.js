/**
 * EVASIVE NO BUTTON ENGINE
 * ---------------------------------------------------------------------------
 * Pure position math is exported separately so automated tests can prove:
 * 1. The button ALWAYS remains strictly clamped inside its arena bounds.
 * 2. It actively moves away from the cursor (and away from the YES button!).
 * 3. Every property name matches config.copy.noButton (no mismatch bugs!).
 */

export function computeEvasionPosition({
  arenaWidth,
  arenaHeight,
  buttonWidth,
  buttonHeight,
  pointerX,
  pointerY,
  currentX,
  currentY,
  padding = 14,
  avoidRect = null,
  randomFn = Math.random,
}) {
  const minX = padding;
  const maxX = Math.max(minX, arenaWidth - buttonWidth - padding);
  const minY = padding;
  const maxY = Math.max(minY, arenaHeight - buttonHeight - padding);

  const clamp = (val, lo, hi) => Math.min(Math.max(val, lo), hi);

  let bestX = minX;
  let bestY = minY;
  let bestScore = -1;

  // Try 18 candidate spots and pick the one furthest from pointer (and current spot)
  for (let i = 0; i < 18; i++) {
    const cx = minX + randomFn() * (maxX - minX);
    const cy = minY + randomFn() * (maxY - minY);
    const centerX = cx + buttonWidth / 2;
    const centerY = cy + buttonHeight / 2;

    if (avoidRect) {
      const overlapsYes =
        cx < avoidRect.x + avoidRect.w + 10 &&
        cx + buttonWidth + 10 > avoidRect.x &&
        cy < avoidRect.y + avoidRect.h + 10 &&
        cy + buttonHeight + 10 > avoidRect.y;
      if (overlapsYes) continue;
    }

    const dPointer = Math.hypot(centerX - pointerX, centerY - pointerY);
    const dCurrent = Math.hypot(cx - currentX, cy - currentY);
    const score = dPointer * 1.4 + dCurrent * 0.6;

    if (score > bestScore) {
      bestScore = score;
      bestX = cx;
      bestY = cy;
    }
  }

  return {
    x: Math.round(clamp(bestX, minX, maxX)),
    y: Math.round(clamp(bestY, minY, maxY)),
  };
}

/**
 * Binds full evasive behavior to a DOM button inside an arena container.
 */
export function attachEvasiveNoButton({
  button,
  arena,
  yesButton,
  config,
  onEvade,
  onRightClick,
  onTouchEvade,
}) {
  if (!button || !arena || !config?.enabled) return () => {};

  let attempts = 0;
  let lastEvadeAt = 0;

  const moveAway = (clientX, clientY, source) => {
    const now = Date.now();
    // Prevent ultra-rapid double-triggers on the same micro-movement
    if (now - lastEvadeAt < 110) return;
    lastEvadeAt = now;

    attempts += 1;

    const arenaRect = arena.getBoundingClientRect();
    const btnRect = button.getBoundingClientRect();
    const yesRect = yesButton ? yesButton.getBoundingClientRect() : null;

    const avoidRect = yesRect
      ? {
          x: yesRect.left - arenaRect.left,
          y: yesRect.top - arenaRect.top,
          w: yesRect.width,
          h: yesRect.height,
        }
      : null;

    const currentX = btnRect.left - arenaRect.left;
    const currentY = btnRect.top - arenaRect.top;
    const pointerX = clientX != null ? clientX - arenaRect.left : currentX + btnRect.width / 2;
    const pointerY = clientY != null ? clientY - arenaRect.top : currentY + btnRect.height / 2;

    const next = computeEvasionPosition({
      arenaWidth: arenaRect.width,
      arenaHeight: arenaRect.height,
      buttonWidth: btnRect.width,
      buttonHeight: btnRect.height,
      pointerX,
      pointerY,
      currentX,
      currentY,
      padding: config.paddingPx ?? 14,
      avoidRect,
    });

    button.classList.add('is-floating');
    button.style.left = `${next.x}px`;
    button.style.top = `${next.y}px`;

    const excuse = config.excuses[(attempts - 1) % config.excuses.length];
    onEvade?.({ attempts, excuse, source });
  };

  const handlePointerMove = (e) => {
    if (e.pointerType === 'touch') return;
    const rect = button.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const dist = Math.hypot(e.clientX - cx, e.clientY - cy);
    if (dist < (config.evasionRadiusPx ?? 72)) {
      moveAway(e.clientX, e.clientY, 'proximity');
    }
  };

  const handlePointerEnter = (e) => {
    if (e.pointerType === 'touch') return;
    moveAway(e.clientX, e.clientY, 'hover');
  };

  const handlePointerDown = (e) => {
    if (e.button === 2) return; // Handled by contextmenu
    e.preventDefault();
    if (e.pointerType === 'touch') {
      moveAway(e.clientX, e.clientY, 'touch');
      onTouchEvade?.({ attempts, message: config.touchToast });
    } else {
      moveAway(e.clientX, e.clientY, 'click');
    }
  };

  const handleClick = (e) => {
    e.preventDefault();
    moveAway(e.clientX, e.clientY, 'click');
  };

  const handleContextMenu = (e) => {
    e.preventDefault();
    onRightClick?.({ message: config.rightClickWarning });
    moveAway(e.clientX, e.clientY, 'right-click');
  };

  const handleFocus = () => {
    // Playfully nudge on keyboard focus, but keep readable excuse
    moveAway(null, null, 'focus');
    yesButton?.focus?.();
  };

  arena.addEventListener('pointermove', handlePointerMove);
  button.addEventListener('pointerenter', handlePointerEnter);
  button.addEventListener('pointerdown', handlePointerDown);
  button.addEventListener('click', handleClick);
  button.addEventListener('contextmenu', handleContextMenu);
  button.addEventListener('focus', handleFocus);

  return () => {
    arena.removeEventListener('pointermove', handlePointerMove);
    button.removeEventListener('pointerenter', handlePointerEnter);
    button.removeEventListener('pointerdown', handlePointerDown);
    button.removeEventListener('click', handleClick);
    button.removeEventListener('contextmenu', handleContextMenu);
    button.removeEventListener('focus', handleFocus);
  };
}
