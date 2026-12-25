/**
 * STAGE 11: Official Approval Certificate & Interactive Date Planner (B-00 / DRA)
 * Full gilded romance theme transformation, confetti, bow-tie Agent Honk,
 * stats/achievements summary, and printable/copyable Date Voucher receipt!
 */
import { config, interpolate } from '../../config/index.js';
import { getState, updateState, getElapsedSeconds, resetState } from '../core/state.js';
import { escapeHtml, triggerConfetti, showToast } from '../core/ui.js';
import { grantAchievement, ACHIEVEMENTS } from '../core/achievements.js';
import { activateGoose } from '../core/goose.js';
import { playClick, playStamp } from '../core/audio.js';

export function renderApprovedStage(root, navigateTo) {
  document.body.classList.add('theme-approved');
  grantAchievement('approved_vip');
  triggerConfetti(90);

  // Bow-tie celebratory goose!
  if (getState().gooseEnabled && !getState().calmMode) {
    activateGoose({ withBowTie: true, dropInitialNote: false });
  }

  const s = getState();
  const aCfg = config.personal.approval;
  const elapsed = getElapsedSeconds();
  const mins = Math.floor(elapsed / 60);
  const secs = elapsed % 60;
  const timeStr = mins > 0 ? `${mins}m ${secs}s` : `${secs}s`;

  const render = () => {
    const st = getState();
    const idea = aCfg.dateIdeas.find((d) => d.id === st.selectedDateIdea) || aCfg.dateIdeas[0];

    root.innerHTML = `
      <article class="certificate-frame">
        <p class="certificate-eyebrow">DEPARTMENT OF ROMANTIC AFFAIRS · CASE #${escapeHtml(config.personal.caseNumber)}</p>
        <h2 class="certificate-title">${escapeHtml(aCfg.certificateTitle)}</h2>
        <div class="rubber-stamp rubber-stamp--green stamp-slam" style="margin:0.4rem 0 0.8rem">OFFICIALLY AUTHORIZED</div>
        <h3 style="font-family:var(--font-serif);font-size:1.18rem;color:#4b1220;margin:0.2rem 0">
          ${escapeHtml(aCfg.headline)}
        </h3>
        <p style="font-family:var(--font-mono);font-size:0.82rem;color:#6e5b46;margin:0.35rem 0">
          Issued to <strong>${escapeHtml(st.applicantName)}</strong>${st.nickname ? ` (a.k.a. "${escapeHtml(st.nickname)}")` : ''} · Requested Vibe: <strong>${escapeHtml(st.desiredVibe)}</strong> · Cookies: <strong>${escapeHtml(st.cookieChoice === 'rejected' ? 'Full Chaos Rebel' : st.cookieChoice === 'custom' ? 'Custom Rebel' : 'Protected')}</strong>
        </p>

        <p class="certificate-message">${escapeHtml(interpolate(aCfg.message))}</p>

        <div class="certificate-stats">
          <div class="kpi-box">
            <span class="kpi-box__num">${timeStr}</span>
            <span class="kpi-box__label">Bureaucracy Survived</span>
          </div>
          <div class="kpi-box">
            <span class="kpi-box__num">${st.noAttempts}</span>
            <span class="kpi-box__label">NO Chases</span>
          </div>
          <div class="kpi-box">
            <span class="kpi-box__num">${st.examWrongTotal}</span>
            <span class="kpi-box__label">Exam Infractions</span>
          </div>
          <div class="kpi-box">
            <span class="kpi-box__num">${st.achievements.length}/${ACHIEVEMENTS.length}</span>
            <span class="kpi-box__label">Commendations</span>
          </div>
        </div>

        <hr style="border:none;border-top:2px dashed #c8a86b;margin:1.6rem 0" />

        <div style="text-align:left">
          <h3 style="font-family:var(--font-serif);color:#6f1d2e;margin:0 0 0.35rem">Redeem Your Date Voucher</h3>
          <p style="font-size:0.88rem;color:#55483a;margin:0 0 0.75rem">Pick your favorite itinerary, add any requests, and copy/print your official receipt!</p>

          <div class="date-voucher-grid">
            ${aCfg.dateIdeas.map((d) => `
              <button type="button" class="voucher-card ${st.selectedDateIdea === d.id ? 'is-selected' : ''}" data-idea="${escapeHtml(d.id)}">
                <span style="font-family:var(--font-mono);font-size:0.66rem;color:#8a6421">${escapeHtml(d.tag)}</span>
                <strong>${escapeHtml(d.title)}</strong>
                <span style="font-size:0.82rem;color:#4a3d34">${escapeHtml(d.description)}</span>
              </button>
            `).join('')}
          </div>

          <div style="margin-top:0.85rem">
            <div class="field">
              <label for="plan-note">Special Requests / Cravings / Notes</label>
              <input type="text" id="plan-note" value="${escapeHtml(st.customDateNote)}" placeholder="e.g., Thai food, extra fries, no geese..." />
            </div>
          </div>
        </div>

        <div class="notice-box notice-box--success" style="text-align:left;font-family:var(--font-mono);font-size:0.8rem">
          <strong>SELECTED VOUCHER:</strong> ${escapeHtml(idea?.title || '')}
          ${st.customDateNote ? `<br /><strong>NOTE:</strong> ${escapeHtml(st.customDateNote)}` : ''}
        </div>

        <div class="action-row no-print" style="justify-content:center">
          <button type="button" class="btn btn-success btn-lg" id="btn-copy-receipt">📋 Copy Date Receipt</button>
          <button type="button" class="btn btn-primary" id="btn-print-cert">🖨 Print / Save PDF</button>
          <button type="button" class="btn btn-secondary" id="btn-replay-portal">↺ Replay From Start</button>
        </div>
      </article>
    `;

    root.querySelectorAll('[data-idea]').forEach((btn) => {
      btn.addEventListener('click', () => {
        playStamp();
        updateState({ selectedDateIdea: btn.dataset.idea });
        render();
      });
    });

    root.querySelector('#plan-note').addEventListener('input', (e) => {
      updateState({ customDateNote: e.target.value });
    });

    root.querySelector('#btn-copy-receipt').addEventListener('click', async () => {
      playClick();
      const cur = getState();
      const sel = aCfg.dateIdeas.find((d) => d.id === cur.selectedDateIdea) || aCfg.dateIdeas[0];
      const receipt = [
        `DEPARTMENT OF ROMANTIC AFFAIRS — OFFICIAL APPROVAL RECEIPT`,
        `Case: ${config.personal.caseNumber}`,
        `Applicant: ${cur.applicantName}${cur.nickname ? ` ("${cur.nickname}")` : ''}`,
        `Status: APPROVED`,
        `Date Plan: ${sel.title}`,
        cur.customDateNote ? `Special Request: ${cur.customDateNote}` : null,
        `NO-Button Chases: ${cur.noAttempts} | Goose Shoos: ${cur.gooseShoos} | Time: ${timeStr}`,
      ].filter(Boolean).join('\n');

      try {
        await navigator.clipboard.writeText(receipt);
        showToast({ title: 'RECEIPT COPIED', message: 'Send it straight to me!', variant: 'success' });
      } catch {
        showToast({ title: 'MANUAL COPY', message: receipt, variant: 'info', durationMs: 8000 });
      }
    });

    root.querySelector('#btn-print-cert').addEventListener('click', () => {
      window.print();
    });

    root.querySelector('#btn-replay-portal').addEventListener('click', () => {
      document.body.classList.remove('theme-approved');
      resetState();
      navigateTo('portal');
    });
  };

  render();
}
