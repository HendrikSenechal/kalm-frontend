import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { RouterProvider } from 'react-router-dom';
import { SWRConfig } from 'swr';
import '@fontsource-variable/nunito';
import './index.css';
import { AuthProvider } from './contexts/auth-context.jsx';
import { ConfirmProvider } from './contexts/confirm-context.jsx';
import Toasts from './components/toasts.jsx';
import * as api from './api/index.js';
import { listenToPush } from './lib/push.js';
import { startPwa } from './lib/pwa.js';
import { applyMode, readCachedMode } from './lib/theme.js';
import { router } from './router.jsx';

applyMode(readCachedMode());
startPwa();
listenToPush();

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <SWRConfig value={{ fetcher: api.get, shouldRetryOnError: (error) => !error?.response, errorRetryCount: 3 }}>
      <AuthProvider>
        <ConfirmProvider>
          <RouterProvider router={router} />
          <Toasts onOpen={(path) => router.navigate(path)} />
        </ConfirmProvider>
      </AuthProvider>
    </SWRConfig>
  </StrictMode>,
);
