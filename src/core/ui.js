/**
 * REUSABLE UI HELPERS — Toasts, Modals, Confetti, Safe Escaping & Asset Fallbacks
 */
import { config } from '../../config/index.js';
import { playClick, playStamp, playSuccess } from './audio.js';

export function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function attachImageFallback(imgEl, label = 'Image unavailable') {
  if (!imgEl) return;
  imgEl.addEventListener('error', () => {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 200"><rect width="320" height="200" fill="#ede4ce"/><rect x="10" y="10" width="300" height="180" fill="none" stroke="#8a7a5c" stroke-width="2" stroke-dasharray="6 4"/><text x="160" y="96" text-anchor="middle" font-family="monospace" font-size="13" fill="#333">${escapeHtml(label)}</text><text x="160" y="120" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#666">Check path in config/media.js</text></svg>`;
    imgEl.src = `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
  }, { once: true });
}

export function showToast({ title = 'NOTICE', message = '', variant = 'info', dept = null, durationMs = 5200 }) {
  const stack = document.getElementById('notification-stack');
  if (!stack) return;

  // Keep toast stack neat & never unbounded
  while (stack.children.length >= 4) {
    stack.firstElementChild.remove();
  }

  const el = document.createElement('div');
  el.className = `toast toast--${variant}`;
  const deptBadge = dept ? `[${escapeHtml(dept)}] ` : '';
  el.innerHTML = `
    <div class="toast__head">
      <span>${deptBadge}${escapeHtml(title)}</span>
      <button type="button" class="toast__close" aria-label="Dismiss notification">×</button>
    </div>
    <div>${escapeHtml(message)}</div>
  `;

  el.querySelector('.toast__close').addEventListener('click', () => el.remove());
  stack.appendChild(el);

  if (durationMs > 0) {
    setTimeout(() => {
      if (el.isConnected) el.remove();
    }, durationMs);
  }
}

export function showModal({ title, htmlContent, buttons = [{ label: 'Close', className: 'btn-primary' }], onClose = null, dismissible = true }) {
  const layer = document.getElementById('modal-layer');
  if (!layer) return () => {};
  layer.innerHTML = '';

  const card = document.createElement('div');
  card.className = 'modal-card';
  card.setAttribute('role', 'dialog');
  card.setAttribute('aria-modal', 'true');
  card.innerHTML = `
    <div class="modal-card__head">
      <h3>${escapeHtml(title)}</h3>
      ${dismissible ? '<button type="button" class="chatbot-close" data-modal-close aria-label="Close dialog">×</button>' : ''}
    </div>
    <div class="modal-card__body">${htmlContent}</div>
    <div class="modal-card__foot"></div>
  `;

  const close = () => {
    layer.innerHTML = '';
    onClose?.();
  };

  if (dismissible) {
    card.querySelector('[data-modal-close]')?.addEventListener('click', () => {
      playClick();
      close();
    });
  }

  const foot = card.querySelector('.modal-card__foot');
  buttons.forEach((btnDef) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = `btn ${btnDef.className || 'btn-secondary'}`;
    b.textContent = btnDef.label;
    b.addEventListener('click', () => {
      playClick();
      const result = btnDef.onClick?.({ close, card });
      if (result !== false && !btnDef.keepOpen) close();
    });
    foot.appendChild(b);
  });

  layer.appendChild(card);
  return close;
}

export function renderTermsMarkup() {
  const t = config.terms;
  const parts = [];
  t.sections.forEach((sec, idx) => {
    parts.push(`<h3>${escapeHtml(sec.heading)}</h3>`);
    if (sec.highlightClause) {
      parts.push(`<div class="terms-clause-highlight">📌 ${escapeHtml(sec.highlightClause)}</div>`);
    }
    sec.paragraphs.forEach((p) => {
      parts.push(`<p>${escapeHtml(p)}</p>`);
    });
    // Insert original humorous interlude right after Section 6!
    if (idx === 5 && t.customInterlude) {
      parts.push(`
        <div class="terms-interlude">
          <strong>${escapeHtml(t.customInterlude.heading)}</strong>
          ${t.customInterlude.lines.map((line) => `<p>${escapeHtml(line)}</p>`).join('')}
          <small>— ${escapeHtml(t.customInterlude.attribution)}</small>
        </div>
      `);
    }
  });
  return parts.join('');
}

export function openTermsReferenceModal() {
  showModal({
    title: `${config.terms.formCode} — Reference Copy`,
    htmlContent: `<div style="font-size:0.88rem;line-height:1.6">${renderTermsMarkup()}</div>`,
    buttons: [{ label: 'Close Document', className: 'btn-primary' }],
  });
}

export function triggerConfetti(count = 75) {
  const layer = document.getElementById('confetti-layer');
  if (!layer) return;
  const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  if (prefersReduced) return;

  const colors = ['#b42318', '#1e5e3e', '#d7b46a', '#0b1f3a', '#e8a2ad', '#fff8eb'];
  layer.innerHTML = '';

  for (let i = 0; i < count; i++) {
    const piece = document.createElement('div');
    piece.className = 'confetti-piece';
    piece.style.left = `${Math.random() * 100}%`;
    piece.style.background = colors[i % colors.length];
    piece.style.animationDuration = `${2.4 + Math.random() * 2.8}s`;
    piece.style.animationDelay = `${Math.random() * 0.65}s`;
    piece.style.transform = `rotate(${Math.random() * 360}deg)`;
    layer.appendChild(piece);
  }

  playSuccess();
  setTimeout(() => {
    layer.innerHTML = '';
  }, 6200);
}

export function showStampBanner(text, green = false) {
  const ribbon = document.getElementById('routing-ribbon');
  if (!ribbon) return;
  ribbon.hidden = false;
  ribbon.innerHTML = `
    <span>${escapeHtml(text)}</span>
    <span class="rubber-stamp ${green ? 'rubber-stamp--green' : ''} stamp-slam" style="font-size:0.68rem;padding:0.15rem 0.5rem;">
      ${green ? 'CLEARED' : 'ROUTED'}
    </span>
  `;
  playStamp();
}
