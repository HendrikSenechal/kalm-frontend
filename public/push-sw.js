// Push notifications for the webapp, loaded into its service worker
// (workbox.importScripts in vite.config.js). The backend sends
// { title, body, url, tag }; a click opens that screen, in the webapp's
// window when it's already open. With the webapp in front of you, it shows a
// small card itself (listenToPush in src/lib/push.js).

const ANSWER_MS = 1000;

// Safari takes the permission away when a push shows nothing
const mustShow = /^((?!chrome|chromium|android).)*safari/i.test(self.navigator.userAgent);

/** Whether the webapp is in front and showed it. */
async function shownInApp(message) {
  const windows = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
  const front = windows.find((client) => client.focused && client.visibilityState === 'visible');
  if (!front) return false;
  return new Promise((resolve) => {
    const { port1, port2 } = new MessageChannel();
    port1.onmessage = () => resolve(true);
    // Signed out, still loading or an older version: no answer
    setTimeout(() => resolve(false), ANSWER_MS);
    front.postMessage({ type: 'push', title: message.title || 'Kalm', body: message.body || '', url: message.url || '/' }, [port2]);
  });
}

self.addEventListener('push', (event) => {
  let message = {};
  try {
    message = event.data ? event.data.json() : {};
  } catch {
    message = { body: event.data ? event.data.text() : '' };
  }
  const show = () =>
    self.registration.showNotification(message.title || 'Kalm', {
      body: message.body || '',
      icon: '/pwa/icon-192.png',
      badge: '/pwa/badge-96.png',
      tag: message.tag || undefined,
      data: { url: message.url || '/' },
    });
  event.waitUntil(mustShow ? show() : shownInApp(message).then((shown) => (shown ? undefined : show())));
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const url = new URL(event.notification.data?.url || '/', self.location.origin).href;
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((windows) => {
      const open = windows.find((client) => client.url.startsWith(self.location.origin));
      if (open) return open.focus().then((client) => client.navigate(url));
      return self.clients.openWindow(url);
    }),
  );
});
