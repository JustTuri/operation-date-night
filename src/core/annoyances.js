/**
 * ANNOYING MODERN WEBSITE PATTERNS (Theatrical, Safe & Accessible)
 * ---------------------------------------------------------------------------
 * - Cookie Consent Nightmare (explicitly zero real tracking!)
 * - Unsolicited Newsletter Popup
 * - Stuck-at-98/99% Fake Loaders (fast visual gag, never real long waits!)
 * - Fake HTTP Error Splashes
 * - Useless Federal Chatbot (CLIPPY-GS1)
 */
import { config } from '../../config/index.js';
import { getState, updateState } from './state.js';
import { escapeHtml, showToast } from './ui.js';
import { playClick, playError, playStamp } from './audio.js';
import { grantAchievement } from './achievements.js';

function getPopupLayer() {
  return document.getElementById('popup-layer');
}

/**
 * Multi-step Cookie Consent Nightmare (runs once until answered)
 */
export function showCookieNightmare({ force = false } = {}) {
  if (!config.api.features.cookieNightmare && !force) return;
  if (getState().calmMode && !force) return;
  if (getState().cookieChoice && !force) return;

  const layer = getPopupLayer();
  if (!layer) return;

  const ck = config.copy.cookieNightmare;
  const savedPrefs = getState().cookiePrefs || {};
  const draftPrefs = {};
  ck.categories.forEach((c) => {
    draftPrefs[c.id] = c.locked ? true : savedPrefs[c.id] !== false;
  });
  let rejectStep = 0;

  const render = () => {
    const win = document.createElement('div');
    win.className = 'retro-window';
    win.setAttribute('role', 'dialog');
    win.setAttribute('aria-modal', 'true');

    if (rejectStep === 0) {
      win.innerHTML = `
        <div class="retro-window__bar">
          <span>🍪 ${escapeHtml(ck.title)}</span>
          <button type="button" class="retro-window__close" data-act="close" aria-label="Close">?</button>
        </div>
        <div class="retro-window__body">
          <p style="margin-top:0;font-size:0.83rem">${escapeHtml(ck.intro)}</p>
          <div class="cookie-options">
            ${ck.categories.map((c) => `
              <label class="cookie-row">
                <div>
                  <strong>${escapeHtml(c.label)}</strong>
                  <div style="font-size:0.75rem;color:#4e5563">${escapeHtml(c.desc)}</div>
                </div>
                <input type="checkbox" data-cookie-id="${escapeHtml(c.id)}" ${draftPrefs[c.id] ? 'checked' : ''} ${c.locked ? 'disabled' : ''} />
              </label>
            `).join('')}
          </div>
          <div style="display:flex;justify-content:space-between;align-items:center;gap:0.45rem;flex-wrap:wrap;margin-top:0.8rem">
            <button type="button" class="btn btn-secondary btn-sm" data-act="reject">Reject All Optional</button>
            <button type="button" class="btn btn-primary btn-sm" data-act="save">Save Selected</button>
            <button type="button" class="btn btn-success btn-sm" data-act="accept">Accept All</button>
          </div>
        </div>
      `;
    } else if (rejectStep === 1) {
      win.innerHTML = `
        <div class="retro-window__bar">
          <span>⚠️ Cookie Rejection Subcommittee — Step 2 of 3</span>
          <button type="button" class="retro-window__close" data-act="accept" aria-label="Accept">×</button>
        </div>
        <div class="retro-window__body">
          <p style="margin-top:0">${escapeHtml(ck.rejectStep1Msg)}</p>
          <label style="display:flex;gap:0.45rem;font-size:0.82rem;margin:0.7rem 0">
            <input type="checkbox" id="ck-confirm-box" />
            <span>I accept that cutting the goose's crumb budget is entirely on me.</span>
          </label>
          <div style="display:flex;justify-content:space-between;gap:0.5rem;flex-wrap:wrap">
            <button type="button" class="btn btn-secondary btn-sm" data-act="reject2">Continue Rejecting →</button>
            <button type="button" class="btn btn-success btn-sm" data-act="accept">Give Up &amp; Accept All</button>
          </div>
        </div>
      `;
    } else {
      win.innerHTML = `
        <div class="retro-window__bar">
          <span>🛑 Final Cookie Appeal — Step 3 of 3</span>
        </div>
        <div class="retro-window__body">
          <p style="margin-top:0">${escapeHtml(ck.rejectStep2Msg)}</p>
          <div style="display:flex;justify-content:space-between;gap:0.5rem;flex-wrap:wrap">
            <button type="button" class="btn btn-danger btn-sm" data-act="confirmReject">Yes, Bring On The Chaos</button>
            <button type="button" class="btn btn-success btn-sm" data-act="accept">Fine, Accept Protection Cookies</button>
          </div>
        </div>
      `;
    }

    layer.innerHTML = '';
    layer.appendChild(win);

    win.querySelectorAll('[data-cookie-id]').forEach((chk) => {
      chk.addEventListener('change', () => {
        draftPrefs[chk.dataset.cookieId] = chk.checked;
      });
    });

    win.querySelector('[data-act="close"]')?.addEventListener('click', () => {
      playError();
      showToast({
        title: 'NICE TRY',
        message: 'That button is decorative. Pick Accept, Save, or Reject below!',
        variant: 'warn',
        dept: 'OUAP',
      });
    });

    win.querySelector('[data-act="accept"]')?.addEventListener('click', () => {
      playStamp();
      const allOn = {};
      ck.categories.forEach((c) => { allOn[c.id] = true; });
      updateState({ cookieChoice: 'accepted', cookiePrefs: allOn });
      grantAchievement('cookie_survivor');
      layer.innerHTML = '';
      showToast({ title: 'COOKIE NOTICE', message: ck.acceptedToast, variant: 'info', dept: 'DRA' });
    });

    win.querySelector('[data-act="save"]')?.addEventListener('click', () => {
      playStamp();
      const rejectedCount = ck.categories.filter((c) => !c.locked && !draftPrefs[c.id]).length;
      const choice = rejectedCount === 0 ? 'accepted' : rejectedCount === ck.categories.filter((c) => !c.locked).length ? 'rejected' : 'custom';
      updateState({ cookieChoice: choice, cookiePrefs: { ...draftPrefs } });
      grantAchievement('cookie_survivor');
      layer.innerHTML = '';
      showToast({
        title: rejectedCount > 0 ? 'CHAOS ARMED' : 'COOKIE NOTICE',
        message:
          rejectedCount === 0
            ? ck.acceptedToast
            : rejectedCount === ck.categories.filter((c) => !c.locked).length
            ? ck.rejectedToast
            : `${ck.customToast} (${rejectedCount} disabled)`,
        variant: rejectedCount > 0 ? 'urgent' : 'info',
        dept: rejectedCount > 0 ? 'OUAP' : 'DRA',
      });
    });

    win.querySelector('[data-act="reject"]')?.addEventListener('click', () => {
      playClick();
      rejectStep = 1;
      render();
    });

    win.querySelector('[data-act="reject2"]')?.addEventListener('click', () => {
      const box = win.querySelector('#ck-confirm-box');
      if (!box?.checked) {
        playError();
        win.classList.add('shake');
        setTimeout(() => win.classList.remove('shake'), 380);
        return;
      }
      playClick();
      rejectStep = 2;
      render();
    });

    win.querySelector('[data-act="confirmReject"]')?.addEventListener('click', () => {
      playStamp();
      const allOff = {};
      ck.categories.forEach((c) => { allOff[c.id] = Boolean(c.locked); });
      updateState({ cookieChoice: 'rejected', cookiePrefs: allOff });
      grantAchievement('cookie_survivor');
      layer.innerHTML = '';
      showToast({ title: 'FERAL MODE ENABLED', message: ck.rejectedToast, variant: 'urgent', dept: 'OUAP', durationMs: 5600 });
    });
  };

  render();
}

