import * as api from '../api/index.js';
import { useSave } from '../lib/save.js';
import { todoBody } from '../lib/todo.js';
import DueDate from './due-date.jsx';
import { ErrorMessage } from './ui.jsx';

/** One to-do: tick it off, or tap its name to change it. */
export default function TodoRow({ todo, onOpen, meta }) {
  const { save, busy } = useSave();
  const { id, title, goal, term, day, time, done } = todo;
  const toggle = () => save(() => api.put(`todos/${id}`, { ...todoBody(todo), done: !done }));
  return (
    <li>
      <div className="flex items-center gap-3">
        <input type="checkbox" aria-label={`Done: ${title}`} disabled={busy} checked={done} onChange={toggle} className="size-5 shrink-0 accent-accent" />
        <button type="button" onClick={onOpen} className="flex min-h-12 min-w-0 grow items-center justify-between gap-3 py-1 text-left">
          <span className="min-w-0">
            <span className={`block wrap-break-word ${done ? 'text-soft line-through' : 'font-bold'}`}>{title}</span>
            {(meta ?? goal) && <span className="block text-xs text-soft wrap-break-word">{meta ?? goal}</span>}
          </span>
          {day && !done && <DueDate day={day} time={time} term={term} />}
        </button>
      </div>
    </li>
  );
}
