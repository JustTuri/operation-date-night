/**
 * STAGE 9: Delayed Gift Apology Memorandum (GDRL)
 * Sincere apology wrapped in bureaucratic internal-investigation humor.
 * Zero invented reasons — uses customizable placeholders in config/personal.js!
 */
import { config, interpolate } from '../../config/index.js';
import { getState, markStageDone } from '../core/state.js';
import { escapeHtml, attachImageFallback, showStampBanner } from '../core/ui.js';
import { playClick, playStamp } from '../core/audio.js';

export function renderGiftStage(root, navigateTo) {
  const s = getState();
  const g = config.personal.giftApology;
  const ctxVars = { applicantName: s.nickname || s.applicantName || config.personal.applicantName };

  root.innerHTML = `
    <article class="paper-card paper-card--manila">
      <div class="paper-card__header">
        <div>
          <span class="form-code">MEMO ${escapeHtml(g.memoNumber)}</span>
          <h2 class="stage-title">${escapeHtml(g.heading)}</h2>
        </div>
        <span class="rubber-stamp stamp-slam">${escapeHtml(g.stampLabel)}</span>
      </div>

      <div class="memo-letterhead">
        <div><strong>TO:</strong> ${escapeHtml(interpolate(g.toLine, ctxVars))}</div>
        <div><strong>FROM:</strong> ${escapeHtml(interpolate(g.fromLine, ctxVars))}</div>
        <div><strong>SUBJECT:</strong> ${escapeHtml(interpolate(g.subject, ctxVars))}</div>
      </div>

      <div class="gift-grid">
        <div>
          <p style="margin-top:0">${escapeHtml(interpolate(g.mainText, ctxVars))}</p>

          <div class="notice-box notice-box--warn">
            <strong>Official Findings on the Delay:</strong><br />
            ${escapeHtml(interpolate(g.delayReason, ctxVars))}
          </div>

          <p style="font-size:1rem;line-height:1.7;color:#1f2430">
            ${escapeHtml(interpolate(g.supportingText, ctxVars))}
          </p>

          <div class="signature-block">
            <div class="signature-hand">${escapeHtml(interpolate(g.signatureName, ctxVars))}</div>
            <div style="font-size:0.84rem;color:#4e5563">${escapeHtml(g.signatureTitle)}</div>
          </div>
        </div>

        <figure class="gift-photo-frame" style="margin:0">
          <img id="gift-evidence-img" src="${escapeHtml(config.media.giftPhoto)}" alt="${escapeHtml(config.media.giftPhotoAlt)}" />
          <figcaption>${escapeHtml(config.media.giftPhotoCaption)}</figcaption>
        </figure>
      </div>

      <div class="action-row">
        <button type="button" class="btn btn-primary btn-lg" id="btn-gift-next">
          Forgive Temporarily &amp; Enter Final Decision →
        </button>
      </div>
    </article>
  `;

  attachImageFallback(root.querySelector('#gift-evidence-img'), 'Gift Evidence Photo');
  playStamp();

  root.querySelector('#btn-gift-next').addEventListener('click', () => {
    playClick();
    markStageDone('gift', 'decision');
    showStampBanner('Memo acknowledged! Proceeding to the Final Date Authorization Ballot.');
    navigateTo('decision');
  });
}
