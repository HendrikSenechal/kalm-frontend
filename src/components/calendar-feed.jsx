import { useState } from 'react';
import useSWR from 'swr';
import { Check, Copy } from 'lucide-react';
import * as api from '../api/index.js';
import { useConfirm } from '../contexts/confirm.js';
import { useSave } from '../lib/save.js';
import { Button, ErrorMessage, Field, IconButton } from './ui.jsx';

// Google fetches the link itself, and can't get at your own computer
const isLocal = (url) => ['localhost', '127.0.0.1'].includes(new URL(url).hostname);

/** The secret iCal link of your plan, to copy or replace. */
export default function FeedLink() {
  const confirm = useConfirm();
  const { data: feed, error: loadError } = useSWR('planner/feed');
  const { save, busy } = useSave();
  // The link that was copied, so a new one isn't marked as such
  const [copied, setCopied] = useState(null);
  const copy = () => save(async () => {
    await navigator.clipboard.writeText(feed.url);
    setCopied(feed.url);
  }, { refresh: false, done: 'Copied' });
  const renew = async () => {
    if (await confirm({ message: 'Make a new address? The old one stops working, also in Google Calendar.', confirmLabel: 'New address' })) save(() => api.post('planner/feed'));
  };

  return (
    <>
      <Field label="iCal link of your plan">
        {(id) => (
          <div className="flex items-center gap-1">
            <input id={id} readOnly className="input text-sm" value={feed?.url ?? ''} onFocus={(e) => e.target.select()} />
            <IconButton label={feed && copied === feed.url ? 'Copied' : 'Copy'} icon={feed && copied === feed.url ? Check : Copy} disabled={!feed} onClick={copy} />
          </div>
        )}
      </Field>
      {feed && isLocal(feed.url) && <p className="rounded-xl bg-shade p-3 text-sm">The app still runs on your own computer, where Google can't reach this link. It works once the app is online.</p>}
      <Button small variant="ghost" busy={busy} disabled={!feed} className="self-start" onClick={renew}>Make a new address</Button>
      <ErrorMessage error={loadError} />
    </>
  );
}
