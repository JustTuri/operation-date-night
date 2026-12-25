/**
 * AGENT HONK — THE IN-UNIVERSE FEDERAL AUDIT GOOSE VIRUS
 * ("Operation Waterfowl-07", OUAP Basement B)
 * ---------------------------------------------------------------------------
 * Features:
 * - Animated custom SVG goose that waddles smoothly across the viewport
 * - Leaves fading muddy webbed footprints
 * - Synthesized dual-oscillator HONK! + speech bubbles
 * - Drags in draggable sticky notes, fake OUAP memos & customizable meme cards
 * - Playfully hijacks a DECOY visual cursor (never freezes or traps the OS mouse!)
 * - Click goose to shoo (feather puff + achievement), toss breadcrumbs, or contain
 * - Wears a tiny red bow tie during Stage 11 (APPLICATION APPROVED)!
 */
import { config } from '../../config/index.js';
import { getState, updateState } from './state.js';
import { playHonk, playClick } from './audio.js';
import { escapeHtml, showToast, attachImageFallback } from './ui.js';
import { grantAchievement } from './achievements.js';

let layer = null;
let gooseEl = null;
let controlStrip = null;
let speechEl = null;
let decoyCursorEl = null;

let active = false;
let bowTieMode = false;
let raidTimer = null;
let rafId = null;
let noteIndex = 0;
let lastFootprintAt = 0;
let lastBarkAt = 0;
let calmUntil = 0;
let decoyActiveUntil = 0;
let interceptUntil = 0;
let nextInterceptAt = 0;
let interceptActive = false;

let pos = { x: -90, y: 180 };
let target = { x: 260, y: 220 };
let pointer = { x: 300, y: 240 };

function gooseSvg(withBowTie = false) {
  return `
    <svg viewBox="0 0 90 90" width="74" height="74" xmlns="http://www.w3.org/2000/svg">
      <!-- Webbed feet -->
      <path d="M36 74 L30 82 L40 80 L43 74 Z" fill="#e67a00" stroke="#1a1f2b" stroke-width="2"/>
      <path d="M50 74 L48 82 L58 80 L55 74 Z" fill="#e67a00" stroke="#1a1f2b" stroke-width="2"/>
      <!-- Tail feathers -->
      <path d="M12 52 Q8 42 20 44 L28 54 Z" fill="#f7f5f0" stroke="#1a1f2b" stroke-width="2.5"/>
      <!-- Plump body -->
      <ellipse cx="42" cy="56" rx="26" ry="18" fill="#ffffff" stroke="#1a1f2b" stroke-width="2.8"/>
      <!-- Subtle wing crease -->
      <path d="M26 53 Q42 64 56 54" fill="none" stroke="#c8c2b6" stroke-width="2.2" stroke-linecap="round"/>
      <!-- Long neck & head -->
      <path d="M54 48 C58 28 60 12 69 12 C78 12 78 24 68 31 C64 36 64 46 62 54" fill="#ffffff" stroke="#1a1f2b" stroke-width="2.8"/>
      <!-- Tiny GS-14 badge clip -->
      <rect x="33" y="50" width="11" height="8" rx="1" fill="#0b1f3a"/>
      <rect x="35" y="52" width="7" height="2" fill="#d7b46a"/>
      <!-- Angry/silly eyebrow & eye -->
      <circle cx="69" cy="19" r="2.7" fill="#1a1f2b"/>
      <line x1="65" y1="14" x2="73" y2="17" stroke="#1a1f2b" stroke-width="2.2" stroke-linecap="round"/>
      <!-- Beak -->
      <polygon points="75,18 89,22 75,26" fill="#e67a00" stroke="#1a1f2b" stroke-width="2"/>
      ${withBowTie ? `
        <!-- Celebratory romantic bow tie -->
        <g transform="translate(61,35)">
          <polygon points="0,0 -8,-5 -8,5" fill="#b42318" stroke="#1a1f2b" stroke-width="1.2"/>
          <polygon points="0,0 8,-5 8,5" fill="#b42318" stroke="#1a1f2b" stroke-width="1.2"/>
          <circle cx="0" cy="0" r="2.6" fill="#d7b46a" stroke="#1a1f2b" stroke-width="1"/>
        </g>
      ` : ''}
    </svg>
  `;
}

