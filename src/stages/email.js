/**
 * STAGE 4: Mandatory Email OTP Identity Verification (FDSA)
 * ---------------------------------------------------------------------------
 * Calls the real Cloudflare Worker + KV + Resend API defined in config/api.js.
 * ZERO silent frontend bypass! Cannot proceed unless verified by the server
 * (or explicitly configured devPreviewMode: true for local UI testing only).
 */
import { config } from '../../config/index.js';
import { getState, updateState, markStageDone } from '../core/state.js';
import { escapeHtml, showStampBanner, showToast } from '../core/ui.js';
import { playClick, playError, playStamp } from '../core/audio.js';

export function renderEmailStage(root, navigateTo) {
  const s = getState();
  const endpoint = (config.api.otpEndpoint || '').replace(/\/+$/, '');
  const devPreview = Boolean(config.api.devPreviewMode);
  const configured = Boolean(endpoint);

  let cooldownRemaining = 0;
  let cooldownTimer = null;

  const startCooldown = (secs) => {
    cooldownRemaining = secs;
    if (cooldownTimer) clearInterval(cooldownTimer);
    const btn = root.querySelector('#btn-send-otp');
    const tick = () => {
      if (!btn) {
        clearInterval(cooldownTimer);
        return;
      }
      if (cooldownRemaining <= 0) {
        clearInterval(cooldownTimer);
        btn.disabled = false;
        btn.textContent = 'Send 6-Digit Code';
      } else {
        btn.disabled = true;
        btn.textContent = `Resend in ${cooldownRemaining}s`;
        cooldownRemaining -= 1;
      }
    };
    tick();
    cooldownTimer = setInterval(tick, 1000);
  };

  root.innerHTML = `
    <article class="paper-card">
      <div class="paper-card__header">
        <div>
          <span class="form-code">FORM FDSA-OTP-6 · MANDATORY CHECK</span>
          <h2 class="stage-title">Federal Email OTP Identity Verification</h2>
          <p class="stage-subtitle">
            Enter your email address to receive a single-use 6-digit verification code.
          </p>
        </div>
        <span class="dept-pill" style="color:#b42318">DEPT: FDSA</span>
      </div>

      ${!configured && !devPreview ? `
        <div class="notice-box notice-box--warn">
          <strong>Backend Configuration Required:</strong> No live <code>otpEndpoint</code> is configured yet in <code>config/api.js</code>.
          Real email OTP verification requires deploying the included <strong>Cloudflare Worker + KV + Resend</strong> backend in <code>worker/</code>.
          <div style="margin-top:0.5rem;font-size:0.83rem">
            <em>For UI preview/testing before deployment only:</em> set <code>devPreviewMode: true</code> in <code>config/api.js</code> (never enable in production).
          </div>
        </div>
      ` : ''}

      ${devPreview ? `
        <div class="notice-box notice-box--error">
          <strong>⚠️ LOCAL DEV PREVIEW MODE ACTIVE:</strong> <code>config/api.js</code> has <code>devPreviewMode: true</code>. Disable before deploying to GitHub Pages!
        </div>
      ` : ''}

      ${s.emailVerified ? `
        <div class="notice-box notice-box--success">
          <strong>✓ VERIFIED:</strong> ${escapeHtml(s.verifiedEmail || 'Email confirmed')} passed FDSA Email OTP verification.
        </div>
      ` : `
        <form id="otp-request-form" class="field" style="max-width:460px">
          <label for="otp-email">Recipient Email Address</label>
          <div class="otp-input-row">
            <input type="email" id="otp-email" placeholder="you@example.com" value="${escapeHtml(s.verifiedEmail)}" required style="flex:1;min-width:220px" />
            <button type="submit" class="btn btn-primary" id="btn-send-otp" ${!configured && !devPreview ? 'disabled' : ''}>
              Send 6-Digit Code
            </button>
          </div>
          <small>Codes expire in ${config.api.otpExpiryMinutes} minutes, are single-use, and are never logged in plain text.</small>
        </form>

        <form id="otp-verify-form" class="field" style="max-width:460px;margin-top:1rem">
          <label for="otp-code">Enter 6-Digit Verification Code</label>
          <div class="otp-input-row">
            <input type="text" id="otp-code" class="otp-code-field" inputmode="numeric" maxlength="${config.api.otpLength}" placeholder="000000" autocomplete="one-time-code" />
            <button type="submit" class="btn btn-success" id="btn-verify-otp" ${!configured && !devPreview ? 'disabled' : ''}>
              Verify Code
            </button>
          </div>
        </form>
      `}

      <div id="otp-status" class="notice-box" hidden></div>

      <div class="action-row">
        <button type="button" class="btn btn-primary btn-lg" id="btn-email-next" ${s.emailVerified ? '' : 'disabled'}>
          Proceed to Relationship Exam →
        </button>
      </div>
    </article>
  `;

  const statusBox = root.querySelector('#otp-status');
  const nextBtn = root.querySelector('#btn-email-next');

  const setStatus = (text, kind = 'info') => {
    if (!statusBox) return;
    statusBox.hidden = false;
    statusBox.className = `notice-box ${kind === 'error' ? 'notice-box--error' : kind === 'success' ? 'notice-box--success' : 'notice-box--warn'}`;
    statusBox.textContent = text;
  };

  root.querySelector('#otp-request-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = root.querySelector('#otp-email').value.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
      playError();
      setStatus('Please enter a valid email address.', 'error');
      return;
    }

    if (devPreview && !configured) {
      playStamp();
      setStatus('DEV PREVIEW ONLY: Mock verification active. Configure worker/ for real email sending.', 'warn');
      updateState({ verifiedEmail: email });
      startCooldown(10);
      return;
    }

    try {
      const btn = root.querySelector('#btn-send-otp');
      btn.disabled = true;
      btn.textContent = 'Transmitting...';
      const resp = await fetch(`${endpoint}/api/otp/request`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const data = await resp.json().catch(() => ({}));
      if (!resp.ok) {
        playError();
        btn.disabled = false;
        btn.textContent = 'Send 6-Digit Code';
        setStatus(data.error || `Request failed (HTTP ${resp.status}).`, 'error');
        return;
      }
      playStamp();
      updateState({ verifiedEmail: email });
      setStatus(`Verification code dispatched to ${email}! Check your inbox (and spam folder).`, 'success');
      startCooldown(data.cooldownSeconds || config.api.resendCooldownSeconds);
    } catch {
      playError();
      const btn = root.querySelector('#btn-send-otp');
      if (btn) {
        btn.disabled = false;
        btn.textContent = 'Send 6-Digit Code';
      }
      setStatus('Could not reach the verification Worker. Double-check otpEndpoint and CORS settings.', 'error');
    }
  });

  root.querySelector('#otp-verify-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = root.querySelector('#otp-email').value.trim().toLowerCase();
    const code = root.querySelector('#otp-code').value.trim();

    if (!/^\d{6}$/.test(code)) {
      playError();
      setStatus('Enter the exact 6-digit numerical code.', 'error');
      return;
    }

    if (devPreview && !configured) {
      playStamp();
      updateState({ emailVerified: true, verifiedEmail: email, verificationToken: 'dev-preview-only' });
      setStatus('DEV PREVIEW ONLY: Marked verified for local UI preview.', 'success');
      nextBtn.disabled = false;
      showToast({ title: 'DEV PREVIEW', message: 'Verification bypassed ONLY because devPreviewMode is true.', variant: 'warn' });
      return;
    }

    try {
      const resp = await fetch(`${endpoint}/api/otp/verify`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, code }),
      });
      const data = await resp.json().catch(() => ({}));
      if (!resp.ok || !data.verified) {
        playError();
        setStatus(data.error || 'Invalid or expired code. Please check your inbox and try again.', 'error');
        return;
      }
      playStamp();
      updateState({ emailVerified: true, verifiedEmail: email, verificationToken: data.sessionToken || 'verified' });
      setStatus('Identity verified! Federal Digital Security Administration cleared your dossier.', 'success');
      nextBtn.disabled = false;
    } catch {
      playError();
      setStatus('Network error contacting verification server. Please try again.', 'error');
    }
  });

  nextBtn.addEventListener('click', () => {
    if (!getState().emailVerified) {
      playError();
      return;
    }
    playClick();
    markStageDone('email', 'exam');
    showStampBanner('FDSA Email OTP verified! Forwarding dossier to OEC Exam Hall.');
    navigateTo('exam');
  });
}
