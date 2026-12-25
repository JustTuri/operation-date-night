/**
 * STAGE 7: Bureaucratic Maze — Scary-Maze-style Canvas Game (DSL)
 * Reliable mathematical pixel/segment collision (src/games/mazeEngine.js).
 * Touch-drag thumb offset for mobile + optional arrow-key accessibility mode.
 * Reaching the finish triggers a configurable meme/surprise reveal!
 */
import { config } from '../../config/index.js';
import { getState, updateState, markStageDone } from '../core/state.js';
import { evaluateMazeStep, isPointInStart } from '../games/mazeEngine.js';
import { escapeHtml, attachImageFallback, showStampBanner, showModal } from '../core/ui.js';
import { grantAchievement } from '../core/achievements.js';
import { playClick, playMazeFail, playMazeWin, playStamp } from '../core/audio.js';

export function renderMazeStage(root, navigateTo) {
  const mCfg = config.games.maze;
  const W = mCfg.canvasWidth;
  const H = mCfg.canvasHeight;
  let levelIdx = 0;
  let armed = false;
  let prevPos = null;
  let cursorPos = null;
  let fails = getState().mazeFails;
  let allCleared = getState().mazeCompleted;

  root.innerHTML = `
    <article class="paper-card">
      <div class="paper-card__header">
        <div>
          <span class="form-code">DSL-MAZE · PHYSICAL ROUTING</span>
          <h2 class="stage-title">Route the Folder Through the Hallway</h2>
          <p class="stage-subtitle">
            Click <strong>START</strong> to arm the folder, then carefully guide your cursor (or drag your finger on mobile) to <strong>FINISH</strong> without touching any dark wall or leaving the board!
          </p>
        </div>
        <span class="dept-pill" style="color:#0f766e">DEPT: DSL</span>
      </div>

      <div class="maze-toolbar">
        <span id="maze-level-label">Level 1 of ${mCfg.levels.length}</span>
        <span>Wall Collisions: <strong id="maze-fails">${fails}</strong></span>
        <span id="maze-armed-badge" style="color:var(--amber-600);font-weight:700">Click START box to begin</span>
        <button type="button" class="btn btn-secondary btn-sm" id="btn-maze-kbd">⌨ Keyboard Mode</button>
      </div>

      <div class="maze-wrapper">
        <canvas id="maze-canvas" width="${W}" height="${H}" aria-label="Bureaucratic Maze Canvas"></canvas>
      </div>

      <div id="maze-msg" class="notice-box" style="margin-top:0.85rem">
        Stay strictly inside the cream hallway. Leaving the board or clipping a wall resets this level immediately!
      </div>

      <div class="action-row">
        <button type="button" class="btn btn-primary btn-lg" id="btn-maze-next" ${allCleared ? '' : 'disabled'}>
          Proceed to Clearance Center (CODE HONK) →
        </button>
      </div>
    </article>
  `;

  const canvas = root.querySelector('#maze-canvas');
  const ctx = canvas.getContext('2d');
  const levelLabel = root.querySelector('#maze-level-label');
  const failsEl = root.querySelector('#maze-fails');
  const armedBadge = root.querySelector('#maze-armed-badge');
  const msgEl = root.querySelector('#maze-msg');
  const nextBtn = root.querySelector('#btn-maze-next');

  const getLevel = () => mCfg.levels[levelIdx];

  const draw = () => {
    const level = getLevel();
    // Dark federal wall background
    ctx.fillStyle = '#141c2b';
    ctx.fillRect(0, 0, W, H);

    // Faint blueprint grid on walls
    ctx.strokeStyle = 'rgba(255,255,255,0.04)';
    ctx.lineWidth = 1;
    for (let x = 0; x < W; x += 24) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, H);
      ctx.stroke();
    }
    for (let y = 0; y < H; y += 24) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(W, y);
      ctx.stroke();
    }

    // Walkable cream corridor
    ctx.fillStyle = '#f6f1e3';
    level.corridors.forEach((r) => ctx.fillRect(r.x, r.y, r.w, r.h));

    // Start zone
    ctx.fillStyle = armed ? '#2b7a52' : '#1e4273';
    ctx.fillRect(level.start.x, level.start.y, level.start.w, level.start.h);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 12px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('START', level.start.x + level.start.w / 2, level.start.y + level.start.h / 2);

    // Finish zone
    ctx.fillStyle = '#b42318';
    ctx.fillRect(level.finish.x, level.finish.y, level.finish.w, level.finish.h);
    ctx.fillStyle = '#fff';
    ctx.fillText('FINISH', level.finish.x + level.finish.w / 2, level.finish.y + level.finish.h / 2);

    // Subtle folder marker following active cursor
    if (armed && cursorPos) {
      ctx.fillStyle = '#f0bd4f';
      ctx.strokeStyle = '#0b1f3a';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(cursorPos.x, cursorPos.y, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  };

  const resetAttempt = (reasonText) => {
    if (!armed) return;
    armed = false;
    prevPos = null;
    cursorPos = null;
    fails += 1;
    updateState({ mazeFails: fails });
    failsEl.textContent = String(fails);
    armedBadge.textContent = 'Reset! Click START again';
    armedBadge.style.color = 'var(--stamp-red)';
    msgEl.className = 'notice-box notice-box--error';
    msgEl.textContent = reasonText;
    playMazeFail();
    draw();
  };

  const handleWin = () => {
    armed = false;
    prevPos = null;
    cursorPos = null;

    if (levelIdx < mCfg.levels.length - 1) {
      levelIdx += 1;
      playStamp();
      levelLabel.textContent = `Level ${levelIdx + 1} of ${mCfg.levels.length} — ${getLevel().name}`;
      armedBadge.textContent = 'Next level! Click START';
      armedBadge.style.color = 'var(--approved-green)';
      msgEl.className = 'notice-box notice-box--success';
      msgEl.textContent = `Nice! Now try ${getLevel().name} — the hallway just got narrower.`;
      draw();
      return;
    }

    // All levels cleared -> reveal surprise meme!
    allCleared = true;
    updateState({ mazeCompleted: true });
    grantAchievement('maze_runner');
    nextBtn.disabled = false;
    armedBadge.textContent = 'ALL LEVELS CLEARED!';
    armedBadge.style.color = 'var(--approved-green)';
    msgEl.className = 'notice-box notice-box--success';
    msgEl.textContent = 'HALLWAY LEGEND! You escaped all three federal corridors!';
    playMazeWin();
    draw();

    showModal({
      title: '🚨 SURPRISE — MAZE CLEARED!',
      htmlContent: `
        <div style="text-align:center">
          <img class="maze-surprise-img" src="${escapeHtml(config.media.mazeSurpriseImage)}" alt="${escapeHtml(config.media.mazeSurpriseAlt)}" id="maze-surprise-el" />
          <p style="font-size:0.88rem;margin:0.5rem 0 0">${escapeHtml(config.media.mazeSurpriseCaption)}</p>
        </div>
      `,
      buttons: [{ label: 'Recover & Continue', className: 'btn-primary' }],
    });
    const imgEl = document.getElementById('maze-surprise-el');
    if (imgEl) attachImageFallback(imgEl, 'Maze Surprise Meme');
  };

  const toCanvasCoords = (clientX, clientY, isTouch = false) => {
    const rect = canvas.getBoundingClientRect();
    const scaleX = W / rect.width;
    const scaleY = H / rect.height;
    // Slight upward thumb offset on touch so finger doesn't hide the path
    const offsetY = isTouch ? -16 : 0;
    return {
      x: (clientX - rect.left) * scaleX,
      y: (clientY - rect.top + offsetY) * scaleY,
    };
  };

  const processMove = (pt) => {
    if (!armed) return;
    const res = evaluateMazeStep({
      prevPos,
      nextPos: pt,
      level: getLevel(),
      width: W,
      height: H,
    });
    if (res.status === 'hit_wall') {
      resetAttempt('WALL HIT! That folder just grazed wet paint. Attempt reset — click START to retry.');
    } else if (res.status === 'out_of_bounds') {
      resetAttempt('OUT OF BOUNDS! You exited the federal floorplan. Attempt reset — click START.');
    } else if (res.status === 'win') {
      handleWin();
    } else {
      prevPos = pt;
      cursorPos = pt;
      draw();
    }
  };

  canvas.addEventListener('pointerdown', (e) => {
    const pt = toCanvasCoords(e.clientX, e.clientY, false);
    if (isPointInStart(pt.x, pt.y, getLevel())) {
      playClick();
      armed = true;
      prevPos = pt;
      cursorPos = pt;
      armedBadge.textContent = 'ACTIVE — stay in the corridor!';
      armedBadge.style.color = 'var(--approved-green)';
      msgEl.className = 'notice-box notice-box--warn';
      msgEl.textContent = `Routing through ${getLevel().name}... do NOT touch the walls!`;
      draw();
    }
  });

  canvas.addEventListener('pointermove', (e) => {
    if (!armed) return;
    const isTouch = e.pointerType === 'touch';
    processMove(toCanvasCoords(e.clientX, e.clientY, isTouch));
  });

  canvas.addEventListener('pointerleave', () => {
    if (armed) {
      resetAttempt('LEFT THE BOARD! You wandered out of the building. Click START to retry.');
    }
  });

  // Keyboard accessibility mode (arrow keys steer the dot inside the maze!)
  const handleKeyDown = (e) => {
    if (getState().currentStageId !== 'maze' || !armed) return;
    const step = 12;
    let dx = 0;
    let dy = 0;
    if (e.key === 'ArrowRight') dx = step;
    else if (e.key === 'ArrowLeft') dx = -step;
    else if (e.key === 'ArrowUp') dy = -step;
    else if (e.key === 'ArrowDown') dy = step;
    else return;
    e.preventDefault();
    processMove({ x: (cursorPos?.x ?? 0) + dx, y: (cursorPos?.y ?? 0) + dy });
  };
  window.addEventListener('keydown', handleKeyDown);

  root.querySelector('#btn-maze-kbd').addEventListener('click', () => {
    playClick();
    const lv = getLevel();
    armed = true;
    cursorPos = { x: lv.start.x + lv.start.w / 2, y: lv.start.y + lv.start.h / 2 };
    prevPos = { ...cursorPos };
    armedBadge.textContent = 'KEYBOARD ACTIVE — use Arrow keys';
    armedBadge.style.color = 'var(--approved-green)';
    msgEl.className = 'notice-box';
    msgEl.textContent = 'Accessibility keyboard steering active! Use ↑ ↓ ← → arrow keys to reach FINISH.';
    draw();
  });

  nextBtn.addEventListener('click', () => {
    window.removeEventListener('keydown', handleKeyDown);
    playClick();
    markStageDone('maze', 'clearance');
    showStampBanner('DSL Maze cleared! WARNING: CODE HONK active in the Clearance Center.');
    navigateTo('clearance');
  });

  levelLabel.textContent = `Level 1 of ${mCfg.levels.length} — ${getLevel().name}`;
  draw();
}