/**
 * Unsolicited Newsletter Popup with sarcastic multi-click dismiss
 */
export function showNewsletterPopup() {
  if (!config.api.features.newsletterPopup || getState().calmMode) return;
  const layer = getPopupLayer();
  if (!layer || layer.children.length > 0) return;

  const nl = config.copy.newsletter;
  let step = 0;

  const render = () => {
    const win = document.createElement('div');
    win.className = 'retro-window';
    win.setAttribute('role', 'dialog');
    win.setAttribute('aria-modal', 'true');
    win.innerHTML = `
      <div class="retro-window__bar">
        <span>📰 WAIT!! BEFORE YOU FILL OUT THAT FORM</span>
        <button type="button" class="retro-window__close" data-act="x">×</button>
      </div>
      <div class="retro-window__body">
        <h3 style="margin:0 0 0.35rem;font-family:var(--font-serif);color:#0b1f3a">${escapeHtml(nl.title)}</h3>
        <p style="margin:0 0 0.5rem;font-size:0.84rem">${escapeHtml(nl.subtitle)}</p>
        <p style="margin:0 0 0.85rem;font-size:0.78rem;color:#4e5563"><em>${escapeHtml(nl.pitch)}</em></p>
        <div class="field" style="margin-bottom:0.7rem">
          <input type="email" placeholder="totally.real.inbox@example.com" />
        </div>
        <div style="display:flex;flex-direction:column;gap:0.45rem">
          <button type="button" class="btn btn-primary" data-act="yes">${escapeHtml(nl.acceptLabel)}</button>
          <button type="button" class="btn btn-secondary btn-sm" data-act="no" style="font-size:0.74rem;opacity:0.8">
            ${escapeHtml(nl.declineSteps[step])}
          </button>
        </div>
      </div>
    `;

    layer.innerHTML = '';
    layer.appendChild(win);

    win.querySelector('[data-act="x"]').addEventListener('click', () => {
      playError();
      step = Math.min(step + 1, nl.declineSteps.length - 1);
      if (step >= nl.declineSteps.length - 1) {
        updateState({ newsletterDismissals: getState().newsletterDismissals + 1 });
        layer.innerHTML = '';
      } else {
        render();
      }
    });

    win.querySelector('[data-act="yes"]').addEventListener('click', async () => {
      const emailInput = win.querySelector('input[type="email"]');
      const email = emailInput ? emailInput.value.trim().toLowerCase() : '';
      const yesBtn = win.querySelector('[data-act="yes"]');
      const endpoint = (config.api.otpEndpoint || '').replace(/\/+$/, '');

      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
        playError();
        if (emailInput) {
          emailInput.style.borderColor = '#b42318';
          emailInput.focus();
        }
        showToast({
          title: 'EMAIL REQUIRED',
          message: 'Enter a real email address first so the Gazette can officially bother you (or hit decline below!).',
          variant: 'warn',
          dept: 'DRA',
        });
        return;
      }

      if (!endpoint) {
        playStamp();
        layer.innerHTML = '';
        showToast({
          title: 'SUBSCRIBED (OFFLINE)',
          message: 'No Worker endpoint configured yet — our fax printer ran out of paper.',
          variant: 'info',
          dept: 'DRA',
        });
        return;
      }

      try {
        yesBtn.disabled = true;
        yesBtn.textContent = 'Printing Issue #01...';
        const resp = await fetch(`${endpoint}/api/newsletter`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email }),
        });
        const data = await resp.json().catch(() => ({}));
        if (!resp.ok) {
          playError();
          yesBtn.disabled = false;
          yesBtn.textContent = nl.acceptLabel;
          showToast({
            title: 'GAZETTE ERROR',
            message: data.error || `Could not deliver Gazette (HTTP ${resp.status}).`,
            variant: 'urgent',
            dept: 'DRA',
          });
          return;
        }
        playStamp();
        layer.innerHTML = '';
        showToast({
          title: 'ISSUE #01 DELIVERED!',
          message: `The Federal Romance Gazette has been dispatched to ${email}. Check your inbox (and spam)!`,
          variant: 'success',
          dept: 'DRA',
          durationMs: 5600,
        });
      } catch {
        playError();
        yesBtn.disabled = false;
        yesBtn.textContent = nl.acceptLabel;
        showToast({
          title: 'GAZETTE ERROR',
          message: 'Could not reach the Gazette printing press. Try declining below if needed.',
          variant: 'urgent',
          dept: 'DRA',
        });
      }
    });

    win.querySelector('[data-act="no"]').addEventListener('click', () => {
      playClick();
      if (step < nl.declineSteps.length - 1) {
        step += 1;
        render();
      } else {
        updateState({ newsletterDismissals: getState().newsletterDismissals + 1 });
        layer.innerHTML = '';
        showToast({
          title: 'UNSUBSCRIBED',
          message: 'Fine. Returning you to the bureaucratic wasteland.',
          variant: 'warn',
          dept: 'OUAP',
        });
      }
    });
  };

  render();
}

