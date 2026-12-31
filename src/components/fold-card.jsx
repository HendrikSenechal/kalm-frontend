import { useId, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { Minus, Plus } from 'lucide-react';
import { readFolds, saveFolds } from '../lib/folds.js';
import { Card } from './ui.jsx';

const KEY = 'kalmSettingsClosed';

/**
 * A card of the settings that folds; it stays the way you left it. Closed at
 * first, unless `open` or a link goes to its `id`. `lazy`: what's in it only
 * starts once it's open.
 */
export default function FoldCard({ id, title, open = false, lazy = false, children }) {
  const content = useId();
  const { hash, key } = useLocation();
  const [closed, setClosed] = useState(() => !open && (readFolds(KEY)[title] ?? true));
  const Icon = closed ? Plus : Minus;
  const [visit, setVisit] = useState(null);
  if (id && hash === `#${id}` && visit !== key) {
    setVisit(key);
    setClosed(false);
  }
  const toggle = () => {
    saveFolds(KEY, { ...readFolds(KEY), [title]: !closed });
    setClosed(!closed);
  };
  return (
    <Card id={id} aria-label={title} className="scroll-mt-4 py-2!">
      <h2>
        <button type="button" aria-expanded={!closed} aria-controls={content} onClick={toggle} className="flex min-h-11 w-full items-center justify-between gap-3 text-left font-bold transition hover:opacity-80">
          {title}
          <Icon aria-hidden="true" className="size-5 shrink-0 text-soft" />
        </button>
      </h2>
      {/* Only hidden, so what you typed is still there */}
      <div id={content} hidden={closed} className="pt-1 pb-2">{!(lazy && closed) && children}</div>
    </Card>
  );
}
