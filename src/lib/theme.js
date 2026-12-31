// Light, dark or what the device says. Saved with the account; a copy in the
// browser gives the login screen and the first paint the right one.

export const MODES = ['system', 'light', 'dark'];
const KEY = 'kalmMode';
const COLORS = { light: '#faf9f7', dark: '#171614' };

const darkQuery = window.matchMedia('(prefers-color-scheme: dark)');
let current = 'system';

function show() {
  const mode = current === 'system' ? (darkQuery.matches ? 'dark' : 'light') : current;
  document.documentElement.dataset.mode = mode;
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', COLORS[mode]);
}
darkQuery.addEventListener('change', show);

export function readCachedMode() {
  const stored = localStorage.getItem(KEY);
  return MODES.includes(stored) ? stored : 'system';
}

export function applyMode(mode) {
  current = MODES.includes(mode) ? mode : 'system';
  localStorage.setItem(KEY, current);
  show();
}
