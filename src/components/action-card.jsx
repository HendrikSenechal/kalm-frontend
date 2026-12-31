import { Link } from 'react-router-dom';
import { ArrowRight, Check, Trash2, Undo2 } from 'lucide-react';
import * as api from '../api/index.js';
import { useSave } from '../lib/save.js';
import { Button } from './ui.jsx';

const ENDED = { undone: 'Undone', deleted: 'Deleted' };

/** What the assistant did in the app, to undo; or what it wants to delete, to confirm. */
export default function ActionCard({ action, messageId, index }) {
  const { save, busy } = useSave();
  const { label, title, detail, lines, path, state } = action;
  const tap = () => save(() => api.post(`assistant/messages/${messageId}/actions/${index}`));
  const ended = ENDED[state];
  return (
    <li className="rounded-2xl border border-line bg-card p-3">
      <p className="flex items-center gap-1 text-xs text-soft">
        {state === 'done' && <Check className="size-3.5 text-accent-ink" strokeWidth={3} />}
        {ended ?? label}
      </p>
      <p className={`font-bold wrap-break-word ${ended ? 'text-soft line-through' : ''}`}>{title}</p>
      {detail && <p className="text-sm text-soft wrap-break-word">{detail}</p>}
      {lines?.length > 0 && <ul className={`mt-1 flex flex-col gap-0.5 text-sm ${ended ? 'text-soft line-through' : ''}`}>{lines.map((line, i) => <li key={i} className="wrap-break-word">{line}</li>)}</ul>}
      {!ended && (
        <div className="mt-2 flex flex-wrap gap-2">
          {state === 'asked'
            ? <Button small busy={busy} onClick={tap}><Trash2 className="size-4" />Delete</Button>
            : <Button small variant="soft" busy={busy} onClick={tap}><Undo2 className="size-4" />Undo</Button>}
          <Link to={path} className="inline-flex min-h-10 items-center gap-1 px-2 text-sm font-bold text-soft hover:text-ink">View<ArrowRight className="size-4" /></Link>
        </div>
      )}
    </li>
  );
}