function dropFootprint(x, y, angleDeg) {
  if (!config.goose.leaveFootprints || !layer) return;
  const fp = document.createElement('div');
  fp.className = 'goose-footprint';
  fp.style.left = `${x + 28}px`;
  fp.style.top = `${y + 62}px`;
  fp.style.transform = `rotate(${angleDeg}deg)`;
  fp.innerHTML = `<svg viewBox="0 0 18 18"><path d="M9 15 L4 6 L8 9 L9 3 L10 9 L14 6 Z" fill="#6b5638"/></svg>`;
  layer.appendChild(fp);
  setTimeout(() => fp.remove(), 7200);
}

function spawnFeathers(x, y) {
  if (!layer) return;
  for (let i = 0; i < 6; i++) {
    const f = document.createElement('div');
    f.className = 'goose-feather';
    f.style.left = `${x + 30}px`;
    f.style.top = `${y + 30}px`;
    f.style.setProperty('--dx', `${(Math.random() - 0.5) * 120}px`);
    f.style.setProperty('--dy', `${-20 - Math.random() * 65}px`);
    layer.appendChild(f);
    setTimeout(() => f.remove(), 950);
  }
}

function bark(text) {
  if (!speechEl) return;
  speechEl.textContent = text;
  speechEl.hidden = false;
  lastBarkAt = Date.now();
  setTimeout(() => {
    if (Date.now() - lastBarkAt >= 1800 && speechEl) {
      speechEl.hidden = true;
    }
  }, 2000);
}

function makeDraggable(el) {
  let dragging = false;
  let ox = 0;
  let oy = 0;

  el.addEventListener('pointerdown', (e) => {
    if (e.target.closest('button')) return;
    dragging = true;
    const rect = el.getBoundingClientRect();
    ox = e.clientX - rect.left;
    oy = e.clientY - rect.top;
    el.setPointerCapture?.(e.pointerId);
  });

  el.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    const nx = Math.max(8, Math.min(window.innerWidth - el.offsetWidth - 8, e.clientX - ox));
    const ny = Math.max(8, Math.min(window.innerHeight - el.offsetHeight - 8, e.clientY - oy));
    el.style.left = `${nx}px`;
    el.style.top = `${ny}px`;
  });

  el.addEventListener('pointerup', () => {
    dragging = false;
  });
}

function findProceedButton() {
  const candidates = [
    '#btn-captcha-done',
    '#btn-email-next',
    '#btn-exam-next',
    '#btn-micro-next',
    '#btn-maze-next',
    '#btn-clearance-next',
    '#btn-gift-next',
    '#btn-decision-yes',
    '.stage-container .btn-primary',
    '.stage-container .btn-success',
  ];
  for (const sel of candidates) {
    const el = document.querySelector(sel);
    if (!el || el.offsetParent === null) continue;
    const rect = el.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0 && rect.bottom > 0 && rect.top < window.innerHeight) {
      return { el, rect };
    }
  }
  return null;
}

function isGooseFeral() {
  return getState().cookiePrefs?.goose_pacifier === false;
}

