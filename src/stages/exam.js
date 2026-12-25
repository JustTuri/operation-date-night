/**
 * STAGE 5: Relationship Knowledge Examination (OEC)
 * STRICT MODE: Wrong answers NEVER advance! Shows sarcastic feedback,
 * shakes card, and unlocks progressive hints after repeated tries.
 */
import { config } from '../../config/index.js';
import { getState, updateState, markStageDone } from '../core/state.js';
import { createExamSession, submitExamAttempt } from '../games/examEngine.js';
import { escapeHtml, openTermsReferenceModal, showStampBanner } from '../core/ui.js';
import { grantAchievement } from '../core/achievements.js';
import { playClick, playError, playStamp } from '../core/audio.js';

export function renderExamStage(root, navigateTo) {
  let session = createExamSession(
    config.games.exam.questions,
    config.games.exam.hintsUnlockAfterAttempts
  );
  let feedbackHtml = '';
  let hintText = null;
  let lastWasRight = false;

  const render = () => {
    const q = session.questions[session.currentIndex];
    const attempts = session.attemptsByQuestion[q.id] || 0;

    if (session.completed) {
      grantAchievement('exam_ace');
      root.innerHTML = `
        <article class="paper-card" style="text-align:center">
          <span class="form-code">OEC EXAM REPORT · PASSED</span>
          <h2 class="stage-title">Relationship Knowledge Certified</h2>
          <p class="stage-subtitle" style="margin:0.5rem auto 1.2rem">
            You answered all ${session.questions.length} questions accurately (total sarcastic infractions logged: <strong>${session.wrongTotal}</strong>).
          </p>
          <div class="rubber-stamp rubber-stamp--green stamp-slam" style="margin-bottom:1.2rem">PASSED</div>
          <div>
            <button type="button" class="btn btn-primary btn-lg" id="btn-exam-next">
              Proceed to Micro-Certification →
            </button>
          </div>
        </article>
      `;
      root.querySelector('#btn-exam-next').addEventListener('click', () => {
        playClick();
        markStageDone('exam', 'micro');
        showStampBanner('OEC Exam Passed! Transferring to OUAP (brace yourself).');
        navigateTo('micro');
      });
      return;
    }

    root.innerHTML = `
      <article class="paper-card">
        <div class="paper-card__header">
          <div>
            <span class="form-code">OEC-EXAM · PROCTORED</span>
            <h2 class="stage-title">Relationship Knowledge Examination</h2>
          </div>
          <span class="dept-pill" style="color:#6b21a8">DEPT: OEC</span>
        </div>

        <div class="exam-progress">
          <span>Question ${session.currentIndex + 1} of ${session.questions.length}</span>
          <span>Infractions: <strong>${session.wrongTotal}</strong></span>
          <button type="button" class="btn btn-secondary btn-sm" id="btn-exam-terms">📜 Re-open Terms (DRA-TC)</button>
        </div>

        <h3 style="font-family:var(--font-serif);margin:0.4rem 0 0.9rem;font-size:1.15rem">
          ${escapeHtml(q.prompt)}
        </h3>

        ${q.type === 'choice' ? `
          <div class="exam-options">
            ${q.options.map((opt, idx) => `
              <button type="button" class="exam-option" data-choice="${idx}">
                <span style="font-family:var(--font-mono);font-weight:700">${String.fromCharCode(65 + idx)}.</span>
                <span>${escapeHtml(opt)}</span>
              </button>
            `).join('')}
          </div>
        ` : `
          <form id="exam-text-form" class="field" style="max-width:440px">
            <label for="exam-text-input">Official Written Response</label>
            <div class="otp-input-row">
              <input type="text" id="exam-text-input" placeholder="Type answer..." autocomplete="off" style="flex:1" />
              <button type="submit" class="btn btn-primary">Submit Answer</button>
            </div>
            <small>Case-insensitive. Wrong answers will remain on this question.</small>
          </form>
        `}

        ${feedbackHtml}
        ${hintText ? `<div class="notice-box notice-box--warn"><strong>Unlocked Hint (attempt ${attempts}):</strong> ${escapeHtml(hintText)}</div>` : ''}
      </article>
    `;

    root.querySelector('#btn-exam-terms').addEventListener('click', () => {
      playClick();
      openTermsReferenceModal();
    });

    const handleSubmit = (val) => {
      const result = submitExamAttempt(session, val, config.games.exam.wrongFeedbackPool);
      session = result.session;
      updateState({ examWrongTotal: session.wrongTotal });

      if (!result.ok) {
        playError();
        lastWasRight = false;
        feedbackHtml = `<div class="notice-box notice-box--error"><strong>DENIED:</strong> ${escapeHtml(result.feedback)}</div>`;
        hintText = result.showHint ? result.hint : null;
        render();
        root.querySelector('.paper-card')?.classList.add('shake');
        setTimeout(() => root.querySelector('.paper-card')?.classList.remove('shake'), 380);
      } else {
        playStamp();
        lastWasRight = true;
        feedbackHtml = `<div class="notice-box notice-box--success"><strong>✓ CORRECT:</strong> ${escapeHtml(result.explanation)}</div>`;
        hintText = null;
        render();
      }
    };

    root.querySelectorAll('[data-choice]').forEach((btn) => {
      btn.addEventListener('click', () => handleSubmit(Number(btn.dataset.choice)));
    });

    root.querySelector('#exam-text-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      handleSubmit(root.querySelector('#exam-text-input').value);
    });

    if (lastWasRight) {
      setTimeout(() => {
        lastWasRight = false;
      }, 200);
    }
  };

  render();
}
