import { Briefcase, CalendarDays, Flower2, Leaf, ListTodo, PenLine, Smile, Target, Trophy, Users, Utensils } from 'lucide-react';
import * as api from '../api/index.js';
import { habitIcon } from '../lib/options.js';
import { useSave } from '../lib/save.js';
import { todoBody } from '../lib/todo.js';
import { colorStyle } from '../lib/calendar-colors.js';
import { planTone } from '../lib/tones.js';
import TickButton from './tick-button.jsx';
import { Badge } from './ui.jsx';

const ICONS = { goal: Target, todo: ListTodo, habit: Leaf, sport: Trophy, friends: Users, meal: Utensils, calm: Flower2, free: Smile, work: Briefcase, journal: PenLine, personal: CalendarDays, other: CalendarDays };

/**
 * Something planned today, to tick off or to open. `todo`: the same thing on
 * the to-do list, done along with it. Without `onOpen` it's from one of your calendars.
 */
export default function PlanRow({ item, todo, done, onOpen }) {
  const { save, busy } = useSave();
  const { title, startTime, endTime, location, about, calendar, color } = item;
  const own = Boolean(onOpen);
  const meta = [startTime && [startTime, endTime].filter(Boolean).join(' – '), !startTime && !own && 'All day', location, calendar].filter(Boolean).join(' · ');

  const toggle = () => save(async () => {
    const { id, about: _ABOUT, ...body } = item;
    await api.put(`planner/${id}`, { ...body, done: !done });
    if (todo) await api.put(`todos/${todo.id}`, { ...todoBody(todo), done: !done });
  });

  const text = (
    <>
      <span className={`block font-bold wrap-break-word ${done ? 'text-soft' : ''}`}>{title}</span>
      {meta && <span className="block text-xs text-soft wrap-break-word">{meta}</span>}
    </>
  );

  return (
    <li className={`${own ? planTone(about) : ''} py-1.5`} style={own ? undefined : colorStyle(color)}>
      <div className="flex items-center gap-3">
        <Badge icon={about?.icon ? habitIcon(about.icon) : ICONS[about?.topic] ?? CalendarDays} quiet={!done} />
        {own ? <button type="button" onClick={onOpen} className="min-h-11 min-w-0 grow text-left">{text}</button> : <div className="min-w-0 grow">{text}</div>}
        {own && <TickButton label={title} done={done} disabled={busy} onClick={toggle} />}
      </div>
    </li>
  );
}