export function spawnGooseNote(customNote = null, { targetProceedButton = false } = {}) {
  if (!layer) return;
  const existing = layer.querySelectorAll('.goose-note');
  const maxNotes = isGooseFeral() ? Math.max(6, config.goose.maxActiveNotes || 4) : (config.goose.maxActiveNotes || 4);
  if (existing.length >= maxNotes) {
    existing[0].remove();
  }

  const pool = config.goose.notes;
  const noteDef = customNote || pool[noteIndex % pool.length];
  noteIndex += 1;

  const note = document.createElement('div');
  note.className = `goose-note ${noteDef.type === 'memo' ? 'goose-note--memo' : ''}`;

  let left = Math.max(16, Math.min(window.innerWidth - 265, 24 + Math.random() * Math.max(40, window.innerWidth - 310)));
  let top = Math.max(84, Math.min(window.innerHeight - 230, 110 + Math.random() * Math.max(40, window.innerHeight - 360)));

  if (targetProceedButton) {
    const found = findProceedButton();
    if (found) {
      const r = found.rect;
      const estW = noteDef.type === 'memo' ? 255 : 225;
      const estH = noteDef.useMemeImage ? 210 : 120;
      left = Math.max(12, Math.min(window.innerWidth - estW - 12, r.left + r.width / 2 - estW / 2));
      top = Math.max(76, Math.min(window.innerHeight - estH - 12, r.top + r.height / 2 - estH / 2));
      // Send Agent Honk waddling straight toward the button he just sabotaged!
      target.x = Math.max(16, Math.min(window.innerWidth - 95, left + 12));
      target.y = Math.max(84, Math.min(window.innerHeight - 110, top - 16));
    }
  }

  note.style.left = `${Math.round(left)}px`;
  note.style.top = `${Math.round(top)}px`;
  note.style.setProperty('--rot', `${(Math.random() - 0.5) * 6}deg`);

  note.innerHTML = `
    <div class="goose-note__head">
      <span>🪿 ${escapeHtml(noteDef.title)}</span>
      <button type="button" class="goose-note__close" aria-label="Dismiss note">×</button>
    </div>
    <div>${escapeHtml(noteDef.text)}</div>
    ${noteDef.useMemeImage || noteDef.imagePath ? `<img class="goose-note__img" src="${escapeHtml(noteDef.imagePath || config.media.gooseMemeImage)}" alt="${escapeHtml(config.media.gooseMemeAlt)}" />` : ''}
    <div style="font-family:var(--font-mono);font-size:0.62rem;opacity:0.65;margin-top:0.35rem">(Drag me off the button or click ×)</div>
  `;

  const img = note.querySelector('img');
  if (img) attachImageFallback(img, 'Evidence WF-07');

  note.querySelector('.goose-note__close').addEventListener('click', () => {
    playClick();
    note.remove();
  });

  makeDraggable(note);
  layer.appendChild(note);
  playHonk();
  bark(targetProceedButton ? 'BLOCKED!' : 'AUDIT!');
}

let goosePopupOpen = false;
function spawnGooseEscalationPopup(pokeCount) {
  if (goosePopupOpen || !layer || getState().calmMode) return;
  goosePopupOpen = true;

  const titles = [
    'GOOSE GRIEVANCE #WF-101',
    'HONK.EXE HAS STOPPED CARING',
    'WARNING: UNAUTHORIZED POKE',
    'OUAP WATERFOWL RETALIATION',
  ];
  const bodies = [
    'You poked a GS-14 Compliance Waterfowl. As penalty, Agent Honk has dropped a fresh sticky note directly on top of your proceed button.',
    'Oh, you thought clicking him would make him leave? Bold. Check the button you actually wanted to press.',
    'Agent Honk filed a countersuit alleging insufficient sourdough allocation. Drag his memo out of the way to proceed!',
  ];

  const pop = document.createElement('div');
  pop.className = 'retro-window';
  pop.setAttribute('role', 'dialog');
  pop.style.cssText = 'position:fixed;left:50%;top:42%;transform:translate(-50%,-50%);z-index:215;pointer-events:auto;';
  pop.innerHTML = `
    <div class="retro-window__bar">
      <span>🪿 ${escapeHtml(titles[(pokeCount - 1) % titles.length])}</span>
      <button type="button" class="retro-window__close" data-gp-close aria-label="Close">×</button>
    </div>
    <div class="retro-window__body">
      <p style="margin-top:0;font-size:0.86rem">${escapeHtml(bodies[(pokeCount - 1) % bodies.length])}</p>
      <div style="display:flex;justify-content:flex-end;gap:0.5rem;flex-wrap:wrap">
        <button type="button" class="btn btn-secondary btn-sm" data-gp-more>Poke Again (Dare You)</button>
        <button type="button" class="btn btn-primary btn-sm" data-gp-close>Fine, Sorry Goose</button>
      </div>
    </div>
  `;

  const close = () => {
    pop.remove();
    goosePopupOpen = false;
  };

  pop.querySelectorAll('[data-gp-close]').forEach((b) =>
    b.addEventListener('click', () => {
      playClick();
      close();
    })
  );

  pop.querySelector('[data-gp-more]')?.addEventListener('click', () => {
    playHonk();
    close();
    spawnGooseNote(null, { targetProceedButton: true });
    showToast({
      title: 'HONK ESCALATION',
      message: 'Another sticky note just landed on your button. Try tossing a crumb instead!',
      variant: 'goose',
      dept: 'OUAP',
    });
  });

  layer.appendChild(pop);
}

