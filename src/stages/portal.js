/**
 * STAGE 0: Federal Portal Landing (DRA)
 */
import { config, interpolate } from '../../config/index.js';
import { getState, markStageDone } from '../core/state.js';
import { escapeHtml, showStampBanner } from '../core/ui.js';
import { showCookieNightmare, runFakeLoader } from '../core/annoyances.js';
import { playClick } from '../core/audio.js';

export function renderPortalStage(root, navigateTo) {
  const s = getState();
  const depts = Object.values(config.copy.departments).filter((d) => d.code !== 'B-00');

  root.innerHTML = `
    <article class="paper-card">
      <div class="paper-card__header">
        <div>
          <span class="form-code">PORTAL ENTRY · FORM DRA-000</span>
          <h2 class="stage-title">Official Date Authorization Portal</h2>
          <p class="stage-subtitle">
            Welcome, <strong>${escapeHtml(s.applicantName || config.personal.applicantName)}</strong>. You are applying for federal clearance regarding <strong>one (1) date</strong> with ${escapeHtml(config.personal.senderName)}.
          </p>
        </div>
        <span class="rubber-stamp">PRIORITY FILE</span>
      </div>

      <div class="portal-hero">
        <div>
          <p style="margin-top:0">
            Asking someone out should logically take one text message. Regrettably, an interagency committee got involved and converted this simple invitation into twelve mandatory forms, three quizzes, one suspiciously tiny checkbox, and an unresolved waterfowl incident.
          </p>
          <div class="portal-kpis">
            <div class="kpi-box">
              <span class="kpi-box__num">12</span>
              <span class="kpi-box__label">Bureaucratic Stages</span>
            </div>
            <div class="kpi-box">
              <span class="kpi-box__num">1</span>
              <span class="kpi-box__label">Sole Applicant (You)</span>
            </div>
            <div class="kpi-box">
              <span class="kpi-box__num">11</span>
              <span class="kpi-box__label">Commendations</span>
            </div>
          </div>
          <div class="notice-box notice-box--warn">
            <strong>Processing Notice:</strong> Your application is important to us. Our systems are currently processing an unreasonable amount of paperwork (specifically 47,291 requests because the DRA forgot to close open ports).
          </div>
          <div class="action-row">
            <button type="button" class="btn btn-primary btn-lg" id="btn-start-application">
              Begin Official Application (Form DRA-1040-R) →
            </button>
            <button type="button" class="btn btn-secondary btn-sm" id="btn-review-cookies">
              Re-open Fake Cookie Maze
            </button>
          </div>
        </div>

        <aside class="portal-dossier">
          <h3>MANILA DOCKET // ${escapeHtml(config.personal.caseNumber)}</h3>
          <ul>
            <li><strong>Petitioner:</strong> ${escapeHtml(config.personal.senderName)}</li>
            <li><strong>Request:</strong> One date</li>
            <li><strong>Security Level:</strong> Arturo levels of annoying</li>
            <li><strong>Location Tracking:</strong> You can count on it</li>
            <li><strong>Goose Status:</strong> Active</li>
          </ul>
          <p style="font-family:var(--font-hand);font-size:1.15rem;margin:0.8rem 0 0;color:#6f1d2e">
            "Prepared with entirely too much effort and love just to annoy you."
          </p>
        </aside>
      </div>

      <h3 style="font-family:var(--font-serif);margin:1.7rem 0 0.4rem;color:var(--navy-900)">
        Participating Fictional Departments
      </h3>
      <p style="margin:0 0 0.5rem;font-size:0.84rem;color:var(--ink-500)">
        None of these departments communicate with each other. Expect your file to be forwarded aggressively.
      </p>
      <div class="dept-directory">
        ${depts.map((d) => `
          <div class="dept-card" style="border-top-color:${escapeHtml(d.color)}">
            <strong style="color:${escapeHtml(d.color)}">${escapeHtml(d.code)} — ${escapeHtml(d.name)}</strong>
            <span>${escapeHtml(d.blurb)}</span>
          </div>
        `).join('')}
      </div>
    </article>
  `;

  // Fire the Cookie Consent Nightmare gently shortly after entering
  if (!s.cookieChoice && !s.calmMode) {
    setTimeout(() => showCookieNightmare(), 450);
  }

  root.querySelector('#btn-review-cookies').addEventListener('click', () => {
    playClick();
    showCookieNightmare({ force: true });
  });

  root.querySelector('#btn-start-application').addEventListener('click', () => {
    playClick();
    runFakeLoader('portalStart', () => {
      markStageDone('portal', 'intake');
      showStampBanner(interpolate('Case {{caseNumber}} accepted for intake! Routing to Form DRA-1040-R.'));
      navigateTo('intake');
    });
  });
}
