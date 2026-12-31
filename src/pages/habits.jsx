import { useState } from 'react';
import { Link } from 'react-router-dom';
import useSWR from 'swr';
import { Plus } from 'lucide-react';
import { Badge, Button, Card, Empty, Page, Progress, Waiting } from '../components/ui.jsx';
import HabitForm from '../forms/habit-form.jsx';
import { describeFrequency, habitIcon } from '../lib/options.js';
import { habitTone, TONES } from '../lib/tones.js';

function HabitList({ habits }) {
  return (
    <ul className="flex flex-col gap-3">
      {habits.map((habit) => {
        const { done, goal } = habit.week;
        return (
          <li key={habit.id} className={habitTone(habit.icon)}>
            <Card as={Link} to={`/track/habits/${habit.id}`} className="flex items-center gap-4 transition hover:bg-shade">
              <Badge icon={habitIcon(habit.icon)} />
              <span className="min-w-0 grow">
                <span className="block font-bold wrap-break-word">{habit.name}</span>
                <span className="mb-2 block text-sm text-soft">{describeFrequency(habit)}</span>
                {goal > 0 && <Progress label={`${habit.name} this week`} value={done} max={goal} />}
              </span>
              {goal > 0 && <span className="shrink-0 text-sm text-soft">{done} of {goal}</span>}
            </Card>
          </li>
        );
      })}
    </ul>
  );
}

export default function Habits() {
  const { data, error } = useSWR('habits');
  const [adding, setAdding] = useState(false);
  const active = data?.items.filter(({ archived }) => !archived);
  const archived = data?.items.filter((habit) => habit.archived);

  return (
    <Page tone={TONES.habits} title="Habits" back="/track" action={<Button small onClick={() => setAdding(true)}><Plus className="size-4" />New</Button>}>
      {!data ? <Waiting error={error} /> : (
        <>
          {active.length ? <HabitList habits={active} /> : <Empty>No habits yet. One small one is a good start.</Empty>}
          {archived.length > 0 && (
            <details>
              <summary className="min-h-11 py-2 font-bold text-soft">Archived ({archived.length})</summary>
              <HabitList habits={archived} />
            </details>
          )}
        </>
      )}
      {adding && <HabitForm onClose={() => setAdding(false)} />}
    </Page>
  );
}
