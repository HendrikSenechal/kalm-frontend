import { useEffect, useState } from 'react';
import { BellRing } from 'lucide-react';
import { disablePush, enablePush, pushState } from '../lib/push.js';
import { isInstalled, isIos } from '../lib/pwa.js';
import { useSave } from '../lib/save.js';
import { Button } from './ui.jsx';

const TEXT = {
  on: 'On for this device.',
  off: 'Off for this device.',
  denied: 'Blocked in your browser. Allow notifications for this site in the browser settings first.',
  unsupported: 'This browser can\'t get them.',
};

/** Push notifications for this device, on or off; `quiet`: not there once they're on. */
export default function PushRow({ quiet = false }) {
  const [state, setState] = useState(null);
  const { save, busy } = useSave();
  useEffect(() => {
    pushState().then(setState);
  }, []);
  if (quiet && (!state || state === 'on')) return null;
  const toggle = () => save(async () => setState(await (state === 'on' ? disablePush() : enablePush())), { refresh: false });
  const needsInstall = isIos() && !isInstalled();
  return (
    <>
      <div className="flex items-center justify-between gap-3">
        <p className="min-w-0">
          <span className="block font-bold">Push notifications</span>
          <span className="block text-sm text-soft">{needsInstall ? 'On an iPhone: put the app on your home screen first, then turn them on there.' : TEXT[state]}</span>
        </p>
        {(state === 'on' || state === 'off') && <Button small variant={state === 'on' ? 'ghost' : 'primary'} busy={busy} onClick={toggle}>{!busy && state === 'off' && <BellRing className="size-4" />}{state === 'on' ? 'Turn off' : 'Turn on'}</Button>}
      </div>
    </>
  );
}
