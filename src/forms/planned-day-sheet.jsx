import { Undo2 } from 'lucide-react';
import * as api from '../api/index.js';
import { Button, Sheet } from '../components/ui.jsx';
import { longDay } from '../lib/dates.js';
import { changesOf } from '../lib/planned-days.js';
import { useSave } from '../lib/save.js';
import { TONES } from '../lib/tones.js';

/** A planned day: what was last rearranged on it, to undo, or to stop it. */
export default function PlannedDaySheet({ planned, onClose }) {
  const { day, change } = planned;
  const { save, busy } = useSave();
  const run = async (action, done) => {
    if (await save(action, { done })) onClose();
  };

  return (
    <Sheet
      tone={TONES.plan}
      title={longDay(day)}
      onClose={onClose}
      footer={(
        <div className="flex items-center justify-between gap-3">
          <Button variant="ghost" disabled={busy} onClick={() => run(() => api.remove(`planned-days/${day}`), 'Not planned anymore')}>Not planned</Button>
          {change ? <Button busy={busy} onClick={() => run(() => api.post(`planned-days/${day}/undo`), 'Undone')}><Undo2 className="size-4" />Undo</Button> : <Button onClick={onClose}>Close</Button>}
        </div>
      )}
    >
      {change ? (
        <ul className="divide-y divide-line">
          {changesOf(change).map(({ title, was, now }, index) => (
            <li key={index} className="flex items-baseline justify-between gap-3 py-2.5 first:pt-0">
              <span className="min-w-0 font-bold wrap-break-word">{title}</span>
              <span className="shrink-0 text-right text-sm tabular-nums">{was && <span className="block text-soft line-through">{was}</span>}{now}</span>
            </li>
          ))}
        </ul>
      ) : <p className="text-soft">This day is planned. When something changes, the rest is rearranged around it.</p>}
    </Sheet>
  );
}
