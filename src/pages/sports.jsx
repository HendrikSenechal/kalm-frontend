import { useState } from 'react';
import useSWR from 'swr';
import { Plus, RefreshCw } from 'lucide-react';
import * as api from '../api/index.js';
import { Badge, Button, Card, Choice, Empty, Page, Waiting } from '../components/ui.jsx';
import WorkoutForm from '../forms/workout-form.jsx';
import { addDays, duration, relativeDay, today, weekStart } from '../lib/dates.js';
import { capital, sportIcon } from '../lib/options.js';
import { useSave } from '../lib/save.js';
import { TONES } from '../lib/tones.js';

const PERIODS = [{ value: 'week', label: 'This week' }, { value: 'month', label: '30 days' }, { value: 'year', label: 'Year' }];

export default function Sports() {
  const [period, setPeriod] = useState('month');
  const [type, setType] = useState(null);
  const [form, setForm] = useState(null);
  const to = today();
  const from = { week: weekStart(to), month: addDays(to, -29), year: addDays(to, -364) }[period];
  const { data, error } = useSWR(`workouts?from=${from}&to=${to}`, { keepPreviousData: true });
  const { data: garmin } = useSWR('garmin');
  const { save, busy } = useSave();

  if (!data) return <Waiting error={error} />;

  const types = [...new Set(data.items.map((row) => row.type))];
  const chosen = types.includes(type) ? type : null;
  const rows = data.items.filter((row) => !chosen || row.type === chosen);
  const distance = rows.reduce((sum, { distanceKm }) => sum + (distanceKm ?? 0), 0);

  return (
    <Page tone={TONES.sports} title="Sports" back="/track" action={<Button small onClick={() => setForm({})}><Plus className="size-4" />Add</Button>}>
      <Choice options={PERIODS} value={period} onChange={setPeriod} />
      {types.length > 1 && <Choice clearable options={types.map((name) => ({ value: name, label: capital(name) }))} value={chosen} onChange={setType} />}
      <Card className="grid grid-cols-3 gap-3 text-center">
        <p><strong className="block text-2xl">{rows.length}</strong><span className="text-sm text-soft">{rows.length === 1 ? 'workout' : 'workouts'}</span></p>
        <p><strong className="block text-2xl">{duration(rows.reduce((sum, { minutes }) => sum + minutes, 0) / 60)}</strong><span className="text-sm text-soft">moving</span></p>
        <p><strong className="block text-2xl">{Math.round(distance * 10) / 10}</strong><span className="text-sm text-soft">km</span></p>
      </Card>
      {garmin?.connected && (
        <Button small variant="soft" busy={busy} onClick={() => save(() => api.post('garmin/sync'))}>
          {!busy && <RefreshCw className="size-4" />}
          Get new workouts from Garmin
        </Button>
      )}
      {rows.length ? (
        <ul className="flex flex-col gap-3">
          {rows.map((workout) => {
            return (
              <li key={workout.id}>
                <Card as="button" type="button" onClick={() => setForm({ workout })} className="flex w-full items-center gap-4 text-left transition hover:bg-shade">
                  <Badge icon={sportIcon(workout.type)} quiet />
                  <span className="min-w-0 grow">
                    <span className="block font-bold wrap-break-word">{capital(workout.type)}{workout.footballKind && <span className="font-normal text-soft">, {workout.footballKind}</span>}</span>
                    <span className="block text-sm text-soft">{relativeDay(workout.day)}, {workout.time}{workout.fromGarmin && ' · Garmin'}</span>
                  </span>
                  <span className="shrink-0 text-right text-sm">
                    <span className="block font-bold">{duration(workout.minutes / 60)}</span>
                    <span className="block text-soft">{[workout.distanceKm && `${workout.distanceKm} km`, workout.heartRate && `${workout.heartRate} bpm`].filter(Boolean).join(' · ')}</span>
                  </span>
                </Card>
              </li>
            );
          })}
        </ul>
      ) : <Empty>No workouts in this period.</Empty>}
      {form && <WorkoutForm workout={form.workout} onClose={() => setForm(null)} />}
    </Page>
  );
}