/**
 * Playful visual decoy cursor hijack (purely decorative overlay!).
 * Real mouse cursor, clicks, Escape, and closing the tab remain 100% free.
 */
export function triggerDecoyCursorHijack() {
  if (!config.goose.allowDecoyCursorHijack || !layer || !active) return;
  if (getState().calmMode || Date.now() < calmUntil) return;
  if (decoyCursorEl) return;

  decoyCursorEl = document.createElement('div');
  decoyCursorEl.className = 'goose-decoy-cursor';
  decoyCursorEl.innerHTML = `<svg viewBox="0 0 24 24" width="22" height="22"><path d="M4 2 L4 19 L9 14 L13 22 L15.8 20.7 L12 13 L19 13 Z" fill="#fff" stroke="#111" stroke-width="1.8"/></svg>`;
  layer.appendChild(decoyCursorEl);
  decoyActiveUntil = Date.now() + (config.goose.decoyHijackDurationMs || 2600);

  bark('MINE NOW!');
  playHonk();
  showToast({
    title: 'AGENT HONK ALERT',
    message: 'He grabbed a decoy copy of your cursor! (Your real mouse still works completely fine.)',
    variant: 'goose',
    dept: 'OUAP',
    durationMs: 3600,
  });

  // Aim goose toward edge with the fake cursor
  target.x = Math.max(40, Math.min(window.innerWidth - 110, Math.random() * (window.innerWidth - 140)));
  target.y = Math.max(100, Math.min(window.innerHeight - 150, 120 + Math.random() * (window.innerHeight - 280)));
}

function pickRandomTarget() {
  const pad = 80;
  target.x = Math.max(20, Math.random() * Math.max(100, window.innerWidth - pad));
  target.y = Math.max(90, Math.random() * Math.max(120, window.innerHeight - 180));
}

