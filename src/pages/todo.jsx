import { useState } from 'react';
import { Link } from 'react-router-dom';
import useSWR from 'swr';
import { Archive, ArrowUpDown, Plus } from 'lucide-react';
import * as api from '../api/index.js';
import AreasSheet from '../components/areas-sheet.jsx';
import GoalRow from '../components/goal-row.jsx';
import TodoRow from '../components/todo-row.jsx';
import { Button, Card, CardTitle, Empty, IconButton, Page, Waiting } from '../components/ui.jsx';
import GoalForm from '../forms/goal-form.jsx';
import TodoForm from '../forms/todo-form.jsx';
import { GOAL_TERMS } from '../lib/options.js';
import { useSave } from '../lib/save.js';
import { listRows } from '../lib/todo.js';
import { TONES } from '../lib/tones.js';

/** Type it, press enter, on to the next: it goes with what's short-term. */
function QuickTodo() {
  const [title, setTitle] = useState('');
  const { save, busy } = useSave();
  const add = async (e) => {
    e.preventDefault();
    if (title.trim() && await save(() => api.post('todos', { title, term: 'short' }))) setTitle('');
  };
  return (
    <form onSubmit={add}>
      <div className="flex items-center gap-2">
        <input aria-label="Something to do" placeholder="Something to do…" maxLength={200} className="input" value={title} onChange={(e) => setTitle(e.target.value)} />
        <Button type="submit" busy={busy} disabled={!title.trim()} aria-label="Add to the list" className="px-4!"><Plus className="size-5" /></Button>
      </div>
    </form>
  );
}

/** One of the three lists: goals, and to-dos between them. */
function TermCard({ title, time, rows, goals, empty, onAdd, onOpen }) {
  const noteOf = ({ goalId, why }) => {
    const parent = goals.find(({ id }) => id === goalId);
    return parent ? `For: ${parent.title}` : why;
  };
  return (
    <Card className={TONES.goals}>
      <CardTitle action={<IconButton label={`Add: ${title}`} icon={Plus} className="-my-2 -mr-2" onClick={onAdd} />}>{title} <span className="text-sm font-normal text-soft">{time}</span></CardTitle>
      {rows.length ? (
        <ul className="-my-1">
          {rows.map(({ key, todo, goal }) => (todo
            ? <TodoRow key={key} todo={todo} onOpen={() => onOpen({ todo })} />
            : <GoalRow key={key} goal={goal} note={noteOf(goal)} onOpen={() => onOpen({ goal })} />))}
        </ul>
      ) : <p className="text-soft">{empty}</p>}
    </Card>
  );
}

/** What there is to do and to reach, with what matters most on top. */
export default function Todo() {
  const { data, error } = useSWR('goals');
  // The open form: { todo }, { goal } or { term } for a new goal, or 'areas'
  const [form, setForm] = useState(null);
  const close = () => setForm(null);

  const open = data?.todos.filter(({ done }) => !done) ?? [];
  const rowsOf = (term) => listRows(open.filter((todo) => todo.term === term), data.goals.filter((goal) => goal.term === term), data.areas);

  return (
    <Page tone={TONES.todo} title="To do" action={(
      <>
        <Link to="/todo/archive" aria-label="To-do archive" title="To-do archive" className="flex size-11 shrink-0 items-center justify-center rounded-full text-soft hover:bg-shade hover:text-ink"><Archive className="size-5" /></Link>
        {data && <Button small variant="soft" onClick={() => setForm('areas')}><ArrowUpDown className="size-4" />Order</Button>}
      </>
    )}>
      {!data ? <Waiting error={error} /> : (
        <>
          <QuickTodo />
          {!open.length && data.goals.every(({ done }) => done) && <Empty>Nothing to do. Enjoy it, or write something down above.</Empty>}
          {GOAL_TERMS.map(({ value, label, time, empty }) => <TermCard key={value} title={`${label} goals`} time={time} rows={rowsOf(value)} goals={data.goals} empty={empty} onAdd={() => setForm({ term: value })} onOpen={setForm} />)}
        </>
      )}
      {form === 'areas' && <AreasSheet areas={data.areas} onClose={close} />}
      {form?.todo && <TodoForm todo={form.todo} onClose={close} />}
      {(form?.goal || form?.term) && <GoalForm goal={form.goal} term={form.term} onClose={close} />}
    </Page>
  );
}
