import * as api from '../api/index.js';
import { mutate } from 'swr';
import { startPwa } from './pwa.js';
import { showNotice } from './toast.js';

// Push notifications on this phone or browser: asked once, then the backend
// sends the user's notifications here (public/push-sw.js shows them). On an
// iPhone only from the app on the home screen.

/** Whether this browser can get push notifications. */
export const pushSupported = () =>
  'serviceWorker' in navigator &&
  'PushManager' in window &&
  'Notification' in window;

/**
 * With the app in front of you, a push shows there as a small card. The answer
 * tells the service worker (public/push-sw.js) it doesn't have to show it.
 */
export function listenToPush() {
  navigator.serviceWorker?.addEventListener('message', ({ data, ports }) => {
    if (data?.type !== 'push') return;
    showNotice({ title: data.title, text: data.body, path: data.url });
    ports[0]?.postMessage('shown');
    // It's in the list of notifications too
    mutate((key) => key === 'notifications' || key === 'today');
  });
}

// The service worker, registered when it isn't yet (in development)
async function registration() {
  startPwa(true);
  return navigator.serviceWorker.ready;
}

/** 'unsupported', 'denied' (blocked in the browser), 'on' or 'off'. */
export async function pushState() {
  if (!pushSupported()) return 'unsupported';
  if (Notification.permission === 'denied') return 'denied';
  const existing = await navigator.serviceWorker.getRegistration();
  const subscription = await existing?.pushManager.getSubscription();
  return subscription && Notification.permission === 'granted' ? 'on' : 'off';
}

// "BEl6..." (base64url) as the bytes the browser wants
function keyBytes(base64) {
  const padded = `${base64}${'='.repeat((4 - (base64.length % 4)) % 4)}`.replace(/-/g, '+').replace(/_/g, '/');
  return Uint8Array.from(atob(padded), (c) => c.charCodeAt(0));
}

/** Asks for permission and subscribes; returns the new state. */
export async function enablePush() {
  if (!pushSupported()) return 'unsupported';
  const permission = await Notification.requestPermission();
  if (permission !== 'granted') return permission === 'denied' ? 'denied' : 'off';
  const { publicKey } = await api.get('notifications/push-key');
  if (!publicKey) throw new Error('Push is not set up on the server');
  const worker = await registration();
  const subscription =
    (await worker.pushManager.getSubscription()) ??
    (await worker.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: keyBytes(publicKey) }));
  const { endpoint, keys } = subscription.toJSON();
  await api.post('notifications/push-subscriptions', { endpoint, keys });
  return 'on';
}

/** No more push notifications here. */
export async function disablePush() {
  const existing = await navigator.serviceWorker.getRegistration();
  const subscription = await existing?.pushManager.getSubscription();
  if (subscription) {
    await api.post('notifications/push-subscriptions/remove', { endpoint: subscription.endpoint });
    await subscription.unsubscribe();
  }
  return 'off';
}
