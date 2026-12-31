import { Link } from 'react-router-dom';
import { ListTodo } from 'lucide-react';
import GoalRow from './goal-row.jsx';
import TodoRow from './todo-row.jsx';
import { Card, CardTitle } from './ui.jsx';
import { listRows } from '../lib/todo.js';
import { TONES } from '../lib/tones.js';

/** The to-dos and goals with a red date, on top of Today: the longest due first. */
export default function DueSoon({ todos, goals, onTodo, onGoal }) {
  if (!todos.length && !goals.length) return null;
  const when = ({ item: { day, time } }) => `${day} ${time ?? '24:00'}`;
  const rows = listRows(todos, goals, []).sort((a, b) => when(a).localeCompare(when(b)));
  return (
    <Card className={TONES.todo}>
      <CardTitle icon={ListTodo} action={<Link to="/todo" className="flex min-h-11 items-center text-sm text-soft hover:text-ink">Show all</Link>}>Due soon</CardTitle>
      <ul>
        {rows.map(({ key, todo, goal }) => (todo ? <TodoRow key={key} todo={todo} onOpen={() => onTodo(todo)} /> : <GoalRow key={key} goal={goal} onOpen={() => onGoal(goal)} />))}
      </ul>
    </Card>
  );
}
