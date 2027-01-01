import { useState } from 'react';
import useSWR from 'swr';
import * as api from '../api/index.js';
import FormSheet from '../components/form-sheet.jsx';
import { DateField } from '../components/day-picker.jsx';
import { Choice, Group, NoteField, NumberField, ScalePicker, TextField } from '../components/ui.jsx';
import { currentTime, today } from '../lib/dates.js';
import { capital, FOOTBALL_KINDS, INTENSITIES } from '../lib/options.js';
import { toNumber, useForm, useSave } from '../lib/save.js';
import { TONES } from '../lib/tones.js';

const OTHER = 'other…';

export default function WorkoutForm({ workout, day, type, onClose }) {
  const { data: types } = useSWR('workouts/types');
  const [values, set] = useForm(workout ?? { type: type ?? 'running', day: day ?? today(), time: currentTime(), minutes: '' });
  const [other, setOther] = useState(false);
  const { save, busy } = useSave();

  const known = [...new Set([...(types?.items ?? ['running', 'cycling', 'walking', 'football']), ...(other ? [] : [values.type])])];

  const submit = async () => {
    // Garmin's own numbers are only shown
    const { id, fromGarmin: _FROM, heartRate: _RATE, elevation: _ELEVATION, ...body } = values;
    body.minutes = toNumber(body.minutes);
    body.distanceKm = toNumber(body.distanceKm);
    if (await save(() => (id ? api.put(`workouts/${id}`, body) : api.post('workouts', body)), { done: 'Saved' })) onClose();
  };

  return (
    <FormSheet
      tone={TONES.sports}
      title={workout ? 'Workout' : 'Add a workout'}
      onClose={onClose}
      onSubmit={submit}
      onDelete={workout && !workout.fromGarmin && (async () => (await save(() => api.remove(`workouts/${workout.id}`), { done: 'Deleted' })) && onClose())}
      deleteMessage="Delete this workout?"
      busy={busy}
    >
      {workout?.fromGarmin && <p className="text-sm text-soft">From Garmin. Day, time and distance follow Garmin; the sport, how it felt and your notes are yours.</p>}
      <Choice
        options={[...known.map((name) => ({ value: name, label: capital(name) })), { value: OTHER, label: 'Other' }]}
        value={other ? OTHER : values.type}
        onChange={(chosen) => {
          setOther(chosen === OTHER);
          set('type')(chosen === OTHER ? '' : chosen);
        }}
      />
      {other && <TextField label="What did you do?" hint="It stays in the list for next time." required maxLength={50} value={values.type} onChange={set('type')} />}
      <div className="grid grid-cols-2 gap-3">
        <DateField label="Day" required value={values.day} onChange={set('day')} />
        <TextField label="Started at" type="time" required value={values.time} onChange={set('time')} />
        <NumberField label="Minutes" required min={1} max={1440} value={values.minutes} onChange={set('minutes')} />
        {values.type !== 'football' && <NumberField label="Distance (km)" step={0.01} max={2000} value={values.distanceKm} onChange={set('distanceKm')} />}
      </div>
      {values.type === 'football' && <Group label="Kind"><Choice clearable options={FOOTBALL_KINDS} value={values.footballKind} onChange={set('footballKind')} /></Group>}
      <Group label="Intensity"><Choice clearable options={INTENSITIES} value={values.intensity} onChange={set('intensity')} /></Group>
      <Group label="How you felt before"><ScalePicker value={values.feelingBefore} onChange={set('feelingBefore')} low="Low" high="Great" /></Group>
      <Group label="How you felt after"><ScalePicker value={values.feelingAfter} onChange={set('feelingAfter')} low="Low" high="Great" /></Group>
      <NoteField label="Notes" maxLength={5000} value={values.notes} onChange={set('notes')} />
    </FormSheet>
  );
}
