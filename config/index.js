/**
 * UNIFIED CONFIG ENTRY POINT
 * ---------------------------------------------------------------------------
 * Bundles all 8 modular configuration files and exposes a lightweight
 * validator and template interpolator ({{applicantName}}, {{senderName}}, etc.).
 */
import { apiConfig } from './api.js';
import { mediaConfig } from './media.js';
import { personalConfig } from './personal.js';
import { copyConfig } from './copy.js';
import { gooseConfig } from './goose.js';
import { notificationsConfig } from './notifications.js';
import { gamesConfig } from './games.js';
import { termsConfig } from './terms.js';

export const config = {
  api: apiConfig,
  media: mediaConfig,
  personal: personalConfig,
  copy: copyConfig,
  goose: gooseConfig,
  notifications: notificationsConfig,
  games: gamesConfig,
  terms: termsConfig,
};

/**
 * Replaces {{key}} tokens in strings using personal config + dynamic session vars.
 */
export function interpolate(text, extra = {}) {
  if (typeof text !== 'string') return '';
  const dict = {
    applicantName: personalConfig.applicantName,
    senderName: personalConfig.senderName,
    caseNumber: personalConfig.caseNumber,
    ...personalConfig.insideJokes,
    ...extra,
  };
  return text.replace(/\{\{(\w+)\}\}/g, (_, key) =>
    dict[key] !== undefined && dict[key] !== '' ? String(dict[key]) : `{{${key}}}`
  );
}
