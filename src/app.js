/**
 * MAIN ORCHESTRATOR — Operation Date Night (Department of Romantic Affairs)
 */
import { config, interpolate } from '../config/index.js';
import { getState, updateState, resetState } from './core/state.js';
import { escapeHtml, showModal, showToast, openTermsReferenceModal } from './core/ui.js';
import { initChatbot } from './core/annoyances.js';
import { initGoose, activateGoose, deactivateGoose, stopGooseRaid } from './core/goose.js';
import { grantAchievement, openAchievementsModal, updateAchievementBadge } from './core/achievements.js';
import { playClick } from './core/audio.js';

import { renderPortalStage } from './stages/portal.js';
import { renderIntakeStage } from './stages/intake.js';
import { renderTermsStage } from './stages/terms.js';
import { renderCaptchaStage } from './stages/captcha.js';
import { renderEmailStage } from './stages/email.js';
import { renderExamStage } from './stages/exam.js';
import { renderMicroStage } from './stages/micro.js';
import { renderMazeStage } from './stages/maze.js';
import { renderClearanceStage } from './stages/clearance.js';
import { renderGiftStage } from './stages/gift.js';
import { renderDecisionStage } from './stages/decision.js';
import { renderApprovedStage } from './stages/approved.js';

const RENDERERS = {
  portal: renderPortalStage,
  intake: renderIntakeStage,
  terms: renderTermsStage,
  captcha: renderCaptchaStage,
  email: renderEmailStage,
  exam: renderExamStage,
  micro: renderMicroStage,
  maze: renderMazeStage,
  clearance: renderClearanceStage,
  gift: renderGiftStage,
  decision: renderDecisionStage,
  approved: renderApprovedStage,
};

let backlogIdx = 0;
let ambientToastIdx = 0;

function updateChrome(stageId) {
  const stages = config.copy.stages;
  const stageIdx = Math.max(0, stages.findIndex((s) => s.id === stageId));
  const meta = stages[stageIdx] || stages[0];
  const dept = config.copy.departments[meta.dept] || config.copy.departments.DRA;
  const st = getState();

  document.body.classList.toggle('theme-approved', stageId === 'approved');

  const eyeEl = document.getElementById('active-dept-eyebrow');
  const titleEl = document.getElementById('agency-title');
  const codeEl = document.getElementById('active-dept-code');
  const dotEl = document.getElementById('system-status-dot');
  const stageLbl = document.getElementById('progress-stage-label');
  const pctLbl = document.getElementById('progress-percent-label');
  const fillEl = document.getElementById('progress-fill');
  const caseEl = document.getElementById('header-case-id');

  if (eyeEl) eyeEl.textContent = `${dept.name.toUpperCase()} · FORM DOCKET`;
  if (titleEl) titleEl.textContent = stageId === 'approved' ? 'Official Date Authorization Granted' : config.copy.portalTitle;
  if (codeEl) codeEl.textContent = `DEPT: ${dept.code}`;
  if (dotEl) {
    dotEl.className = `status-dot ${stageId === 'approved' ? 'approved' : stageId === 'clearance' ? 'alert' : ''}`;
  }
  if (stageLbl) stageLbl.textContent = `Stage ${stageIdx + 1} of ${stages.length} · ${meta.title}`;
  if (pctLbl) pctLbl.textContent = meta.label;
  if (fillEl) fillEl.style.width = `${meta.progress}%`;
  if (caseEl) caseEl.textContent = `CASE #${config.personal.caseNumber}`;

  // Sidebar routing docket
  const nav = document.getElementById('case-nav');
  if (!nav) return;
  const unlocked = new Set(st.unlockedStageIds);
  const done = new Set(st.completedStageIds);

  nav.innerHTML = stages.map((item) => {
    const isActive = item.id === stageId;
    const isDone = done.has(item.id);
    const canClick = unlocked.has(item.id) || config.api.allowStageQueryJump;
    return `
      <button type="button" class="case-nav__item ${isActive ? 'is-active' : ''} ${isDone ? 'is-done' : ''}" data-nav-stage="${escapeHtml(item.id)}" ${canClick ? '' : 'disabled'}>
        <span class="case-nav__num">${isDone ? '✓' : item.num}</span>
        <span class="case-nav__label">${escapeHtml(item.title)}</span>
        <span class="case-nav__dept">${escapeHtml(item.dept)}</span>
      </button>
    `;
  }).join('');

  nav.querySelectorAll('[data-nav-stage]').forEach((btn) => {
    btn.addEventListener('click', () => {
      playClick();
      navigateTo(btn.dataset.navStage);
    });
  });

  // Audio / Goose toolbar labels
  const audioIcon = document.getElementById('audio-icon');
  const audioLabel = document.getElementById('audio-label');
  const gooseLabel = document.getElementById('goose-label');
  if (audioIcon) audioIcon.textContent = st.audioEnabled ? '🔊' : '🔇';
  if (audioLabel) audioLabel.textContent = st.audioEnabled ? 'SFX On' : 'Muted';
  if (gooseLabel) gooseLabel.textContent = st.gooseEnabled ? 'Goose Active' : 'Goose Caged';

  updateAchievementBadge();
}

