import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import useSWR from 'swr';
import { Pencil } from 'lucide-react';
import * as api from '../api/index.js';
import { Card, CardTitle, Empty, IconButton, Page, Waiting } from '../components/ui.jsx';
import HabitForm from '../forms/habit-form.jsx';
import { addDays, format, shortDay, today, weekStart } from '../lib/dates.js';
import { describeFrequency, WEEKDAYS } from '../lib/options.js';
import { useSave } from '../lib/save.js';
import { habitTone } from '../lib/tones.js';

const WEEKS = 13;

const state = ({ done, count, due, paused }) => (done ? 'done' : count > 0 ? 'partly' : paused ? 'paused' : due ? 'open' : 'free');
const LOOK = {
  done: 'bg-accent text-on-accent',
  partly: 'bg-accent-soft',
  open: 'border border-line',
  free: 'text-soft/60',
  paused: 'text-soft/60 border border-dashed border-line',
};
const MEANING = { done: 'Done', partly: 'Partly', open: 'Open', free: 'Not due', paused: 'Paused' };

export default function Habit() {
  const { id } = useParams();
  const navigate = useNavigate();
  const to = today();
  const from = addDays(weekStart(to), -7 * (WEEKS - 1));
  const { data: habits, error } = useSWR('habits');
  const { data: history } = useSWR(`habits/${id}/history?from=${from}&to=${to}`);
  const { save, busy } = useSave();
  const [editing, setEditing] = useState(false);
  const habit = habits?.items.find((row) => row.id === Number(id));

  if (!habits) return <Waiting error={error} />;
  if (!habit) return <Page title="Habits" back="/track/habits"><Empty>This habit isn't here any more.</Empty></Page>;

  // Before it started there's nothing to show
  const days = history?.items.filter(({ day, count }) => day >= habit.startDay || count) ?? [];
  const byHand = !habit.sport && !habit.routineId;
  const doneCount = days.filter(({ done }) => done).length;

  return (
    <Page tone={habitTone(habit.icon)} title={habit.name} back="/track/habits" action={<IconButton label="Change" icon={Pencil} onClick={() => setEditing(true)} />}>
      <Card>
        <CardTitle>{describeFrequency(habit)}</CardTitle>
        <p>{habit.week.done} of {habit.week.goal} this week, {doneCount} {doneCount === 1 ? 'time' : 'times'} since {shortDay(habit.startDay > from ? habit.startDay : from)}.</p>
        {habit.reminderTime && <p className="text-soft">Reminder at {habit.reminderTime}</p>}
      </Card>
      <Card>
        <CardTitle>The last {WEEKS} weeks</CardTitle>
        <div className="grid grid-cols-[3rem_repeat(7,minmax(0,1fr))] gap-1 text-center text-xs">
          <span />
          {WEEKDAYS.map(({ value, label }) => <span key={value} className="pb-1 text-soft">{label}</span>)}
          {Array.from({ length: WEEKS }, (_WEEK, week) => addDays(from, week * 7)).reverse().filter((start) => days.some(({ day }) => day >= start && day <= addDays(start, 6))).map((start) => [
            <span key={`week ${start}`} className="self-center text-left text-soft">{format(start, { day: 'numeric', month: 'short' })}</span>,
            ...Array.from({ length: 7 }, (_DAY, n) => addDays(start, n)).map((date) => {
              const day = days.find((row) => row.day === date);
              if (!day) return <span key={date} />;
              const look = state(day);
              const text = `${shortDay(date)}: ${MEANING[look]}${habit.target > 1 ? `, ${day.count} of ${habit.target}` : ''}`;
              const box = `flex h-9 items-center justify-center rounded-lg ${LOOK[look]}`;
              return byHand && habit.target === 1 ? (
                <button key={date} type="button" title={text} aria-label={text} aria-pressed={day.done} disabled={busy} onClick={() => save(() => api.put(`habits/${id}/log`, { day: date, count: day.done ? 0 : 1 }))} className={box}>{Number(date.slice(8))}</button>
              ) : <span key={date} title={text} className={box}>{Number(date.slice(8))}</span>;
            }),
          ])}
        </div>
        <ul className="mt-4 flex flex-wrap gap-3 text-xs text-soft">
          {Object.entries(MEANING).filter(([look]) => days.some((day) => state(day) === look)).map(([look, text]) => (
            <li key={look} className="flex items-center gap-1.5"><span className={`size-4 rounded ${LOOK[look]}`} />{text}</li>
          ))}
        </ul>
        {byHand && habit.target === 1 && <p className="mt-2 text-xs text-soft">Forgot to tick it off? Tap the day.</p>}
      </Card>
      {editing && <HabitForm habit={habit} onClose={() => setEditing(false)} onDeleted={() => navigate('/track/habits')} />}
    </Page>
  );
}
