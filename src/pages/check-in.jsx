import { useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import useSWR from 'swr';
import * as api from '../api/index.js';
import { Button, Card, Group, MoodPicker, NoteField, NumberField, Page, ScalePicker, Tags, TextField, Waiting } from '../components/ui.jsx';
import { currentTime } from '../lib/dates.js';
import { EVENING_FACTORS, FEELINGS } from '../lib/options.js';
import { toNumber, useForm, useSave } from '../lib/save.js';
import { showWarning } from '../lib/toast.js';
import { TONES } from '../lib/tones.js';

const TITLES = { morning: 'Good morning', evening: 'Looking back', other: 'How do you feel?' };

function CheckInForm({ moment, data, existing }) {
  const navigate = useNavigate();
  const { day, sleep, plan } = data;
  const [values, set] = useForm({ mood: existing?.mood ?? null, energy: existing?.energy ?? null, tags: existing?.tags ?? [], note: existing?.note ?? '' });
  const [night, setNight] = useForm({ bedtime: sleep?.bedtime ?? '', wakeTime: sleep?.wakeTime ?? '', score: sleep?.score ?? '', rested: sleep?.rested ?? null });
  const [priorities, setPriorities] = useState(() => [0, 1, 2].map((n) => plan.priorities[n] ?? { text: '', done: false }));
  const [review, setReview] = useState(plan.review ?? '');
  const { save, busy } = useSave();
  const morning = moment === 'morning';
  const evening = moment === 'evening';

  const submit = async (e) => {
    e.preventDefault();
    if (!values.mood) {
      showWarning('Choose how you feel first.');
      return;
    }
    const saved = await save(async () => {
      const body = { ...values, day, time: existing?.time ?? currentTime(), moment };
      const requests = [];
      if (morning && Object.values(night).some(Boolean)) {
        requests.push(api.put(`sleep/${day}`, { bedtime: night.bedtime || null, wakeTime: night.wakeTime || null, score: toNumber(night.score), rested: night.rested }));
      }
      if (morning || evening) {
        requests.push(api.put(`day-plans/${day}`, { priorities: priorities.filter(({ text }) => text.trim()), ...(review !== (plan.review ?? '') && { review }) }));
      }
      await Promise.all(requests);
      // Last: when one of the others fails, saving again doesn't make a second one
      await (existing ? api.put(`checkins/${existing.id}`, body) : api.post('checkins', body));
    }, { done: 'Saved' });
    if (saved) navigate('/');
  };

  const setPriority = (index, change) => setPriorities(priorities.map((item, n) => (n === index ? { ...item, ...change } : item)));

  return (
    <form onSubmit={submit} className="flex flex-col gap-4">
      <Card className="flex flex-col gap-5">
        <Group label="Mood"><MoodPicker value={values.mood} onChange={set('mood')} /></Group>
        <Group label="Energy"><ScalePicker value={values.energy} onChange={set('energy')} low="Empty" high="Full" /></Group>
        <Group label="What fits?"><Tags options={FEELINGS} value={values.tags} onChange={set('tags')} addable="Something else" /></Group>
        {evening && (
          <Group label="Was there any of this tonight?" hint="It may explain how you sleep.">
            <Tags options={EVENING_FACTORS} value={values.tags.filter((tag) => EVENING_FACTORS.includes(tag))} onChange={(factors) => set('tags')([...values.tags.filter((tag) => !EVENING_FACTORS.includes(tag)), ...factors])} />
          </Group>
        )}
        <NoteField label="Anything on your mind?" maxLength={5000} value={values.note} onChange={set('note')} />
      </Card>

      {morning && (
        <Card className="flex flex-col gap-5">
          <h2 className="font-bold">Last night</h2>
          <div className="grid grid-cols-2 gap-3">
            <TextField label="Went to bed" type="time" value={night.bedtime} onChange={setNight('bedtime')} />
            <TextField label="Woke up" type="time" value={night.wakeTime} onChange={setNight('wakeTime')} />
          </div>
          <Group label="How rested are you?"><ScalePicker value={night.rested} onChange={setNight('rested')} low="Not at all" high="Fully" /></Group>
          <NumberField label="Garmin sleep score" max={100} value={night.score} onChange={setNight('score')} />
        </Card>
      )}

      {(morning || evening) && (
        <Card className="flex flex-col gap-3">
          <h2 className="font-bold">{morning ? 'Your three priorities' : 'Your priorities today'}</h2>
          {priorities.map((priority, index) => (evening && !priority.text ? null : (
            <div key={index} className="flex items-center gap-3">
              {evening && <input type="checkbox" aria-label={`${priority.text} done`} checked={priority.done} onChange={(e) => setPriority(index, { done: e.target.checked })} className="size-5 shrink-0 accent-accent" />}
              <input aria-label={`Priority ${index + 1}`} placeholder={`${index + 1}.`} maxLength={200} className="input" value={priority.text} onChange={(e) => setPriority(index, { text: e.target.value })} />
            </div>
          )))}
          {evening && !priorities.some(({ text }) => text) && <p className="text-soft">None set this morning.</p>}
          {evening && <NoteField label="What went well, and what was hard?" maxLength={5000} rows={4} value={review} onChange={setReview} />}
        </Card>
      )}

      <Button type="submit" busy={busy}>Save</Button>
    </form>
  );
}

export default function CheckIn() {
  const { moment: asked } = useParams();
  const [params] = useSearchParams();
  const { data, error } = useSWR('today', { revalidateOnFocus: false });
  const moment = TITLES[asked] ? asked : 'other';
  const id = Number(params.get('id'));
  // A morning or evening has one; an extra one is new, unless it's named
  const existing = data?.checkins.find((row) => (id ? row.id === id : moment !== 'other' && row.moment === moment));

  return (
    <Page tone={TONES.mood} title={TITLES[moment]} back="/">
      {data ? <CheckInForm key={`${data.day}${existing?.id}`} moment={moment} data={data} existing={existing} /> : <Waiting error={error} />}
    </Page>
  );
}
