// The app as an installable app that stays readable offline. The caching
// itself is set up in vite.config.js.

// Cache of API answers (vite.config.js): your data, emptied on signing out
export const API_CACHE = 'kalm-api';

const UPDATE_CHECK_MS = 60 * 60 * 1000;

let started = false;
let updateReady = false;
let updateServiceWorker = null;
const listeners = new Set();

/**
 * Registers the service worker, once. In development only `forPush`: turning
 * on push notifications needs it.
 */
export function startPwa(forPush = false) {
  if (started || !('serviceWorker' in navigator) || (import.meta.env.DEV && !forPush)) return;
  started = true;
  import('virtual:pwa-register').then(({ registerSW }) => {
    updateServiceWorker = registerSW({
      immediate: true,
      onNeedRefresh() {
        updateReady = true;
        listeners.forEach((listener) => listener());
      },
      // An installed app can stay open for days: look for updates hourly
      onRegisteredSW(_url, registration) {
        if (registration) setInterval(() => registration.update(), UPDATE_CHECK_MS);
      },
    });
  });
}

/** For useSyncExternalStore: whether a new version waits for a reload. */
export const subscribeToUpdate = (listener) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};
export const isUpdateReady = () => updateReady;

/** Switches to the new version and reloads. */
export const applyUpdate = () => updateServiceWorker?.(true);

// Installing. Chrome and Edge offer it with a prompt the page may show on a
// click; Safari on an iPhone has none: there it's Share > Add to Home
// Screen, which push notifications need.
let installPrompt = null;
const installListeners = new Set();
const installChanged = () => installListeners.forEach((listener) => listener());
window.addEventListener('beforeinstallprompt', (event) => {
  event.preventDefault();
  installPrompt = event;
  installChanged();
});
window.addEventListener('appinstalled', () => {
  installPrompt = null;
  installChanged();
});

/** Whether this is the installed app (opened from the home screen). */
export const isInstalled = () => window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;

/** An iPhone or iPad (an iPad says it's a Mac, but has touch). */
export const isIos = () => /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

/** For useSyncExternalStore: whether the browser offers to install. */
export const subscribeToInstall = (listener) => {
  installListeners.add(listener);
  return () => installListeners.delete(listener);
};
export const canInstall = () => installPrompt !== null;

/** Shows the browser's install prompt; whether it was installed. */
export async function install() {
  if (!installPrompt) return false;
  const prompt = installPrompt;
  installPrompt = null;
  await prompt.prompt();
  const { outcome } = await prompt.userChoice;
  installChanged();
  return outcome === 'accepted';
}
