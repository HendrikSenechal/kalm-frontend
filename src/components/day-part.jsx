import { useId, useState } from 'react';
import { Check, ChevronDown, Waves } from 'lucide-react';
import HabitRow from './habit-row.jsx';
import PlanRow from './plan-row.jsx';
import RoutineCard from './routine-card.jsx';
import TodoRow from './todo-row.jsx';
import { Badge, Button, Card } from './ui.jsx';
import { readFolds, saveFolds } from '../lib/folds.js';
import { TONES } from '../lib/tones.js';

const KEY = 'kalmTodayParts';

// What you opened or closed yourself, only of that day
const choicesOf = (day) => {
  const saved = readFolds(KEY);
  return saved.day === day ? saved : { day };
};

/** A part of Today that folds. `open` until you tap it yourself: then it stays that way for the day. */
export function DayPart({ name, label, day, count, open, children }) {
  const id = useId();
  // With its day: the next day starts afresh, also when the app stays open
  const [choices, setChoices] = useState(() => choicesOf(day));
  const closed = (choices.day === day ? choices[name] : undefined) ?? !open;
  const toggle = () => {
    const next = { ...choicesOf(day), [name]: !closed };
    saveFolds(KEY, next);
    setChoices(next);
  };
  return (
    <section aria-label={label} className="flex flex-col gap-2">
      <h2>
        <button type="button" aria-expanded={!closed} aria-controls={id} onClick={toggle} className="flex min-h-11 w-full items-center gap-2 rounded-xl px-1 text-left font-bold text-soft transition hover:text-ink">
          <span>{label}</span>
          {count > 0 && <span className="rounded-full bg-shade px-2 py-0.5 text-xs">{count}</span>}
          <ChevronDown aria-hidden="true" className={`ml-auto size-5 shrink-0 transition-transform ${closed ? '-rotate-90' : ''}`} />
        </button>
      </h2>
      <div id={id} hidden={closed} className={closed ? '' : 'flex flex-col gap-3'}>{!closed && children}</div>
    </section>
  );
}

/** Rows of a part in order of time; a routine is a card between them. */
export function DayRows({ rows, day, onFocus, onItem, onTodo, onCheckIn }) {
  const groups = [];
  for (const row of rows) {
    if (row.kind === 'routine' || !groups.length || groups.at(-1)[0].kind === 'routine') groups.push([row]);
    else groups.at(-1).push(row);
  }
  return groups.map(([first, ...others]) => (first.kind === 'routine' ? (
    <RoutineCard key={first.key} routine={first.routine} day={day} onFocus={() => onFocus(first.routine)} hideDone={!first.done} />
  ) : (
    <Card key={first.key} className="py-2">
      <ul>
        {[first, ...others].map(({ key, kind, habit, planned, item, todo, done }) => {
          if (kind === 'habit') return <HabitRow key={key} habit={habit} day={day} planned={planned} />;
          if (kind === 'checkin') return <CheckInRow key={key} done={done} onOpen={onCheckIn} />;
          if (kind === 'todo') return <PlanTodo key={key} todo={todo} onOpen={() => onTodo(todo)} />;
          return <PlanRow key={key} item={item} todo={todo} done={done} onOpen={kind === 'item' ? () => onItem(item) : undefined} />;
        })}
      </ul>
    </Card>
  )));
}

function CheckInRow({ done, onOpen }) {
  return (
    <li className={`${TONES.lettingGo} flex min-h-14 items-center gap-3 py-1`}>
      <Badge icon={done ? Check : Waves} quiet={!done} />
      <span className={`min-w-0 grow ${done ? 'text-soft line-through' : 'font-bold'}`}>Daily check-in</span>
      {!done && <Button small onClick={onOpen}>Check in</Button>}
    </li>
  );
}

const PlanTodo = (props) => <div role="presentation" className={TONES.todo}><TodoRow {...props} /></div>;
