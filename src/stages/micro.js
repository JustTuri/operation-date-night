/**
 * STAGE 6: Micro-Certification — Exact 12x12 CSS px checkbox (OUAP-0.01)
 * Includes magnifying loupe helper for mobile/touch and ADA-LOVE keyboard
 * accommodation while preserving the precision joke cleanly.
 */
import { config } from '../../config/index.js';
import { updateState, markStageDone } from '../core/state.js';
import { escapeHtml, showStampBanner, showToast } from '../core/ui.js';
import { grantAchievement } from '../core/achievements.js';
import { playClick, playStamp, playError } from '../core/audio.js';

export function renderMicroStage(root, navigateTo) {
  const mCfg = config.games.microCertification;
  let misses = 0;

  root.innerHTML = `
    <article class="paper-card">
      <div class="paper-card__header">
        <div>
          <span class="form-code">FORM ${escapeHtml(mCfg.formCode)} · PRECISION TEST</span>
          <h2 class="stage-title">Micro-Certification of Romantic Readiness</h2>
          <p class="stage-subtitle">
            Please check the federally compliant <strong>${mCfg.checkboxSizePx}×${mCfg.checkboxSizePx} pixel</strong> checkbox hidden inside the attestation paragraph below. Squinting is encouraged.
          </p>
        </div>
        <span class="dept-pill" style="color:#4e5563">DEPT: OUAP</span>
      </div>

      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:0.5rem;font-family:var(--font-mono);font-size:0.78rem">
        <span>Misclicks Logged: <strong id="micro-misses">0</strong></span>
        <div style="display:flex;gap:0.45rem;flex-wrap:wrap">
          <button type="button" class="btn btn-secondary btn-sm" id="btn-micro-loupe">🔍 Toggle Magnifier</button>
          <button type="button" class="btn btn-secondary btn-sm" id="btn-micro-ada">♿ File ${escapeHtml(mCfg.adaFormCode)} (Larger Box)</button>
        </div>
      </div>

      <div class="micro-arena" id="micro-arena">
        <p class="micro-wall-text">
          Pursuant to Memorandum OUAP-4498-B (Revised Unnecessarily), all citizens requesting one (1) authorized evening of enjoyable company must demonstrate fine motor control comparable to an archival stamp engraver working during a minor earthquake.
          <span class="micro-target-line">
            Hereby check this tiny box:
            <span class="micro-checkbox-wrap">
              <input type="checkbox" id="tiny-cert-checkbox" class="micro-checkbox" aria-label="Micro certification checkbox" />
            </span>
            <em>(official ${mCfg.checkboxSizePx}×${mCfg.checkboxSizePx}px target)</em>
          </span>
          Failure to hit the exact pixel perimeter shall result in a mild chuckle from the hallway interns. ${escapeHtml(mCfg.requiredText)}
        </p>
      </div>

      <div id="micro-status" class="notice-box" hidden></div>

      <div class="action-row">
        <button type="button" class="btn btn-primary btn-lg" id="btn-micro-next" disabled>
          Submit Micro-Certification →
        </button>
      </div>
    </article>
  `;

  const arena = root.querySelector('#micro-arena');
  const chk = root.querySelector('#tiny-cert-checkbox');
  const missesEl = root.querySelector('#micro-misses');
  const statusEl = root.querySelector('#micro-status');
  const nextBtn = root.querySelector('#btn-micro-next');

  // Track playful misclicks inside the attestation box
  arena.addEventListener('click', (e) => {
    if (e.target === chk || chk.checked) return;
    misses += 1;
    missesEl.textContent = String(misses);
    playError();
    if (misses === 3) {
      showToast({
        title: 'STEADY HANDS ALERT',
        message: 'Three misclicks! You can toggle the Magnifier or press Tab + Space if you want.',
        variant: 'warn',
        dept: 'OUAP',
      });
    }
  });

  chk.addEventListener('change', () => {
    if (chk.checked) {
      playStamp();
      grantAchievement('micro_sniper');
      statusEl.hidden = false;
      statusEl.className = 'notice-box notice-box--success';
      statusEl.innerHTML = '<strong>✓ BULLSEYE!</strong> Your precision has been immortalized in the Hall of Unnecessary Achievements.';
      nextBtn.disabled = false;
    } else {
      nextBtn.disabled = true;
    }
  });

  root.querySelector('#btn-micro-loupe').addEventListener('click', () => {
    playClick();
    arena.classList.toggle('is-magnified');
  });

  root.querySelector('#btn-micro-ada').addEventListener('click', () => {
    playStamp();
    updateState({ microUsedAda: true });
    chk.style.setProperty('width', '28px', 'important');
    chk.style.setProperty('height', '28px', 'important');
    chk.style.setProperty('min-width', '28px', 'important');
    chk.style.setProperty('min-height', '28px', 'important');
    statusEl.hidden = false;
    statusEl.className = 'notice-box notice-box--warn';
    statusEl.textContent = `Form ${mCfg.adaFormCode} Approved! Standard-size checkbox deployed immediately with zero judgment.`;
  });

  nextBtn.addEventListener('click', () => {
    playClick();
    markStageDone('micro', 'maze');
    showStampBanner('OUAP-0.01 certified! Regrettably, DSL just dropped your folder down the hallway maze.');
    navigateTo('maze');
  });
}
