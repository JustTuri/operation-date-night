/**
 * STAGE 3: Multi-Stage CAPTCHA Gauntlet (FDSA)
 * 1) Shared memory image grid (intentional first-attempt recalibration joke!)
 * 2) Stubborn slider alignment (resists once at 97% joke!)
 * 3) "Are You A Goose?" checkbox introducing Agent Honk!
 */
import { config } from '../../config/index.js';
import { getState, updateState, markStageDone } from '../core/state.js';
import { evaluateGridCaptcha, evaluateSliderCaptcha, shuffleTiles } from '../games/captchaEngine.js';
import { escapeHtml, attachImageFallback, showToast, showStampBanner } from '../core/ui.js';
import { activateGoose, spawnGooseNote } from '../core/goose.js';
import { playClick, playError, playStamp, playHonk } from '../core/audio.js';

export function renderCaptchaStage(root, navigateTo) {
  const cCfg = config.games.captcha;
  let step = 0; // 0 = grid, 1 = slider, 2 = goose check
  let gridAttempts = 0;
  let gridTiles = [...cCfg.tiles];
  let gridFeedback = null;
  let sliderGlitched = false;
  const strictStamp = getState().cookiePrefs?.stamp_stabilizer === false;
  let sliderMin = strictStamp ? cCfg.sliderMin + 1 : cCfg.sliderMin;
  let sliderMax = strictStamp ? cCfg.sliderMax - 1 : cCfg.sliderMax;
  let sliderValue = 10;
  let sliderFeedback = null;
  const selected = new Set();

  const render = () => {
    if (step === 0) {
      root.innerHTML = `
        <article class="paper-card">
          <div class="paper-card__header">
            <div>
              <span class="form-code">FDSA CHECK 1 OF 3 · IMAGE GRID</span>
              <h2 class="stage-title">Anti-Robot &amp; Anti-Tostone Verification</h2>
              <p class="stage-subtitle">Prove you are genuinely human before our security team panics again.</p>
            </div>
            <span class="dept-pill" style="color:#b42318">DEPT: FDSA</span>
          </div>

          <div class="captcha-card">
            <div class="captcha-card__head">
              <p>${escapeHtml(cCfg.gridPrompt)}</p>
              <strong>${escapeHtml(cCfg.gridTargetLabel)}</strong>
            </div>
            <div class="captcha-grid">
              ${gridTiles.map((t) => `
                <button type="button" class="captcha-tile ${selected.has(t.id) ? 'is-selected' : ''}" data-tile="${escapeHtml(t.id)}">
                  <img src="${escapeHtml(config.media.captchaTiles[t.imgKey] || '')}" alt="${escapeHtml(t.caption)}" />
                  <span class="captcha-tile__caption">${escapeHtml(t.caption)}</span>
                </button>
              `).join('')}
            </div>
            <div style="display:flex;justify-content:flex-end;align-items:center;padding:0.6rem 0.7rem;border-top:1px solid #d7dce4">
              <button type="button" class="btn btn-primary btn-sm" id="btn-captcha-verify">VERIFY</button>
            </div>
          </div>
          ${gridFeedback ? `<div id="captcha-msg" class="notice-box ${gridFeedback.kind}">${escapeHtml(gridFeedback.text)}</div>` : '<div id="captcha-msg" class="notice-box" hidden></div>'}
        </article>
      `;

      root.querySelectorAll('img').forEach((img) => attachImageFallback(img, 'CAPTCHA Tile'));

      root.querySelectorAll('[data-tile]').forEach((btn) => {
        btn.addEventListener('click', () => {
          playClick();
          const id = btn.dataset.tile;
          if (selected.has(id)) selected.delete(id);
          else selected.add(id);
          btn.classList.toggle('is-selected', selected.has(id));
        });
      });

      root.querySelector('#btn-captcha-verify').addEventListener('click', () => {
        const res = evaluateGridCaptcha({
          tiles: gridTiles,
          selectedIds: [...selected],
          attemptCount: gridAttempts,
          triggerFirstAttemptRecalibration: cCfg.triggerFirstAttemptRecalibration,
        });
        gridAttempts += 1;
        updateState({ captchaAttempts: getState().captchaAttempts + 1 });

        if (!res.ok) {
          playError();
          // Reset selections AND reshuffle all tiles after any failed/recalibrate verify!
          selected.clear();
          gridTiles = shuffleTiles(gridTiles);
          gridFeedback = {
            kind: res.reason === 'recalibrate' ? 'notice-box--warn' : 'notice-box--error',
            text:
              res.reason === 'recalibrate'
                ? `${cCfg.recalibrationMessage}`
                : 'Not quite! Tiles have been reset & reshuffled. Try again.',
          };
          render();
          root.querySelector('.captcha-card')?.classList.add('shake');
          setTimeout(() => root.querySelector('.captcha-card')?.classList.remove('shake'), 380);
          return;
        }

        playStamp();
        step = 1;
        render();
      });
    } else if (step === 1) {
      root.innerHTML = `
        <article class="paper-card">
          <div class="paper-card__header">
            <div>
              <span class="form-code">FDSA CHECK 2 OF 3 · PRECISION SLIDER</span>
              <h2 class="stage-title">Align the Federal Stamp</h2>
              <p class="stage-subtitle">Steady hands! Lock the stamp cleanly inside the narrow green Authorization Box (<strong>${sliderMin}% – ${sliderMax}%</strong>).</p>
            </div>
            <span class="dept-pill" style="color:#b42318">DEPT: FDSA</span>
          </div>

          <div class="captcha-slider-track">
            <div class="captcha-slider-target" style="left:${sliderMin}%;width:${sliderMax - sliderMin}%">ZONE</div>
            <div id="slider-marker" style="position:absolute;top:5px;bottom:5px;left:${sliderValue}%;width:16px;background:#b42318;border:2px solid #fff;border-radius:2px;box-shadow:0 2px 6px rgba(0,0,0,0.28);transform:translateX(-50%)"></div>
          </div>
          <input type="range" id="captcha-range" min="0" max="100" step="0.5" value="${sliderValue}" style="width:100%" />
          <div style="display:flex;justify-content:space-between;font-family:var(--font-mono);font-size:0.78rem;margin-top:0.3rem">
            <span>Current: <strong id="slider-val">${sliderValue}%</strong></span>
            <span>Target Zone: ${sliderMin}% – ${sliderMax}%</span>
          </div>

          ${sliderFeedback ? `<div id="slider-msg" class="notice-box ${sliderFeedback.kind}">${escapeHtml(sliderFeedback.text)}</div>` : '<div id="slider-msg" class="notice-box" hidden></div>'}

          <div class="action-row">
            <button type="button" class="btn btn-primary" id="btn-slider-check">Lock Stamp Position</button>
          </div>
        </article>
      `;

      const range = root.querySelector('#captcha-range');
      const marker = root.querySelector('#slider-marker');
      const valEl = root.querySelector('#slider-val');

      range.addEventListener('input', () => {
        sliderValue = Number(range.value);
        marker.style.left = `${sliderValue}%`;
        valEl.textContent = `${sliderValue}%`;
      });

      root.querySelector('#btn-slider-check').addEventListener('click', () => {
        const v = Number(range.value);
        if (evaluateSliderCaptcha(v, sliderMin, sliderMax)) {
          if (cCfg.sliderGlitchOnce && !sliderGlitched) {
            sliderGlitched = true;
            playError();
            sliderValue = cCfg.sliderResetValue ?? 14;
            sliderMin = (cCfg.sliderRelocatedMin ?? 31) + (strictStamp ? 1 : 0);
            sliderMax = (cCfg.sliderRelocatedMax ?? 36) - (strictStamp ? 1 : 0);
            sliderFeedback = {
              kind: 'notice-box--warn',
              text:
                (cCfg.sliderRelocateMessage ||
                  'Future dog Tostone jumped onto the Federal Stamp Desk! Stamp kicked back and target relocated — try again!') +
                (strictStamp ? ` (Tighter ${sliderMin}%–${sliderMax}% zone because you rejected the Stamp Stabilizer cookie!)` : ''),
            };
            render();
            root.querySelector('.paper-card')?.classList.add('shake');
            setTimeout(() => root.querySelector('.paper-card')?.classList.remove('shake'), 380);
            return;
          }
          playStamp();
          step = 2;
          render();
        } else {
          playError();
          sliderFeedback = {
            kind: 'notice-box--error',
            text: `Missed! You landed at ${v}%. Aim precisely inside ${sliderMin}% – ${sliderMax}%.`,
          };
          render();
        }
      });
    } else {
      root.innerHTML = `
        <article class="paper-card">
          <div class="paper-card__header">
            <div>
              <span class="form-code">FDSA CHECK 3 OF 3 · WATERFOWL SCREEN</span>
              <h2 class="stage-title">Final Biometric Declaration</h2>
              <p class="stage-subtitle">A standard checkbox. Totally normal. Definitely nothing honking behind the verification.</p>
            </div>
            <span class="dept-pill" style="color:#b42318">DEPT: FDSA</span>
          </div>

          <div class="captcha-fake-checkbox">
            <label style="display:flex;align-items:center;gap:0.75rem;font-size:1rem;font-weight:600;cursor:pointer">
              <input type="checkbox" id="chk-not-goose" style="width:24px;height:24px" />
              <span>I am not a robot (or a goose)</span>
            </label>
            <div style="text-align:center;font-family:var(--font-mono);font-size:0.65rem;color:#556072">
              <div style="font-size:1.5rem">🛡️</div>
              reHONKcha
            </div>
          </div>

          <div id="goose-intro-msg" class="notice-box notice-box--warn" hidden></div>

          <div class="action-row" style="justify-content:center">
            <button type="button" class="btn btn-primary btn-lg" id="btn-captcha-done" disabled>
              Proceed to Email Verification →
            </button>
          </div>
        </article>
      `;

      const chk = root.querySelector('#chk-not-goose');
      const doneBtn = root.querySelector('#btn-captcha-done');
      const msg = root.querySelector('#goose-intro-msg');

      chk.addEventListener('change', () => {
        if (!chk.checked) {
          doneBtn.disabled = true;
          return;
        }
        playHonk();
        msg.hidden = false;
        msg.innerHTML = '<strong>WAIT A SECOND —</strong> You triggered a proximity sensor in OUAP Basement B! <strong>Agent Honk (GS-14)</strong> has noticed your file. (Click him anytime to shoo, or toss crumbs at bottom-left!)';
        activateGoose({ dropInitialNote: false });
        setTimeout(() => {
          if (getState().currentStageId === 'captcha') {
            spawnGooseNote(
              {
                type: 'sticky',
                title: 'HONK?',
                text: 'I saw you check "not a goose." Bold move. Good luck clicking that button now.',
              },
              { targetProceedButton: true }
            );
          }
        }, 500);
        doneBtn.disabled = false;
      });

      doneBtn.addEventListener('click', () => {
        markStageDone('captcha', 'email');
        showStampBanner('CAPTCHA cleared! Note: Agent Honk is now loose in the building.');
        navigateTo('email');
      });
    }
  };

  render();
}
