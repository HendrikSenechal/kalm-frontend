import { Link } from 'react-router-dom';
import { planTone, TONES } from '../lib/tones.js';
import { Sheet } from './ui.jsx';

const look = 'cursor-grab touch-manipulation select-none [-webkit-touch-callout:none] rounded-xl border border-line border-l-4 border-l-accent bg-card px-2.5 py-2 text-left transition hover:bg-shade';

const Amounts = () => <Link to="/settings#week" className="font-bold text-accent-ink underline-offset-2 hover:underline">Change how much</Link>;

/** Dragged into the calendar by its `data-item` (lib/drag-copy.js); a tap opens the form with it. */
function Suggestion({ suggestion, className = '', onPick }) {
  const { id, title, why, times, about } = suggestion;
  return (
    <button type="button" data-item={id} title={`${title}: ${why}`} onClick={() => onPick(suggestion)} className={`${planTone(about)} ${look} ${className}`}>
      <span className="flex items-baseline justify-between gap-2">
        <span className="line-clamp-2 min-w-0 text-sm leading-tight font-bold wrap-break-word">{title}</span>
        {times > 1 && <span className="shrink-0 text-xs font-bold text-accent-ink tabular-nums" aria-label={`${times} times`}>{times}×</span>}
      </span>
      <span className="mt-0.5 block truncate text-xs text-soft">{why}</span>
    </button>
  );
}

/**
 * What the week still misses: next to the calendar on a computer, on a smaller
 * screen in a pop-up (`open`) that gets out of the way once you drag one out.
 */
export default function Suggestions({ items, isOver, open, isDragging, onPick, onClose }) {
  const hint = 'Hold one to drag it into your plan, or tap it to choose a time.';
  const empty = isOver ? 'This week is over.' : 'Nothing is missing this week.';
  return (
    <>
      {open && (
        <Sheet title="Still missing" tone={TONES.plan} away={isDragging} onClose={onClose}>
          <p className="mb-3 text-sm text-soft">{items.length ? hint : empty} <Amounts /></p>
          <div className="grid grid-cols-2 gap-2">
            {items.map((item) => <Suggestion key={item.id} suggestion={item} onPick={onPick} />)}
          </div>
        </Sheet>
      )}
      {/* As high as the calendar, and it scrolls by itself */}
      <aside aria-label="Suggestions for this week" className="relative hidden w-52 shrink-0 lg:block">
        <div className="absolute inset-0 flex flex-col gap-2 overflow-y-auto overscroll-contain [scrollbar-width:thin]">
          <div className="px-1">
            <h2 className="font-bold">Still missing</h2>
            <p className="text-xs text-soft">{items.length ? 'Drag them into your week.' : empty} <Amounts /></p>
          </div>
          {items.map((item) => <Suggestion key={item.id} suggestion={item} onPick={onPick} className="shrink-0" />)}
        </div>
      </aside>
    </>
  );
}
