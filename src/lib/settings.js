import * as api from '../api/index.js';

/** Saves one part of the settings; the rest stays what the account has now. */
export async function saveSettings(change) {
  const { settings } = await api.get('users/me');
  return api.put('users/me/settings', { ...settings, ...change });
}
