import { useState } from 'react';
import useSWR from 'swr';
import { Plus } from 'lucide-react';
import * as api from '../api/index.js';
import FormSheet from '../components/form-sheet.jsx';
import { DateField } from '../components/day-picker.jsx';
import { Button, Card, CardTitle, Empty, Group, NumberField, Page, ScalePicker, TextField, Waiting } from '../components/ui.jsx';
import { useAuth } from '../contexts/auth.js';
import { addDays, daysFrom, duration, hoursSlept, lateBy, relativeDay, shortDay, today, weekday } from '../lib/dates.js';
import { toNumber, useForm, useSave } from '../lib/save.js';
import { TONES } from '../lib/tones.js';

const DAYS = 14;
const MAX_HOURS = 10;
// Later than this is late, as in the reminders
const LEEWAY = 30;

function NightForm({ night, onClose }) {
  const [values, set] = useForm({ day: night?.day ?? today(), bedtime: night?.bedtime ?? '', wakeTime: night?.wakeTime ?? '', score: night?.score ?? '', rested: night?.rested ?? null });
  const { save, busy } = useSave();
  const submit = async () => {
    const { day, ...body } = values;
    if (await save(() => api.put(`sleep/${day}`, { ...body, bedtime: body.bedtime || null, wakeTime: body.wakeTime || null, score: toNumber(body.score) }), { done: 'Saved' })) onClose();
  };
  return (
    <FormSheet tone={TONES.sleep} title="A night" onClose={onClose} onSubmit={submit} busy={busy}>
      <DateField label="The morning you woke up" required max={today()} disabled={Boolean(night)} value={values.day} onChange={set('day')} />
      <div className="grid grid-cols-2 gap-3">
        <TextField label="Went to bed" type="time" value={values.bedtime} onChange={set('bedtime')} />
        <TextField label="Woke up" type="time" value={values.wakeTime} onChange={set('wakeTime')} />
      </div>
      <NumberField label="Garmin sleep score" max={100} value={values.score} onChange={set('score')} />
      <Group label="How rested were you?"><ScalePicker value={values.rested} onChange={set('rested')} low="Not at all" high="Fully" /></Group>
    </FormSheet>
  );
}

export default function Sleep() {
  const { user } = useAuth();
  const to = today();
  const from = addDays(to, 1 - DAYS);
  const { data, error } = useSWR(`sleep?from=${from}&to=${to}`);
  const [form, setForm] = useState(null);

  if (!data) return <Waiting error={error} />;

  const { workday, weekend } = user.settings.rhythm;
  const nights = data.items.map((night) => ({
    ...night,
    hours: hoursSlept(night.bedtime, night.wakeTime),
    late: lateBy(night.bedtime, (weekday(night.day) >= 6 ? weekend : workday).bed),
  }));
  const measured = nights.filter(({ late }) => late !== null);
  const onTime = measured.filter(({ late }) => late <= LEEWAY).length;
  const known = nights.filter(({ hours }) => hours !== null);
  const average = known.length ? known.reduce((sum, { hours }) => sum + hours, 0) / known.length : null;

  return (
    <Page tone={TONES.sleep} title="Sleep" back="/track" action={<Button small onClick={() => setForm({})}><Plus className="size-4" />Add</Button>}>
      <Card>
        <CardTitle>The last two weeks</CardTitle>
        {average === null ? <Empty>No nights yet. The morning check-in asks about them too.</Empty> : (
          <>
            <p className="mb-4"><strong className="text-2xl">{duration(average)}</strong> <span className="text-soft">a night on average{measured.length > 0 && `, in bed on time ${onTime} of ${measured.length} nights`}</span></p>
            <ol className="flex h-32 items-end gap-1" aria-label="Hours slept a night">
              {daysFrom(from, DAYS).map((day) => {
                const hours = nights.find((night) => night.day === day)?.hours ?? null;
                return (
                  <li key={day} title={`${shortDay(day)}: ${hours === null ? 'not known' : duration(hours)}`} className="flex h-full min-w-0 grow basis-0 flex-col items-center justify-end gap-1">
                    {hours !== null && <span className="text-[0.65rem] text-soft tabular-nums">{hours.toFixed(1)}</span>}
                    <span className="w-full max-w-7 rounded-t-sm bg-accent" style={{ height: `${(Math.min(hours ?? 0, MAX_HOURS) / MAX_HOURS) * 75}%` }} />
                    <span className={`text-xs ${weekday(day) >= 6 ? 'font-bold' : 'text-soft'}`}>{Number(day.slice(8))}</span>
                  </li>
                );
              })}
            </ol>
          </>
        )}
        {(workday.bed || weekend.bed) && <p className="mt-3 text-sm text-soft">Your target: {[workday.bed && workday.wake && `${workday.bed} to ${workday.wake} on workdays`, weekend.bed && weekend.wake && `${weekend.bed} to ${weekend.wake} in weekends`].filter(Boolean).join(', ')}.</p>}
      </Card>
      {nights.length > 0 && (
        <Card className="py-1">
          <ul className="divide-y divide-line">
            {[...nights].reverse().map((night) => (
              <li key={night.day}>
                <button type="button" onClick={() => setForm({ night })} className="flex min-h-14 w-full items-center justify-between gap-3 text-left">
                  <span>
                    <span className="block font-bold">{relativeDay(night.day)}</span>
                    <span className="block text-sm text-soft">{night.bedtime ?? '?'} to {night.wakeTime ?? '?'}{night.late > LEEWAY && ` · ${duration(night.late / 60)} late`}</span>
                  </span>
                  <span className="text-right text-sm">
                    <span className="block font-bold">{night.hours !== null && duration(night.hours)}</span>
                    <span className="block text-soft">{[night.score !== null && `score ${night.score}`, night.rested !== null && `rested ${night.rested}/5`].filter(Boolean).join(' · ')}</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </Card>
      )}
      {form && <NightForm night={form.night} onClose={() => setForm(null)} />}
    </Page>
  );
}