function animate() {
  if (!active || !gooseEl) {
    rafId = null;
    return;
  }

  const now = Date.now();

  const feral = isGooseFeral();
  // R.E.P.O.-duck style cursor interception!
  // Periodically rushes right in front of your mouse / between cursor & buttons
  // trying to get accidentally clicked! Faster & angrier if Goose Crumb Pacifier cookie was rejected!
  if (!bowTieMode && now > calmUntil && !getState().calmMode) {
    if (!interceptActive && now >= nextInterceptAt) {
      interceptActive = true;
      interceptUntil = now + (feral ? 5200 : 4200);
      gooseEl.classList.add('is-intercepting');
      bark(feral ? 'WHERE R CRUMBS?!' : 'HEY! CLICK ME?');
    } else if (interceptActive && now >= interceptUntil) {
      interceptActive = false;
      nextInterceptAt = now + (feral ? 7200 : 13500);
      gooseEl.classList.remove('is-intercepting');
      pickRandomTarget();
    }
  } else if (interceptActive) {
    interceptActive = false;
    gooseEl.classList.remove('is-intercepting');
  }

  if (interceptActive) {
    const proceed = findProceedButton();
    if (proceed) {
      const bx = proceed.rect.left + proceed.rect.width / 2;
      const by = proceed.rect.top + proceed.rect.height / 2;
      const dPtrToBtn = Math.hypot(pointer.x - bx, pointer.y - by);
      // If pointer is moving near a button, jump directly BETWEEN cursor and button!
      // Otherwise dart right under the cursor itself.
      if (dPtrToBtn < (feral ? 340 : 260)) {
        const mixX = pointer.x * 0.65 + bx * 0.35;
        const mixY = pointer.y * 0.65 + by * 0.35;
        target.x = mixX - 37;
        target.y = mixY - 37;
      } else {
        target.x = pointer.x - 37;
        target.y = pointer.y - 37;
      }
    } else {
      target.x = pointer.x - 37;
      target.y = pointer.y - 37;
    }
    target.x = Math.max(4, Math.min(window.innerWidth - 78, target.x));
    target.y = Math.max(4, Math.min(window.innerHeight - 78, target.y));
  }

  const dx = target.x - pos.x;
  const dy = target.y - pos.y;
  const dist = Math.hypot(dx, dy);

  const speed = interceptActive ? (feral ? 7.8 : 6.2) : now < calmUntil ? 0.9 : (feral ? 3.4 : 2.35);
  if (dist > 6) {
    pos.x += (dx / dist) * speed;
    pos.y += (dy / dist) * speed;
    gooseEl.classList.add('is-walking');

    if (now - lastFootprintAt > 260) {
      lastFootprintAt = now;
      const angle = (Math.atan2(dy, dx) * 180) / Math.PI + 90;
      dropFootprint(pos.x, pos.y, angle);
    }
  } else {
    gooseEl.classList.remove('is-walking');
    if (Math.random() < 0.015) pickRandomTarget();
  }

  const flip = dx < -1 ? -1 : 1;
  gooseEl.style.transform = `translate3d(${Math.round(pos.x)}px, ${Math.round(pos.y)}px, 0) scaleX(${flip})`;

  // Update decoy cursor clinging to goose beak
  if (decoyCursorEl) {
    if (now >= decoyActiveUntil) {
      decoyCursorEl.remove();
      decoyCursorEl = null;
    } else {
      const beakOffsetX = flip === 1 ? 72 : -8;
      decoyCursorEl.style.left = `${Math.round(pos.x + beakOffsetX)}px`;
      decoyCursorEl.style.top = `${Math.round(pos.y + 18)}px`;
    }
  }

  // Subtle curiosity toward pointer occasionally
  if (now > calmUntil && Math.random() < 0.004) {
    target.x = Math.max(16, Math.min(window.innerWidth - 95, pointer.x - 40));
    target.y = Math.max(84, Math.min(window.innerHeight - 110, pointer.y - 40));
  }

  rafId = requestAnimationFrame(animate);
}

export function initGoose() {
  layer = document.getElementById('goose-layer');
  if (!layer) return;

  window.addEventListener('pointermove', (e) => {
    pointer.x = e.clientX;
    pointer.y = e.clientY;
  });
}

