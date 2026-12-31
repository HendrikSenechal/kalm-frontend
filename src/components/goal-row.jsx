import * as api from '../api/index.js';
import { useSave } from '../lib/save.js';
import { goalBody } from '../lib/todo.js';
import DueDate from './due-date.jsx';
import { Progress } from './ui.jsx';

/** One goal: tick it off when it's reached, or tap its name to change it. `note`: what's under its name. */
export default function GoalRow({ goal, note, onOpen }) {
  const { save, busy } = useSave();
  const { id, title, term, day, done, steps, stepsDone } = goal;
  const toggle = () => save(() => api.put(`goals/${id}`, { ...goalBody(goal), done: !done }));
  return (
    <li>
      <div className="flex items-center gap-3">
        <input type="checkbox" aria-label={`Reached: ${title}`} disabled={busy} checked={done} onChange={toggle} className="size-5 shrink-0 accent-accent" />
        <button type="button" onClick={onOpen} className="flex min-h-12 min-w-0 grow flex-col justify-center gap-1 py-1 text-left">
          <span className="flex w-full items-center justify-between gap-3">
            <span className="min-w-0">
              <span className={`block wrap-break-word ${done ? 'text-soft line-through' : 'font-bold'}`}>{title}</span>
              {!done && note && <span className="line-clamp-2 text-xs text-soft">{note}</span>}
            </span>
            {day && !done && <DueDate day={day} term={term} />}
          </span>
          {!done && steps > 0 && (
            <span className="flex w-full items-center gap-3">
              <span className="grow"><Progress label={`Steps of ${title}`} value={stepsDone} max={steps} /></span>
              <span className="text-xs text-soft tabular-nums">{stepsDone} of {steps}</span>
            </span>
          )}
        </button>
      </div>
    </li>
  );
}