export function navigateTo(stageId) {
  const target = RENDERERS[stageId] ? stageId : 'portal';
  if (target !== 'clearance') stopGooseRaid();

  updateState({ currentStageId: target });
  updateChrome(target);

  const root = document.getElementById('stage-root');
  if (!root) return;
  root.innerHTML = '';
  RENDERERS[target](root, navigateTo);
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function initGlobalControls() {
  // Expandable fictional gov banner
  const banBtn = document.getElementById('btn-gov-banner-info');
  const banDetails = document.getElementById('gov-banner-details');
  banBtn?.addEventListener('click', () => {
    const open = banDetails.hidden;
    banDetails.hidden = !open;
    banBtn.setAttribute('aria-expanded', String(open));
  });

  // Audio mute toggle
  document.getElementById('btn-toggle-audio')?.addEventListener('click', () => {
    const next = !getState().audioEnabled;
    updateState({ audioEnabled: next });
    updateChrome(getState().currentStageId);
  });

  // Goose containment toggle
  document.getElementById('btn-toggle-goose')?.addEventListener('click', () => {
    const next = !getState().gooseEnabled;
    updateState({ gooseEnabled: next });
    if (!next) {
      deactivateGoose(true);
      showToast({ title: 'WATERFOWL CONTAINED', message: 'Agent Honk returned to Basement B.', variant: 'info', dept: 'OUAP' });
    } else {
      activateGoose({ withBowTie: getState().currentStageId === 'approved', dropInitialNote: false });
      showToast({ title: 'CODE HONK', message: 'Agent Honk has been released back into the wild!', variant: 'goose', dept: 'OUAP' });
    }
    updateChrome(getState().currentStageId);
  });

  // Mobile sidebar collapse
  const sidebar = document.getElementById('case-sidebar');
  const sbBtn = document.getElementById('btn-sidebar-toggle');
  if (window.innerWidth <= 900) {
    sidebar?.classList.add('is-collapsed');
  }
  sbBtn?.addEventListener('click', () => {
    sidebar?.classList.toggle('is-collapsed');
  });

  // Achievements & Reset
  document.getElementById('btn-open-achievements')?.addEventListener('click', () => {
    playClick();
    openAchievementsModal();
  });

  document.getElementById('btn-reset-case')?.addEventListener('click', () => {
    showModal({
      title: 'Reset Case File?',
      htmlContent: '<p>This clears your local progress, achievements, and selections so you can start fresh from Stage 1.</p>',
      buttons: [
        { label: 'Cancel', className: 'btn-secondary' },
        {
          label: 'Shred & Restart',
          className: 'btn-danger',
          onClick: () => {
            deactivateGoose(true);
            document.body.classList.remove('theme-approved');
            resetState();
            navigateTo('portal');
          },
        },
      ],
    });
  });

  // Footer utilities
  document.getElementById('btn-reopen-terms')?.addEventListener('click', () => {
    playClick();
    openTermsReferenceModal();
  });

  document.getElementById('btn-secret-bureau')?.addEventListener('click', () => {
    if (!config.api.features.secretBureauB00) return;
    playClick();
    grantAchievement('found_b00');
    const note = config.personal.secretBureauNote;
    showModal({
      title: note.title,
      htmlContent: `
        <h4 style="font-family:var(--font-serif);color:#6f1d2e;margin-top:0">${escapeHtml(note.heading)}</h4>
        <p style="line-height:1.7">${escapeHtml(interpolate(note.body))}</p>
        <p style="font-family:var(--font-hand);font-size:1.6rem;color:#0b1f3a;margin-bottom:0">${escapeHtml(interpolate(note.signoff))}</p>
      `,
      buttons: [{ label: 'Back to the Paperwork', className: 'btn-primary' }],
    });
  });

  document.getElementById('btn-open-accessibility')?.addEventListener('click', () => {
    const st = getState();
    showModal({
      title: 'Accessibility & Calm Mode',
      htmlContent: `
        <p>This website intentionally parodies terrible bureaucratic UX, but it should always stay fun and usable.</p>
        <label style="display:flex;align-items:center;gap:0.6rem;font-weight:700;padding:0.6rem;background:#f5f0e3;border:1px solid #d5cab3">
          <input type="checkbox" id="calm-mode-chk" ${st.calmMode ? 'checked' : ''} />
          Enable Calm Mode (pauses timed popups, goose raids &amp; fake loaders)
        </label>
        <p style="font-size:0.84rem;color:#4e5563">Tip: Stage 7 (Micro-Checkbox) includes an ADA-LOVE button &amp; magnifier. Stage 8 (Maze) supports Arrow-Key steering!</p>
      `,
      buttons: [
        {
          label: 'Save Preferences',
          className: 'btn-primary',
          onClick: ({ card }) => {
            const calm = card.querySelector('#calm-mode-chk').checked;
            updateState({ calmMode: calm });
            if (calm) deactivateGoose(true);
          },
        },
      ],
    });
  });
}

function startAmbientTimers() {
  // Rotate backlog ticker (paperwork chaos only!)
  setInterval(() => {
    const el = document.getElementById('backlog-ticker');
    if (!el) return;
    backlogIdx = (backlogIdx + 1) % config.copy.backlogLines.length;
    el.textContent = config.copy.backlogLines[backlogIdx];
  }, 6500);

  // Occasional timed departmental notifications (doubles frequency if Anti-Popup Buffer cookie was rejected!)
  if (config.api.features.timedNotifications) {
    const scheduleNextToast = () => {
      const st = getState();
      const extraPopups = st.cookiePrefs?.popup_buffer === false;
      setTimeout(() => {
        const cur = getState();
        if (!cur.calmMode && cur.currentStageId !== 'approved' && cur.currentStageId !== 'portal') {
          const chance = cur.cookiePrefs?.popup_buffer === false ? 0.85 : 0.55;
          if (Math.random() <= chance) {
            const pool = config.notifications.items.filter((i) => !i.priority);
            const item = pool[ambientToastIdx % pool.length];
            ambientToastIdx += 1;
            showToast({
              title: item.title,
              message: item.body,
              dept: item.dept,
              variant: item.honk ? 'goose' : item.urgency === 'warn' ? 'warn' : 'info',
              durationMs: 4800,
            });
          }
        }
        scheduleNextToast();
      }, extraPopups ? 12000 : 26000);
    };
    scheduleNextToast();
  }
}

function boot() {
  initGoose();
  initGlobalControls();
  initChatbot();

  // Optional ?stage=<id> debug jump when explicitly enabled
  const params = new URLSearchParams(window.location.search);
  const queryStage = params.get('stage');
  const startStage =
    config.api.allowStageQueryJump && queryStage && RENDERERS[queryStage]
      ? queryStage
      : getState().currentStageId || 'portal';

  navigateTo(startStage);
  startAmbientTimers();
}

boot();
