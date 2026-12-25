/**
 * STAGE 10: Appeals & Date Authorization — YES / Evasive NO Decision Panel
 * ---------------------------------------------------------------------------
 * - NO button strictly clamped inside arena, dodges pointer/hover/click/touch/
 *   focus/right-click with escalating absurd excuses & fake security warnings.
 * - NO extra "I cannot make it / decline" shortcut button!
 * - YES button scales slightly more welcoming with every NO chase attempt.
 */
import { config } from '../../config/index.js';
import { getState, updateState, markStageDone } from '../core/state.js';
import { attachEvasiveNoButton } from '../core/noButton.js';
import { escapeHtml, showToast, showStampBanner } from '../core/ui.js';
import { runFakeLoader } from '../core/annoyances.js';
import { grantAchievement } from '../core/achievements.js';
import { playClick, playError, playHonk } from '../core/audio.js';

export function renderDecisionStage(root, navigateTo) {
  const s = getState();
  const displayName = s.nickname || s.applicantName || config.personal.applicantName;
  let cleanupNo = null;

  root.innerHTML = `
    <article class="paper-card">
      <div class="paper-card__header">
        <div>
          <span class="form-code">FINAL BALLOT · FORM DRA-YES</span>
          <h2 class="stage-title">Official Date Authorization</h2>
          <p class="stage-subtitle">One final signature separates you from freedom, dinner, and a bow-tie goose.</p>
        </div>
        <span class="dept-pill" style="color:#1e5e3e">DEPT: FBDA</span>
      </div>

      <div class="decision-arena" id="decision-arena">
        <h3 class="decision-question">
          ${escapeHtml(displayName)}, will you go on a date with ${escapeHtml(config.personal.senderName)}?
        </h3>

        <div class="decision-buttons-stage">
          <button type="button" class="btn btn-yes-hero" id="btn-decision-yes">
            ✓ YES, AUTHORIZE DATE
          </button>
          <button type="button" class="btn btn-no-evasive" id="btn-decision-no">
            No
          </button>
        </div>

        <div class="no-excuse-log" id="no-excuse-log">
          Choose wisely. The Federal Bureau of Date Authorization is watching.
        </div>
      </div>

      <div id="decision-warning" class="notice-box notice-box--error" hidden></div>
    </article>
  `;

  const arena = root.querySelector('#decision-arena');
  const yesBtn = root.querySelector('#btn-decision-yes');
  const noBtn = root.querySelector('#btn-decision-no');
  const excuseLog = root.querySelector('#no-excuse-log');
  const warnBox = root.querySelector('#decision-warning');
  const noCfg = config.copy.noButton;

  cleanupNo = attachEvasiveNoButton({
    button: noBtn,
    arena,
    yesButton: yesBtn,
    config: noCfg,
    onEvade: ({ attempts, excuse }) => {
      updateState({ noAttempts: getState().noAttempts + 1 });
      excuseLog.textContent = `Attempt #${attempts}: ${excuse}`;

      // Subtle YES button glow/scale growth payoff
      const scale = Math.min(1.24, 1 + attempts * 0.03);
      yesBtn.style.transform = `scale(${scale.toFixed(2)})`;

      if (attempts % 3 === 0) playHonk();
      else playClick();

      if (attempts >= 5) {
        grantAchievement('no_chaser');
      }

      const warnIdx = Math.min(
        Math.floor((attempts - 1) / 2),
        noCfg.escalationWarnings.length - 1
      );
      if (attempts >= 2) {
        warnBox.hidden = false;
        if (attempts >= 4 && config.media.noButtonReactionMeme) {
          warnBox.innerHTML = `
            <div style="display:flex;align-items:center;gap:0.9rem;flex-wrap:wrap">
              <img src="${escapeHtml(config.media.noButtonReactionMeme)}" alt="Dramatic crying cat reaction" style="width:92px;height:92px;object-fit:cover;border:2px solid #b42318;border-radius:4px;flex-shrink:0" />
              <div>
                <strong>${escapeHtml(noCfg.escalationWarnings[warnIdx])}</strong>
                <div style="font-size:0.82rem;margin-top:0.25rem;opacity:0.85">POV: Arturo watching you chase the NO button</div>
              </div>
            </div>
          `;
        } else {
          warnBox.textContent = noCfg.escalationWarnings[warnIdx];
        }
      }
    },
    onRightClick: ({ message }) => {
      updateState({ rightClickCount: getState().rightClickCount + 1 });
      grantAchievement('right_clicker');
      playError();
      showToast({
        title: 'UNAUTHORIZED RIGHT-CLICK',
        message,
        variant: 'urgent',
        dept: 'FDSA',
        durationMs: 4200,
      });
    },
    onTouchEvade: ({ message }) => {
      playHonk();
      showToast({
        title: 'TOUCH EVASION',
        message,
        variant: 'warn',
        dept: 'FBDA',
        durationMs: 2800,
      });
    },
  });

  yesBtn.addEventListener('click', () => {
    cleanupNo?.();
    playClick();
    runFakeLoader('decisionConfirm', () => {
      markStageDone('decision', 'approved');
      showStampBanner('APPLICATION APPROVED! Official certificate unlocked!', true);
      navigateTo('approved');
    });
  });
}
