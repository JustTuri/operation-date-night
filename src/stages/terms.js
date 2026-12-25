/**
 * STAGE 2: Terms & Conditions (Form DRA-TC)
 * Substantial scrollable legal document with scroll tracking, original interlude,
 * and hidden verifiable Clause (SNOOPY-7) needed later in the Exam!
 */
import { config } from '../../config/index.js';
import { getState, updateState, markStageDone } from '../core/state.js';
import { escapeHtml, renderTermsMarkup, showStampBanner, showToast } from '../core/ui.js';
import { grantAchievement } from '../core/achievements.js';
import { playClick, playError } from '../core/audio.js';

export function renderTermsStage(root, navigateTo) {
  const s = getState();
  const minPct = config.terms.minimumScrollPercent ?? 95;
  const strictScroll = s.cookiePrefs?.scroll_grace === false;
  const minReadSeconds = (config.terms.minimumReadSeconds ?? 30) + (strictScroll ? 12 : 0);
  let maxScrollPct = s.termsRead ? 100 : 0;
  let warnedInterlude = false;
  let speedCitations = 0;
  let lastScrollTop = 0;
  let lastScrollAt = Date.now();
  let lastCitationAt = 0;
  let elapsedSeconds = s.termsRead ? minReadSeconds : 0;
  let timerId = null;

  root.innerHTML = `
    <article class="paper-card">
      <div class="paper-card__header">
        <div>
          <span class="form-code">${escapeHtml(config.terms.formCode)}</span>
          <h2 class="stage-title">${escapeHtml(config.terms.title)}</h2>
          <p class="stage-subtitle">
            Please scroll carefully to the bottom.
          </p>
        </div>
        <span class="dept-pill" style="color:#1e4273">DEPT: FBDA</span>
      </div>

      <div class="terms-meta">
        <span>Document Length: 12 Sections + 8 Appendices + Interlude (3,500+ words)</span>
        <span id="terms-read-timer">Reading Time: ${elapsedSeconds}s / ${minReadSeconds}s</span>
        <span id="terms-scroll-label">${s.termsRead ? 'Read Complete (100%)' : 'Scrolled: 0%'}</span>
      </div>
      <div class="terms-scroll-meter">
        <div class="terms-scroll-meter__fill" id="terms-scroll-fill" style="width:${s.termsRead ? 100 : 0}%"></div>
      </div>

      <div class="terms-scrollbox" id="terms-scrollbox" tabindex="0" aria-label="Terms and Conditions document">
        ${renderTermsMarkup()}
      </div>

      <div id="terms-speed-banner" class="notice-box notice-box--error" hidden></div>

      <div style="margin-top:1rem;display:flex;align-items:flex-start;gap:0.6rem;background:var(--paper-100);padding:0.75rem 0.9rem;border:1px solid var(--paper-edge)">
        <input type="checkbox" id="terms-agree" ${s.termsRead ? 'checked' : 'disabled'} style="margin-top:0.2rem" />
        <label for="terms-agree" style="font-size:0.88rem">
          I solemnly certify that I scrolled through Form DRA-TC, nodded respectfully at the interlude, and totally didn't skip Section 7.4(b).
        </label>
      </div>

      <div class="action-row">
        <button type="button" class="btn btn-primary btn-lg" id="btn-terms-next" ${s.termsRead ? '' : 'disabled'}>
          Sign &amp; Forward to CAPTCHA Gauntlet →
        </button>
      </div>
    </article>
  `;

  const box = root.querySelector('#terms-scrollbox');
  const fill = root.querySelector('#terms-scroll-fill');
  const label = root.querySelector('#terms-scroll-label');
  const timerEl = root.querySelector('#terms-read-timer');
  const speedBanner = root.querySelector('#terms-speed-banner');
  const agree = root.querySelector('#terms-agree');
  const nextBtn = root.querySelector('#btn-terms-next');

  const checkUnlock = () => {
    const timeOk = elapsedSeconds >= minReadSeconds;
    const scrollOk = maxScrollPct >= minPct;
    if (timeOk && scrollOk) {
      agree.disabled = false;
      speedBanner.hidden = true;
      updateState({ termsRead: true });
      grantAchievement('terms_scholar');
      label.textContent = `Read Complete (${maxScrollPct}%)`;
    } else if (scrollOk && !timeOk) {
      speedBanner.hidden = false;
      speedBanner.innerHTML = `<strong>⏳ Slow Down, La Patrona!</strong> You reached the bottom a little too fast. Federal law requires pretending to read for <strong>${minReadSeconds - elapsedSeconds}s</strong> more before signing.`;
    }
  };

  timerId = setInterval(() => {
    if (!root.isConnected || getState().currentStageId !== 'terms') {
      clearInterval(timerId);
      return;
    }
    if (elapsedSeconds < minReadSeconds) {
      elapsedSeconds += 1;
      timerEl.textContent = `Reading Time: ${elapsedSeconds}s / ${minReadSeconds}s`;
      checkUnlock();
    }
  }, 1000);

  const issueSpeedCitation = (deltaPx) => {
    const now = Date.now();
    if (speedCitations >= 3 || now - lastCitationAt < 2200) return;
    speedCitations += 1;
    lastCitationAt = now;
    playError();

    // Gently nudge back up ~30% of the huge jump
    const rewind = Math.max(0, box.scrollTop - Math.round(deltaPx * 0.35));
    box.scrollTop = rewind;
    lastScrollTop = rewind;

    const msgs = [
      'SPEEDING CITATION #1: You scrolled at Mach 4! Federal law prohibits power-scrolling past our finest cafeteria bylaws.',
      'SPEEDING CITATION #2: Slow down, La Patrona! Even future-dog Tostone reads more carefully than that. jiji — scroll gently!',
      'FINAL SPEEDING WARNING: Okay, okay, take a breath — at least pretend to skim Section 7 (there is a test later!).',
    ];
    speedBanner.hidden = false;
    speedBanner.innerHTML = `<strong>🚨 ${escapeHtml(msgs[speedCitations - 1])}</strong>`;

    showToast({
      title: `SCROLL RADAR · ${Math.round(deltaPx)}PX`,
      message: 'Pulled over for reckless scrolling! Nudged back up slightly.',
      variant: 'urgent',
      dept: 'FBDA',
      durationMs: 3600,
    });
  };

  const updateScroll = () => {
    const now = Date.now();
    const dt = Math.max(16, now - lastScrollAt);
    const delta = box.scrollTop - lastScrollTop;

    // Detect turbo-scrolling (stricter threshold when Scroll-Speed Leniency Cookie was rejected!)
    const speedLimitPx = strictScroll ? 440 : 620;
    if (!getState().calmMode && !s.termsRead && delta > speedLimitPx && dt < 220) {
      issueSpeedCitation(delta);
      lastScrollAt = now;
      return;
    }

    lastScrollTop = box.scrollTop;
    lastScrollAt = now;

    const scrollable = box.scrollHeight - box.clientHeight;
    const pct = scrollable <= 0 ? 100 : Math.min(100, Math.round((box.scrollTop / scrollable) * 100));
    if (pct > maxScrollPct) {
      maxScrollPct = pct;
      fill.style.width = `${maxScrollPct}%`;
      label.textContent = maxScrollPct >= minPct ? `At Bottom (${maxScrollPct}%)` : `Scrolled: ${maxScrollPct}%`;
    }

    if (!warnedInterlude && maxScrollPct >= 48) {
      warnedInterlude = true;
      showToast({
        title: 'FBDA READING CHECK',
        message: 'Halfway there! Keep an eye out for a sneaky code word tucked quietly inside Section 7.',
        variant: 'warn',
        dept: 'FBDA',
      });
    }

    checkUnlock();
  };

  box.addEventListener('scroll', updateScroll);

  agree.addEventListener('change', () => {
    playClick();
    nextBtn.disabled = !agree.checked;
  });

  nextBtn.addEventListener('click', () => {
    if (!agree.checked) {
      playError();
      return;
    }
    clearInterval(timerId);
    markStageDone('terms', 'captcha');
    showStampBanner('Form DRA-TC notarized. Forwarding to FDSA CAPTCHA Gauntlet.');
    navigateTo('captcha');
  });
}
