/**
 * PERSISTENT CASE-FILE STATE STORE
 * ---------------------------------------------------------------------------
 * Uses localStorage purely on the client side to preserve progress across
 * accidental refreshes. Zero data is transmitted to third parties.
 */
import { config } from '../../config/index.js';

const STORAGE_KEY = 'dra_case_file_v1';

export function createInitialState() {
  return {
    startedAt: Date.now(),
    currentStageId: 'portal',
    unlockedStageIds: ['portal'],
    completedStageIds: [],
    applicantName: config.personal.applicantName,
    nickname: '',
    desiredVibe: 'Cozy & Whimsy',
    passwordComplaint: '',
    cookieChoice: null,
    cookiePrefs: {
      necessary_form: true,
      goose_pacifier: true,
      popup_buffer: true,
      scroll_grace: true,
      stamp_stabilizer: true,
    },
    newsletterDismissals: 0,
    emailVerified: false,
    verifiedEmail: '',
    verificationToken: '',
    termsRead: false,
    captchaAttempts: 0,
    examWrongTotal: 0,
    microUsedAda: false,
    mazeFails: 0,
    mazeCompleted: false,
    clearedTickets: [],
    gooseShoos: 0,
    gooseCrumbs: 0,
    gooseContained: false,
    noAttempts: 0,
    rightClickCount: 0,
    achievements: [],
    selectedDateIdea: config.personal.approval.dateIdeas[0]?.id || '',
    selectedTimeWindow: config.personal.approval.timeWindows[0] || '',
    customDateNote: '',
    calmMode: false,
    audioEnabled: config.api.features.soundEffects,
    gooseEnabled: config.goose.enabled,
  };
}

let state = loadState();
const listeners = new Set();

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialState();
    const parsed = JSON.parse(raw);
    return { ...createInitialState(), ...parsed };
  } catch {
    return createInitialState();
  }
}

function persist() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota / private mode failures cleanly
  }
}

export function getState() {
  return state;
}

export function updateState(patch) {
  const next = typeof patch === 'function' ? patch(state) : { ...state, ...patch };
  state = next;
  persist();
  listeners.forEach((fn) => fn(state));
  return state;
}

export function subscribeState(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function resetState() {
  state = createInitialState();
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore
  }
  listeners.forEach((fn) => fn(state));
  return state;
}

export function unlockStage(stageId) {
  const unlocked = new Set(state.unlockedStageIds);
  unlocked.add(stageId);
  updateState({ unlockedStageIds: [...unlocked] });
}

export function markStageDone(stageId, nextStageId = null) {
  const completed = new Set(state.completedStageIds);
  completed.add(stageId);
  const unlocked = new Set(state.unlockedStageIds);
  unlocked.add(stageId);
  if (nextStageId) unlocked.add(nextStageId);
  updateState({
    completedStageIds: [...completed],
    unlockedStageIds: [...unlocked],
    ...(nextStageId ? { currentStageId: nextStageId } : {}),
  });
}

export function getElapsedSeconds() {
  return Math.max(1, Math.round((Date.now() - (state.startedAt || Date.now())) / 1000));
}