export function activateGoose({ withBowTie = false, dropInitialNote = false } = {}) {
  if (!config.goose.enabled || !getState().gooseEnabled || getState().calmMode) return;
  if (!layer) initGoose();
  if (!layer) return;

  bowTieMode = withBowTie;
  if (!gooseEl) {
    gooseEl = document.createElement('div');
    gooseEl.className = 'goose-entity';
    gooseEl.title = 'Agent Honk (GS-14) — Click to shoo!';
    gooseEl.innerHTML = `${gooseSvg(bowTieMode)}<div class="goose-speech" hidden>HONK!</div>`;
    speechEl = gooseEl.querySelector('.goose-speech');

    gooseEl.addEventListener('click', () => {
      playHonk();
      spawnFeathers(pos.x, pos.y);
      const s = getState();
      const nextShoos = s.gooseShoos + 1;
      updateState({ gooseShoos: nextShoos });
      grantAchievement('goose_shoo');
      const reply = config.goose.shooReplies[nextShoos % config.goose.shooReplies.length];
      bark('HONK!!');
      showToast({ title: 'AGENT HONK', message: reply, variant: 'goose', dept: 'OUAP', durationMs: 3200 });
      gooseEl.classList.add('is-angry');
      gooseEl.classList.remove('is-intercepting');
      // If caught mid-interception, put interception on cooldown so she can actually click next!
      interceptActive = false;
      nextInterceptAt = Date.now() + (isGooseFeral() ? 7000 : 14000);
      setTimeout(() => gooseEl?.classList.remove('is-angry'), 900);
      // Clicking the goose retaliates: drops a sticky note/meme RIGHT ON the proceed button + escalates popup!
      spawnGooseNote(null, { targetProceedButton: true });
      if (nextShoos >= 2) {
        spawnGooseEscalationPopup(nextShoos);
      }
      pickRandomTarget();
    });

    layer.appendChild(gooseEl);
  } else {
    gooseEl.innerHTML = `${gooseSvg(bowTieMode)}<div class="goose-speech" hidden>HONK!</div>`;
    speechEl = gooseEl.querySelector('.goose-speech');
  }

  if (!controlStrip) {
    controlStrip = document.createElement('div');
    controlStrip.className = 'goose-control-strip';
    controlStrip.innerHTML = `
      <span>🪿 WF-07</span>
      <button type="button" data-goose-act="crumb">Toss Crumb</button>
      <button type="button" data-goose-act="contain">Contain</button>
    `;
    controlStrip.querySelector('[data-goose-act="crumb"]').addEventListener('click', () => {
      playClick();
      calmUntil = Date.now() + 9000;
      const s = getState();
      updateState({ gooseCrumbs: s.gooseCrumbs + 1 });
      grantAchievement('goose_baker');
      const reply = config.goose.crumbReplies[s.gooseCrumbs % config.goose.crumbReplies.length];
      bark('*cronch*');
      showToast({ title: 'CRUMB OFFERING', message: reply, variant: 'goose', dept: 'OUAP', durationMs: 3200 });
    });
    controlStrip.querySelector('[data-goose-act="contain"]').addEventListener('click', () => {
      playClick();
      deactivateGoose(true);
      showToast({
        title: 'FORM WF-99 FILED',
        message: 'Agent Honk has been escorted back to Basement B. Re-enable anytime in the top banner!',
        variant: 'info',
        dept: 'OUAP',
      });
    });
    layer.appendChild(controlStrip);
  }

  active = true;
  nextInterceptAt = Date.now() + (isGooseFeral() ? 2500 : 6500);
  interceptActive = false;
  if (!rafId) {
    pos.x = -80;
    pos.y = 190;
    pickRandomTarget();
    rafId = requestAnimationFrame(animate);
  }

  if (isGooseFeral() && !withBowTie) {
    setTimeout(() => {
      if (active) {
        spawnGooseNote(
          {
            type: 'sticky',
            title: 'FERAL GOOSE ALERT',
            text: 'You rejected my Crumb Pacifier cookie?! Bold. Now I am extra fast and extra annoying.',
          },
          { targetProceedButton: true }
        );
      }
    }, 600);
  }

  if (dropInitialNote) {
    setTimeout(() => {
      if (active) spawnGooseNote();
    }, 850);
  }
}

export function startGooseRaid() {
  const feral = isGooseFeral();
  activateGoose({ dropInitialNote: false });
  setTimeout(() => {
    if (active) spawnGooseNote(null, { targetProceedButton: true });
  }, 750);
  stopGooseRaid();
  raidTimer = setInterval(() => {
    if (!active || getState().calmMode || !getState().gooseEnabled) return;
    spawnGooseNote(null, { targetProceedButton: true });
  }, feral ? 5200 : 8000);
}

export function stopGooseRaid() {
  if (raidTimer) {
    clearInterval(raidTimer);
    raidTimer = null;
  }
}

export function deactivateGoose(clearNotes = false) {
  active = false;
  stopGooseRaid();
  if (rafId) {
    cancelAnimationFrame(rafId);
    rafId = null;
  }
  if (gooseEl) {
    gooseEl.remove();
    gooseEl = null;
  }
  if (decoyCursorEl) {
    decoyCursorEl.remove();
    decoyCursorEl = null;
  }
  if (controlStrip) {
    controlStrip.remove();
    controlStrip = null;
  }
  if (clearNotes && layer) {
    layer.querySelectorAll('.goose-note').forEach((n) => n.remove());
  }
}

export function clearGooseNotes() {
  layer?.querySelectorAll('.goose-note').forEach((n) => n.remove());
}
