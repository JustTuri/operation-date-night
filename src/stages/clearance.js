/**
 * STAGE 8: Departmental Clearance Center & CODE HONK Goose Virus Raid (OUAP)
 * Features 44 distinct configurable notifications across all departments PLUS
 * full Agent Honk invasion (waddling, button-blocking sticky notes, memes, click interception!).
 */
import { config } from '../../config/index.js';
import { getState, updateState, markStageDone } from '../core/state.js';
import { escapeHtml, showStampBanner } from '../core/ui.js';
import { startGooseRaid, stopGooseRaid, spawnGooseNote, clearGooseNotes } from '../core/goose.js';
import { playClick, playStamp, playHonk } from '../core/audio.js';

export function renderClearanceStage(root, navigateTo) {
  const nCfg = config.notifications;
  const required = nCfg.requiredPriorityClears || 5;
  const clearedSet = new Set(getState().clearedTickets);
  let showOnlyPriority = false;

  // Launch full CODE HONK raid when arriving here!
  if (!getState().calmMode && getState().gooseEnabled) {
    startGooseRaid();
  }

  const countPriorityCleared = () =>
    nCfg.items.filter((i) => i.priority && clearedSet.has(i.id)).length;

  const render = () => {
    const pCleared = countPriorityCleared();
    const visible = showOnlyPriority
      ? nCfg.items.filter((i) => i.priority)
      : nCfg.items;

    root.innerHTML = `
      <article class="paper-card">
        <div class="paper-card__header">
          <div>
            <span class="form-code">OUAP CLEARANCE · CODE HONK</span>
            <h2 class="stage-title">Interdepartmental Clearance Center</h2>
            <p class="stage-subtitle">
              Acknowledge at least <strong>${required} PRIORITY</strong> tickets below while surviving contradicting memos and <strong>Agent Honk (GS-14)</strong> raiding your browser!
            </p>
          </div>
          <span class="rubber-stamp">CODE HONK</span>
        </div>

        <div class="clearance-stats">
          <div class="kpi-box">
            <span class="kpi-box__num">${nCfg.items.length}</span>
            <span class="kpi-box__label">Total Memos</span>
          </div>
          <div class="kpi-box">
            <span class="kpi-box__num" style="color:${pCleared >= required ? 'var(--approved-green)' : 'var(--stamp-red)'}">${pCleared} / ${required}</span>
            <span class="kpi-box__label">Priority Cleared</span>
          </div>
          <div class="kpi-box">
            <span class="kpi-box__num">${getState().gooseShoos}</span>
            <span class="kpi-box__label">Goose Shoos</span>
          </div>
        </div>

        <div style="display:flex;flex-wrap:wrap;gap:0.5rem;margin-bottom:0.75rem">
          <button type="button" class="btn btn-secondary btn-sm" id="btn-filter-priority">
            ${showOnlyPriority ? 'Show All 44 Memos' : 'Filter: Priority Only'}
          </button>
          <button type="button" class="btn btn-secondary btn-sm" id="btn-summon-note">🪿 Summon Goose Note</button>
          <button type="button" class="btn btn-secondary btn-sm" id="btn-sweep-notes">🧹 Sweep Sticky Notes</button>
        </div>

        <div class="clearance-inbox">
          ${visible.map((item) => {
            const done = clearedSet.has(item.id);
            const cls = done
              ? 'is-cleared'
              : item.honk
              ? 'notif-ticket--honk'
              : item.priority
              ? 'notif-ticket--priority'
              : '';
            return `
              <div class="notif-ticket ${cls}">
                <div style="flex:1;min-width:210px">
                  <div class="notif-ticket__meta">
                    [${escapeHtml(item.dept)}] · ${escapeHtml(item.urgency.toUpperCase())}${item.priority ? ' · ★ PRIORITY' : ''}${item.honk ? ' · 🪿 HONK' : ''}
                  </div>
                  <strong style="font-size:0.88rem">${escapeHtml(item.title)}</strong>
                  <div style="font-size:0.81rem;color:#333b4d">${escapeHtml(item.body)}</div>
                </div>
                <button type="button" class="btn ${done ? 'btn-secondary' : item.priority ? 'btn-danger' : 'btn-primary'} btn-sm" data-ack="${escapeHtml(item.id)}" ${done ? 'disabled' : ''}>
                  ${done ? '✓ Filed' : 'Acknowledge'}
                </button>
              </div>
            `;
          }).join('')}
        </div>

        <div class="action-row">
          <button type="button" class="btn btn-primary btn-lg" id="btn-clearance-next" ${pCleared >= required ? '' : 'disabled'}>
            Proceed to Gift Apology Memorandum →
          </button>
        </div>
      </article>
    `;

    root.querySelector('#btn-filter-priority').addEventListener('click', () => {
      playClick();
      showOnlyPriority = !showOnlyPriority;
      render();
    });

    root.querySelector('#btn-summon-note').addEventListener('click', () => {
      spawnGooseNote(null, { targetProceedButton: true });
    });

    root.querySelector('#btn-sweep-notes').addEventListener('click', () => {
      playClick();
      clearGooseNotes();
    });

    root.querySelectorAll('[data-ack]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.ack;
        clearedSet.add(id);
        updateState({ clearedTickets: [...clearedSet] });
        const item = nCfg.items.find((x) => x.id === id);
        if (item?.honk) playHonk();
        else playStamp();
        render();
      });
    });

    root.querySelector('#btn-clearance-next').addEventListener('click', () => {
      stopGooseRaid();
      playClick();
      markStageDone('clearance', 'gift');
      showStampBanner('Clearance achieved! Transferring to GDRL for a very sincere memorandum.');
      navigateTo('gift');
    });
  };

  render();
}
