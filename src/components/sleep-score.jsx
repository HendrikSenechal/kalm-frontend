import { useState } from 'react';
import useSWR from 'swr';
import { Check, CircleOff } from 'lucide-react';
import * as api from '../api/index.js';
import { toNumber, useSave } from '../lib/save.js';
import { Button, Waiting } from './ui.jsx';

/**
 * Last night's sleep score, or that there is none. `onDone` when either is
 * answered; `trial` saves nothing. Garmin is asked for a score that isn't
 * there yet.
 */
export default function SleepScore({ day, trial = false, onDone }) {
  const { data, error, mutate } = useSWR(`sleep?from=${day}&to=${day}`);
  const { data: garmin } = useSWR('garmin');
  const score = data?.items[0]?.score ?? null;
  const asks = !trial && data && score === null && garmin?.connected;
  // Without an answer you fill it in yourself
  useSWR(asks ? ['garmin-night', day] : null, async () => {
    await api.post('garmin/sync');
    await mutate();
    return true;
  }, { revalidateOnFocus: false, revalidateOnReconnect: false, shouldRetryOnError: false });

  return data ? <ScoreForm key={score} day={day} night={trial ? undefined : data.items[0]} trial={trial} onDone={onDone} /> : <Waiting error={error} />;
}

function ScoreForm({ day, night, trial, onDone }) {
  const [score, setScore] = useState(night?.score ?? '');
  const { save, busy } = useSave();

  const answer = async (value) => {
    // The rest of the night stays as it was
    const body = { bedtime: night?.bedtime ?? null, wakeTime: night?.wakeTime ?? null, rested: night?.rested ?? null, score: value };
    const same = value === (night?.score ?? null);
    if (trial || same || await save(() => api.put(`sleep/${day}`, body))) onDone();
  };
  const submit = (e) => {
    e.preventDefault();
    answer(toNumber(score));
  };

  return (
    <form onSubmit={submit} className="flex w-full max-w-xs flex-col items-center gap-5 text-center">
      <label htmlFor="sleep-score" className="text-2xl font-bold">What was your sleep score?</label>
      <input id="sleep-score" type="number" inputMode="numeric" required min={0} max={100} step={1} placeholder="0 to 100" value={score} onChange={(e) => setScore(e.target.value)} className="input h-20 text-center text-4xl font-bold tabular-nums placeholder:text-lg placeholder:font-normal" />
      <Button type="submit" busy={busy} className="min-w-40"><Check className="size-5" />Save</Button>
      <Button variant="soft" disabled={busy} onClick={() => answer(null)}><CircleOff className="size-5" />I didn't wear my sensor</Button>
    </form>
  );
}
