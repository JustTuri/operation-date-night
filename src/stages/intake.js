/**
 * STAGE 1: Application Intake Form (DRA-1040-R)
 * Features dynamic nickname/vibe capture, absurd password requirements,
 * unsolicited newsletter popup, and a fake HTTP 418 routing incident.
 */
import { config } from '../../config/index.js';
import { getState, updateState, markStageDone } from '../core/state.js';
import { escapeHtml, showStampBanner } from '../core/ui.js';
import { showNewsletterPopup, showFakeHttpError } from '../core/annoyances.js';
import { playClick, playError } from '../core/audio.js';

export function renderIntakeStage(root, navigateTo) {
  const s = getState();

  root.innerHTML = `
    <article class="paper-card">
      <div class="paper-card__header">
        <div>
          <span class="form-code">FORM DRA-1040-R · INTAKE</span>
          <h2 class="stage-title">Applicant Profile &amp; Security Credentials</h2>
        </div>
        <span class="dept-pill" style="color:#0b1f3a">DEPT: DRA</span>
      </div>

      <form id="intake-form" novalidate>
        <div class="field-grid">
          <div class="field">
            <label for="in-name">Official Legal Name (First Name)</label>
            <input type="text" id="in-name" value="${escapeHtml(s.applicantName)}" required />
            <small>Used strictly for your approval certificate.</small>
          </div>
          <div class="field">
            <label for="in-nick">Preferred Codename / Nickname</label>
            <input type="text" id="in-nick" value="${escapeHtml(s.nickname)}" placeholder="e.g., La Patrona Butto" />
            <small>Optional, but respected by federal interns.</small>
          </div>
        </div>

        <div class="field">
          <label for="in-vibe">Requested Date Energy Classification</label>
          <select id="in-vibe">
            ${[
              'Cozy & Whimsy',
              'Dressed Up & Elegant',
              'Cafecito & Side Quests',
              'Surprise Me',
            ].map((v) => `<option value="${escapeHtml(v)}" ${s.desiredVibe === v ? 'selected' : ''}>${escapeHtml(v)}</option>`).join('')}
          </select>
        </div>

        <div class="field">
          <label for="in-pw">Create an Unnecessarily Complicated Password</label>
          <input type="text" id="in-pw" value="${escapeHtml(s.passwordComplaint)}" placeholder="Good luck. Read every rule carefully..." autocomplete="off" />
          <small>Note: Do not use a real password you care about. This is pure federal hazing.</small>
          <ul class="pw-rules" id="pw-rules">
            <li data-rule="len">○ Rule 1: At least 10 characters long</li>
            <li data-rule="upper">○ Rule 2: At least 2 UPPERCASE letters</li>
            <li data-rule="special">○ Rule 3: At least 1 special character (! ? @ # $ % &amp; *)</li>
            <li data-rule="noSpace">○ Rule 4: ZERO spaces allowed</li>
            <li data-rule="vibe">○ Rule 5: Must include "goose", "MCR", "whimsy", "jiji", "tostone", or "snoopy"</li>
            <li data-rule="sum">○ Rule 6: All digits in your password must add up to exactly 25 (current sum: 0)</li>
            <li data-rule="roman">○ Rule 7: Must contain an uppercase Roman numeral (I, V, X, L, C, D, or M)</li>
            <li data-rule="month">○ Rule 8: Must contain the name of the current month (${escapeHtml(new Date().toLocaleString('en-US', { month: 'long' }))})</li>
            <li data-rule="drink">○ Rule 9: Must include a snack or drink ("mochi", "zambos", "coffee", "wine", or "pho")</li>
          </ul>
        </div>

        <div id="intake-error" class="notice-box notice-box--error" hidden></div>

        <div class="action-row">
          <button type="submit" class="btn btn-primary btn-lg">Submit Form DRA-1040-R →</button>
          <button type="button" class="btn btn-secondary btn-sm" id="btn-trigger-newsletter">Preview Gazette Popup</button>
        </div>
      </form>
    </article>
  `;

  // Fire the obnoxious unsolicited newsletter popup once during intake
  if (s.newsletterDismissals === 0 && !s.calmMode) {
    setTimeout(() => {
      if (getState().currentStageId === 'intake') showNewsletterPopup();
    }, 1100);
  }

  root.querySelector('#btn-trigger-newsletter').addEventListener('click', () => {
    playClick();
    showNewsletterPopup();
  });

  const pwInput = root.querySelector('#in-pw');
  const currentMonth = new Date().toLocaleString('en-US', { month: 'long' });
  const checkRules = (val) => {
    const digits = val.match(/\d/g) || [];
    const digitSum = digits.reduce((acc, d) => acc + Number(d), 0);
    const upperCount = (val.match(/[A-Z]/g) || []).length;

    const r = {
      len: val.length >= 10,
      upper: upperCount >= 2,
      special: /[!?@#$%&*]/.test(val),
      noSpace: val.length > 0 && !/\s/.test(val),
      vibe: /goose|mcr|whimsy|jiji|tostone|snoopy/i.test(val),
      sum: digitSum === 25,
      roman: /[IVXLCDM]/.test(val),
      month: val.toLowerCase().includes(currentMonth.toLowerCase()),
      drink: /mochi|zambos|coffee|wine|pho/i.test(val),
    };

    Object.entries(r).forEach(([k, ok]) => {
      const li = root.querySelector(`[data-rule="${k}"]`);
      if (!li) return;
      li.className = ok ? 'ok' : 'bad';
      if (k === 'sum') {
        li.textContent = `${ok ? '✓' : '✗'} Rule 6: All digits in your password must add up to exactly 25 (current sum: ${digitSum})`;
      } else {
        li.textContent = (ok ? '✓ ' : '✗ ') + li.textContent.replace(/^[○✓✗]\s*/, '');
      }
    });

    return Object.values(r).every(Boolean);
  };

  if (pwInput.value) checkRules(pwInput.value);
  pwInput.addEventListener('input', () => checkRules(pwInput.value));

  root.querySelector('#intake-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const errBox = root.querySelector('#intake-error');
    const name = root.querySelector('#in-name').value.trim();
    const nick = root.querySelector('#in-nick').value.trim();
    const vibe = root.querySelector('#in-vibe').value;
    const pw = pwInput.value.trim();

    if (!name) {
      errBox.hidden = false;
      errBox.textContent = 'Form Error: Please enter a name so we know who to stamp APPROVED on!';
      playError();
      return;
    }

    if (!checkRules(pw)) {
      errBox.hidden = false;
      errBox.textContent = 'FDSA Password Tantrum: Please satisfy all 9 password rules above! (Double-check your digit sum equals 25 and no spaces.)';
      playError();
      root.querySelector('.paper-card').classList.add('shake');
      setTimeout(() => root.querySelector('.paper-card')?.classList.remove('shake'), 380);
      return;
    }

    errBox.hidden = true;
    updateState({
      applicantName: name,
      nickname: nick,
      desiredVibe: vibe,
      passwordComplaint: pw,
    });

    showFakeHttpError('intakeRouting', () => {
      markStageDone('intake', 'terms');
      showStampBanner(`Form DRA-1040-R forwarded from DRA → FBDA for "${nick || name}" (${vibe}).`);
      navigateTo('terms');
    });
  });
}
