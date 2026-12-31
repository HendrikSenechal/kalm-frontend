import { useSyncExternalStore } from 'react';
import { RefreshCw, WifiOff } from 'lucide-react';
import { applyUpdate, isUpdateReady, subscribeToUpdate } from '../lib/pwa.js';
import { Button } from './ui.jsx';

const subscribeToOnline = (listener) => {
  window.addEventListener('online', listener);
  window.addEventListener('offline', listener);
  return () => {
    window.removeEventListener('online', listener);
    window.removeEventListener('offline', listener);
  };
};

/** "You're offline" and "there's a new version", above the screen. */
export default function AppStatus() {
  const online = useSyncExternalStore(subscribeToOnline, () => navigator.onLine);
  const updateReady = useSyncExternalStore(subscribeToUpdate, isUpdateReady);

  return (
    <>
      {!online && (
        <p role="status" className="mb-3 flex items-center gap-2 rounded-xl bg-shade px-4 py-2 text-sm">
          <WifiOff className="size-4 shrink-0" />
          You're offline. You can look things up, but not save.
        </p>
      )}
      {updateReady && (
        <div role="status" className="mb-3 flex items-center justify-between gap-3 rounded-xl bg-shade py-2 pr-2 pl-4 text-sm">
          There's a new version.
          <Button small onClick={applyUpdate}>
            <RefreshCw className="size-4" />
            Update
          </Button>
        </div>
      )}
    </>
  );
}
