import { useState } from 'react';
import { Link } from 'react-router-dom';
import useSWR from 'swr';
import { Trash2 } from 'lucide-react';
import * as api from '../api/index.js';
import LineChart from '../components/line-chart.jsx';
import { Card, Choice, Empty, IconButton, LinkButton, Page, Waiting } from '../components/ui.jsx';
import { useConfirm } from '../contexts/confirm.js';
import { addDays, daysFrom, relativeDay, shortDay, today } from '../lib/dates.js';
import { MOODS, moodLabel } from '../lib/options.js';
import { useSave } from '../lib/save.js';
import { TONES } from '../lib/tones.js';

const PERIODS = [{ value: 14, label: '2 weeks' }, { value: 30, label: 'Month' }, { value: 90, label: '3 months' }];
const LINES = [{ value: 'mood', label: 'Mood' }, { value: 'energy', label: 'Energy' }];

const one = (value) => (Number.isInteger(value) ? value : value.toFixed(1));

export default function Mood() {
  const [period, setPeriod] = useState(30);
  const [line, setLine] = useState('mood');
  const [shown, setShown] = useState(20);
  const to = today();
  const from = addDays(to, 1 - period);
  const range = `?from=${from}&to=${to}`;
  const { data, error } = useSWR(`checkins${range}`, { keepPreviousData: true });
  const { data: workouts } = useSWR(`workouts${range}`);
  const { data: meals } = useSWR(`meals${range}`);
  const { save, busy } = useSave();
  const confirm = useConfirm();

  if (!data) return <Waiting error={error} />;

  const days = daysFrom(from, period);
  const points = days.flatMap((day) => {
    const values = data.items.filter((row) => row.day === day && row[line] !== null).map((row) => row[line]);
    return values.length ? [{ day, value: values.reduce((sum, value) => sum + value, 0) / values.length }] : [];
  });
  const moved = days.filter((day) => workouts?.items.some((row) => row.day === day));
  // Only on days something was logged: else it isn't known
  const skipped = days.filter((day) => {
    const eaten = meals?.items.filter((row) => row.day === day) ?? [];
    return eaten.length > 0 && !eaten.some(({ kind }) => kind === 'breakfast');
  });
  const newest = [...data.items].reverse();

  return (
    <Page tone={TONES.mood} title="Mood" back="/track" action={<LinkButton small to="/check-in/other">Check in</LinkButton>}>
      <Card className="flex flex-col gap-4">
        <div className="flex flex-wrap justify-between gap-3">
          <Choice options={LINES} value={line} onChange={setLine} />
          <Choice options={PERIODS} value={period} onChange={setPeriod} />
        </div>
        {points.length ? (
          <>
            <LineChart
              from={from}
              to={to}
              points={points}
              label={`${LINES.find(({ value }) => value === line).label} a day, 1 to 5`}
              markers={[{ label: 'Moved', color: `${TONES.sports} fill-accent`, days: moved }, { label: 'No breakfast', color: `${TONES.meals} fill-accent`, days: skipped }]}
              detail={({ day, value }) => [
                line === 'mood' ? `${moodLabel(value)} (${one(value)})` : `Energy ${one(value)}`,
                ...(moved.includes(day) ? ['Moved'] : []),
                ...(skipped.includes(day) ? ['No breakfast'] : []),
              ]}
            />
            <details>
              <summary className="min-h-11 py-2 text-sm text-soft">Show as a table</summary>
              <table className="w-full text-left text-sm">
                <thead><tr className="text-soft"><th className="py-1">Day</th><th>{line === 'mood' ? 'Mood' : 'Energy'}</th><th>Moved</th></tr></thead>
                <tbody>{[...points].reverse().map(({ day, value }) => <tr key={day} className="border-t border-line"><td className="py-1.5">{shortDay(day)}</td><td>{one(value)}</td><td>{moved.includes(day) ? 'Yes' : ''}</td></tr>)}</tbody>
              </table>
            </details>
          </>
        ) : <Empty>No check-ins in this period.</Empty>}
      </Card>
      <ul className="flex flex-col gap-3">
        {newest.slice(0, shown).map(({ id, day, time, moment, mood, energy, tags, note }) => {
          const { icon: Icon, label } = MOODS[mood - 1];
          return (
            <li key={id}>
              <Card className="flex items-start gap-3">
                <Icon className="mt-1 size-7 shrink-0 text-accent-ink" strokeWidth={1.75} />
                <div className="min-w-0 grow">
                  <p className="font-bold">{label}{energy !== null && <span className="font-normal text-soft"> · energy {energy}</span>}</p>
                  <p className="text-xs text-soft">{day === to ? <Link className="underline" to={`/check-in/${moment}?id=${id}`}>Today, {time}</Link> : `${relativeDay(day)}, ${time}`}</p>
                  {tags.length > 0 && <p className="mt-1 text-sm text-soft">{tags.join(', ')}</p>}
                  {note && <p className="mt-1 whitespace-pre-wrap wrap-break-word">{note}</p>}
                </div>
                <IconButton label="Delete" icon={Trash2} disabled={busy} className="-mt-2 -mr-2" onClick={async () => (await confirm({ message: 'Delete this check-in?', confirmLabel: 'Delete' })) && save(() => api.remove(`checkins/${id}`), { done: 'Deleted' })} />
              </Card>
            </li>
          );
        })}
      </ul>
      {newest.length > shown && <button type="button" onClick={() => setShown(shown + 20)} className="min-h-11 font-bold text-soft">Show more</button>}
    </Page>
  );
}
