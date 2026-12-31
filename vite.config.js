import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react-swc';
import tailwindcss from '@tailwindcss/vite';
import { VitePWA } from 'vite-plugin-pwa';

const DAY = 24 * 60 * 60;

// Installs as an app and stays readable offline. A new version waits until
// you say so (components/app-status.jsx), so a half-written note isn't lost.
function pwa(apiUrl) {
  const apiOrigin = apiUrl ? new URL(apiUrl).origin : null;
  return VitePWA({
    injectRegister: false,
    registerType: 'prompt',
    // Only registered in development when turning on push (src/lib/pwa.js)
    devOptions: { enabled: true },
    manifest: {
      name: 'Kalm',
      short_name: 'Kalm',
      description: 'Habits, mood, meals, movement and friends',
      lang: 'en',
      start_url: '/',
      display: 'standalone',
      background_color: '#faf9f7',
      theme_color: '#faf9f7',
      icons: [
        { src: '/pwa/icon-192.png', sizes: '192x192', type: 'image/png' },
        { src: '/pwa/icon-512.png', sizes: '512x512', type: 'image/png' },
        { src: '/pwa/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
      ],
    },
    workbox: {
      globPatterns: ['index.html', 'assets/**/*.{js,css,woff2}', 'pwa/*.png'],
      navigateFallback: '/index.html',
      cleanupOutdatedCaches: true,
      importScripts: ['/push-sw.js'],
      // Data: fresh when online, the last answer when offline. Emptied on
      // signing in and out (contexts/auth.js). The rules are copied into the
      // service worker as text: no variables from this file inside them.
      runtimeCaching: apiOrigin
        ? [
          {
            urlPattern: new RegExp(`^${apiOrigin.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}/`),
            handler: 'NetworkFirst',
            options: {
              cacheName: 'kalm-api',
              networkTimeoutSeconds: 5,
              expiration: { maxEntries: 200, maxAgeSeconds: 30 * DAY },
              cacheableResponse: { statuses: [200] },
            },
          },
        ]
        : [],
    },
  });
}

export default defineConfig(({ mode }) => ({
  // Otherwise it's only found when you turn on push, and the page reloads halfway
  optimizeDeps: { include: ['workbox-window'] },
  plugins: [react(), tailwindcss(), pwa(loadEnv(mode, import.meta.dirname, 'VITE_').VITE_API_URL)],
  server: { port: 5174, strictPort: true },
}));
