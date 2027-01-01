import { useState } from 'react';
import useSWR from 'swr';
import { Bot, Database, RefreshCw, Watch } from 'lucide-react';
import * as api from '../api/index.js';
import { useAuth } from '../contexts/auth.js';
import { today } from '../lib/dates.js';
import { keyState } from '../lib/garmin-key.js';
import { useSave } from '../lib/save.js';
import FoldCard from './fold-card.jsx';
import { Button, ErrorMessage } from './ui.jsx';

// Per state: its name, the colour of its dot and what it means
const STATES = {
  ok: { label: 'Works', dot: 'tone-green' },
  overloaded: { label: 'Too busy', dot: 'tone-amber', hint: 'Too many people use it right now. The next one takes over.' },
  slow: { label: 'Slow', dot: 'tone-amber', hint: 'No answer within 10 seconds.' },
  limit: { label: 'At its limit', dot: 'tone-orange', hint: 'The free use is up for now. It comes back by itself, in a minute or the next day.' },
  key: { label: 'Wrong key', dot: 'tone-red', hint: 'The key is refused.' },
  model: { label: 'Gone', dot: 'tone-red', hint: 'This model doesn\'t exist any more. Pick another on the server.' },
  error: { label: 'Doesn\'t work', dot: 'tone-red', hint: 'It gave an error.' },
  off: { label: 'Off', hint: 'No key on the server.' },
};

const clock = (iso) => new Date(iso).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });

/**
 * Whether the database and each AI model work, and until when the key for
 * Garmin does. A check is a tiny request that
 * counts for the free limits, so only on opening this card or on asking.
 */
export default function AiStatusCard() {
  return <FoldCard id="ai-status" title="AI status" lazy><AiStatus /></FoldCard>;
}

function AiStatus() {
  const { data, error: loadError, isLoading, mutate } = useSWR('status', { revalidateOnFocus: false, revalidateOnReconnect: false });
  const { save, busy } = useSave();
  const garminKey = keyState(useAuth().user.settings.garminKeyExpires, today());
  const [checked, setChecked] = useState(false);
  const refresh = () => save(async () => {
    await mutate(api.get('status?refresh=true'), { revalidate: false });
    setChecked(true);
  }, { refresh: false });

  return (
    <>
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm text-soft" role="status">
          {data ? `Used from top to bottom: when one can't answer, the next one does. ${checked ? 'Checked again' : 'Checked'} at ${clock(data.checkedAt)}.` : isLoading && 'Asking each one if it works…'}
        </p>
        <Button small variant="ghost" className="-mt-2 shrink-0" busy={busy || isLoading} onClick={refresh}>{!busy && !isLoading && <RefreshCw className="size-4" />}Check</Button>
      </div>
      <ErrorMessage error={loadError} />
      <ul className="divide-y divide-line">
        {data?.services.map(({ key, kind, name, model, status, ms, lastUse }) => {
          const { label, dot, hint } = STATES[status] ?? STATES.error;
          const Icon = kind === 'database' ? Database : Bot;
          return (
            <li key={key} className="flex items-start gap-3 py-3 last:pb-0">
              <Icon className="mt-0.5 size-5 shrink-0 text-soft" />
              <div className="min-w-0 grow">
                <p className="font-bold wrap-break-word">{kind === 'database' ? 'Database' : name}{model && <span className="block text-sm font-normal text-soft">{model}</span>}</p>
                {hint && <p className="text-sm text-soft">{hint}</p>}
                {lastUse && <p className="text-xs text-soft">Last used at {clock(lastUse.at)}: {(STATES[lastUse.status] ?? STATES.error).label.toLowerCase()}</p>}
              </div>
              <div className="shrink-0 text-right">
                <p className="flex items-center justify-end gap-2 text-sm font-bold"><span aria-hidden="true" className={`size-2.5 rounded-full ${dot ? `${dot} bg-accent` : 'bg-line'}`} />{label}</p>
                {status === 'ok' && <p className="text-xs text-soft tabular-nums">{ms < 1000 ? `${ms} ms` : `${(ms / 1000).toFixed(1)} s`}</p>}
              </div>
            </li>
          );
        })}
        {data && garminKey && (
          <li className="flex items-start gap-3 py-3 last:pb-0">
            <Watch className="mt-0.5 size-5 shrink-0 text-soft" />
            <div className="min-w-0 grow">
              <p className="font-bold">Garmin key</p>
              <p className="text-sm text-soft">{garminKey.hint}</p>
            </div>
            <p className="flex shrink-0 items-center gap-2 text-sm font-bold"><span aria-hidden="true" className={`size-2.5 rounded-full ${garminKey.dot} bg-accent`} />{garminKey.label}</p>
          </li>
        )}
      </ul>
    </>
  );
}