/**
 * Stuck-at-98/99% Fake Loading Screen (snappy comedic timing: ~2.6s total!)
 */
export function runFakeLoader(sequenceKey, onDone) {
  const steps = config.copy.loaderSequences[sequenceKey];
  if (!config.api.features.fakeLoaders || getState().calmMode || !steps?.length) {
    onDone?.();
    return;
  }

  const layer = getPopupLayer();
  if (!layer) {
    onDone?.();
    return;
  }

  const win = document.createElement('div');
  win.className = 'retro-window';
  win.setAttribute('role', 'dialog');
  win.setAttribute('aria-modal', 'true');
  win.innerHTML = `
    <div class="retro-window__bar">
      <span>⏳ Federal Processing Utility v0.98b</span>
    </div>
    <div class="retro-window__body fake-loader">
      <strong id="loader-pct" style="font-family:var(--font-mono);font-size:1.3rem">0%</strong>
      <div class="fake-loader__bar">
        <div class="fake-loader__fill" id="loader-fill" style="width:0%"></div>
      </div>
      <div id="loader-msg" style="font-family:var(--font-mono);font-size:0.78rem;min-height:2.4em">Initializing...</div>
    </div>
  `;
  layer.innerHTML = '';
  layer.appendChild(win);

  const pctEl = win.querySelector('#loader-pct');
  const fillEl = win.querySelector('#loader-fill');
  const msgEl = win.querySelector('#loader-msg');

  let i = 0;
  const tick = () => {
    if (i >= steps.length) {
      layer.innerHTML = '';
      playStamp();
      onDone?.();
      return;
    }
    const s = steps[i];
    pctEl.textContent = `${s.pct}%`;
    fillEl.style.width = `${s.pct}%`;
    msgEl.textContent = s.text;
    if (i > 0 && s.pct < steps[i - 1].pct) playError();
    i += 1;
    setTimeout(tick, i === steps.length ? 360 : 520);
  };
  tick();
}

