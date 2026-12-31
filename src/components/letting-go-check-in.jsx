import { useState } from 'react';
import useSWR from 'swr';
import { Check } from 'lucide-react';
import * as api from '../api/index.js';
import QuitLogForm from '../forms/quit-log-form.jsx';
import { currentTime, today } from '../lib/dates.js';
import { useSave } from '../lib/save.js';
import { TONES } from '../lib/tones.js';
import { Button, Sheet, Waiting } from './ui.jsx';

/** The daily check-in: one tap for each of what you're letting go. */
export default function LettingGoCheckIn({ onClose }) {
  const { data, error: loadError } = useSWR('quits');
  const { save, busy } = useSave();
  const [slip, setSlip] = useState(null);
  const open = data?.items.filter(({ archived, answered }) => !archived && !answered);
  const free = (id) => save(() => api.post(`quits/${id}/logs`, { kind: 'free', day: today(), time: currentTime(), triggers: [] }));
  return (
    <Sheet tone={TONES.lettingGo} title="How did today go?" onClose={onClose}>
      {!data ? <Waiting error={loadError} /> : open.length ? (
        <ul className="flex flex-col gap-4">
          {open.map((quit) => (
            <li key={quit.id}>
              <p className="mb-2 font-bold wrap-break-word">{quit.name}</p>
              <div className="flex gap-2">
                <Button small className="grow" disabled={busy} onClick={() => free(quit.id)}><Check className="size-4" />Free today</Button>
                <Button small variant="soft" className="grow" disabled={busy} onClick={() => setSlip(quit)}>It happened</Button>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <>
          <p className="mb-4">You checked in today. See you tomorrow.</p>
          <Button className="w-full" onClick={onClose}>Close</Button>
        </>
      )}
      {slip && <QuitLogForm quit={slip} log={{}} onClose={() => setSlip(null)} />}
    </Sheet>
  );
}
