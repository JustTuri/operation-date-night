/**
 * HIDDEN COMMENDATIONS (Achievements)
 * ---------------------------------------------------------------------------
 * Rewards exploration, goose diplomacy, steady hands, and curiosity.
 */
import { getState, updateState } from './state.js';
import { showToast, showModal, escapeHtml } from './ui.js';
import { playSuccess } from './audio.js';

export const ACHIEVEMENTS = [
  { id: 'cookie_survivor', icon: '🍪', title: 'Cookie Labyrinth Survivor', desc: 'Survived the Department’s mandatory cookie paperwork with dignity.' },
  { id: 'terms_scholar', icon: '📜', title: 'Term Paper Survivor', desc: 'Scrolled to the bottom of Form DRA-TC.' },
  { id: 'goose_shoo', icon: '🪶', title: 'Feather Diplomacy', desc: 'Poked Agent Honk to assert federal dominance.' },
  { id: 'goose_baker', icon: '🥖', title: 'Official Bread Briber', desc: 'Pacified a GS-14 waterfowl with crumbs.' },
  { id: 'exam_ace', icon: '🎓', title: 'Emotional Compliance Scholar', desc: 'Passed the Relationship Knowledge Exam.' },
  { id: 'micro_sniper', icon: '🔬', title: 'Steadiest Hands in Washington', desc: 'Conquered the 12×12 pixel checkbox.' },
  { id: 'maze_runner', icon: '🧭', title: 'Hallway Legend', desc: 'Escaped the Bureaucratic Maze and met the meme.' },
  { id: 'no_chaser', icon: '🏃', title: 'Attempted Defector', desc: 'Chased the evasive NO button 5+ times.' },
  { id: 'right_clicker', icon: '🕵️', title: 'DevTools Curious', desc: 'Got caught right-clicking a restricted control.' },
  { id: 'found_b00', icon: '💌', title: 'Found Bureau B-00', desc: 'Discovered the unredacted honest message.' },
  { id: 'approved_vip', icon: '🏆', title: 'Date Authorized', desc: 'Achieved final official approval!' },
];

export function grantAchievement(id) {
  const s = getState();
  if (s.achievements.includes(id)) return false;
  const def = ACHIEVEMENTS.find((a) => a.id === id);
  if (!def) return false;
  const next = [...s.achievements, id];
  updateState({ achievements: next });
  updateAchievementBadge();
  playSuccess();
  showToast({
    title: `COMMENDATION UNLOCKED: ${def.icon} ${def.title}`,
    message: def.desc,
    variant: 'success',
    durationMs: 4600,
  });
  return true;
}

export function updateAchievementBadge() {
  const el = document.getElementById('achievement-count');
  if (el) el.textContent = String(getState().achievements.length);
}

export function openAchievementsModal() {
  const unlocked = new Set(getState().achievements);
  const itemsHtml = ACHIEVEMENTS.map((a) => {
    const done = unlocked.has(a.id);
    return `
      <div style="display:flex;align-items:center;gap:0.75rem;padding:0.55rem 0.7rem;border:1px solid #d5cab3;background:${done ? '#eff7f2' : '#f4f0e6'};opacity:${done ? 1 : 0.65};margin-bottom:0.45rem">
        <span style="font-size:1.45rem">${done ? a.icon : '🔒'}</span>
        <div>
          <strong style="display:block;font-size:0.86rem">${escapeHtml(a.title)}</strong>
          <small style="color:#4e5563">${escapeHtml(done ? a.desc : 'Keep exploring to unlock this federal commendation.')}</small>
        </div>
      </div>
    `;
  }).join('');

  showModal({
    title: `Federal Commendations (${unlocked.size}/${ACHIEVEMENTS.length})`,
    htmlContent: itemsHtml,
    buttons: [{ label: 'Close', className: 'btn-primary' }],
  });
}