/**
 * Fake HTTP 418 / Routing Incident Modal
 */
export function showFakeHttpError(errorKey, onContinue) {
  const err = config.copy.fakeErrors[errorKey];
  if (!config.api.features.fakeHttpErrors || !err) {
    onContinue?.();
    return;
  }

  const layer = getPopupLayer();
  if (!layer) {
    onContinue?.();
    return;
  }

  playError();
  const win = document.createElement('div');
  win.className = 'retro-window';
  win.setAttribute('role', 'dialog');
  win.setAttribute('aria-modal', 'true');
  win.innerHTML = `
    <div class="retro-window__bar">
      <span>🚨 ${escapeHtml(err.code)} — SYSTEM INCIDENT</span>
    </div>
    <div class="retro-window__body">
      <div class="error-code-big">${escapeHtml(err.code)}</div>
      <h3 style="margin:0 0 0.45rem;font-family:var(--font-serif)">${escapeHtml(err.title)}</h3>
      <p style="margin:0 0 0.9rem;font-size:0.86rem">${escapeHtml(err.message)}</p>
      <div style="text-align:right">
        <button type="button" class="btn btn-primary" data-act="go">${escapeHtml(err.button)}</button>
      </div>
    </div>
  `;
  layer.innerHTML = '';
  layer.appendChild(win);

  win.querySelector('[data-act="go"]').addEventListener('click', () => {
    playClick();
    layer.innerHTML = '';
    onContinue?.();
  });
}

/**
 * Initialize Useless Corner Federal Chatbot (CLIPPY-GS1)
 */
export function initChatbot() {
  const widget = document.getElementById('chatbot-widget');
  if (!widget || !config.api.features.chatbot) return;
  widget.hidden = false;

  const fab = document.getElementById('btn-chatbot-fab');
  const panel = document.getElementById('chatbot-panel');
  const closeBtn = document.getElementById('btn-chatbot-close');
  const messagesEl = document.getElementById('chatbot-messages');
  const quickEl = document.getElementById('chatbot-quick');
  const form = document.getElementById('chatbot-form');
  const input = document.getElementById('chatbot-input');

  const botCfg = config.notifications.chatbot;
  let fallbackIdx = 0;

  const appendMsg = (text, who = 'bot') => {
    const div = document.createElement('div');
    div.className = `chat-msg chat-msg--${who}`;
    div.textContent = text;
    messagesEl.appendChild(div);
    messagesEl.scrollTop = messagesEl.scrollHeight;
  };

  appendMsg(botCfg.greeting, 'bot');

  botCfg.quickQuestions.forEach((q) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.textContent = q;
    btn.addEventListener('click', () => {
      playClick();
      appendMsg(q, 'user');
      setTimeout(() => appendMsg(botCfg.quickReplies[q] || botCfg.fallbacks[0], 'bot'), 260);
    });
    quickEl.appendChild(btn);
  });

  fab.addEventListener('click', () => {
    playClick();
    panel.hidden = !panel.hidden;
  });

  closeBtn.addEventListener('click', () => {
    playClick();
    panel.hidden = true;
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const val = input.value.trim();
    if (!val) return;
    input.value = '';
    appendMsg(val, 'user');
    playClick();
    setTimeout(() => {
      const reply = botCfg.fallbacks[fallbackIdx % botCfg.fallbacks.length];
      fallbackIdx += 1;
      appendMsg(reply, 'bot');
    }, 320);
  });
}
