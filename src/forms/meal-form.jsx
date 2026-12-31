import { useState } from 'react';
import useSWR from 'swr';
import { Camera, Sparkles, X } from 'lucide-react';
import * as api from '../api/index.js';
import FormSheet from '../components/form-sheet.jsx';
import { DateField } from '../components/day-picker.jsx';
import { Button, Choice, Field, Group, IconButton, MicButton, NumberField, ScalePicker, Switch, TextField } from '../components/ui.jsx';
import { useAuth } from '../contexts/auth.js';
import { currentTime, today } from '../lib/dates.js';
import { prepareFile } from '../lib/image.js';
import { MEAL_CONTEXTS, MEAL_KINDS } from '../lib/options.js';
import { toNumber, useForm, useSave } from '../lib/save.js';
import { TONES } from '../lib/tones.js';

const NUTRITION = [['kcal', 'Calories (kcal)'], ['protein', 'Protein (g)'], ['carbs', 'Carbs (g)'], ['fat', 'Fat (g)']];

const kindNow = () => {
  const time = currentTime();
  if (time < '10:30') return 'breakfast';
  if (time >= '11:30' && time < '14:30') return 'lunch';
  if (time >= '17:30' && time < '21:00') return 'dinner';
  return 'snack';
};

/** A new meal, or changing one (`meal`). */
export default function MealForm({ meal, day, onClose }) {
  const { user } = useAuth();
  const { data: favourites } = useSWR('favourite-meals');
  const [values, set, setValues] = useForm(meal ?? { day: day ?? today(), time: currentTime(), kind: kindNow(), description: '', rushed: false });
  const [photo, setPhoto] = useState(null);
  const [favourite, setFavourite] = useState(false);
  const { save, busy } = useSave();
  const estimate = useSave();

  const fill = (facts) => setValues((old) => ({ ...old, ...facts }));

  const askEstimate = async () => {
    const facts = await estimate.save(
      async () => api.upload('meals/estimate', { text: values.description, file: photo && (await prepareFile(photo)) }),
      { refresh: false },
    );
    if (facts) fill(facts);
  };

  const submit = async () => {
    const { id, ...body } = values;
    for (const [field] of NUTRITION) body[field] = toNumber(body[field]);
    const saved = await save(async () => {
      await (id ? api.put(`meals/${id}`, body) : api.post('meals', body));
      if (favourite) {
        const { kind, description, kcal, protein, carbs, fat } = body;
        await api.post('favourite-meals', { kind, description, kcal, protein, carbs, fat });
      }
    }, { done: 'Saved' });
    if (saved) onClose();
  };

  return (
    <FormSheet
      tone={TONES.meals}
      title={meal ? 'Meal' : 'Add a meal'}
      onClose={onClose}
      onSubmit={submit}
      onDelete={meal && (async () => (await save(() => api.remove(`meals/${meal.id}`), { done: 'Deleted' })) && onClose())}
      deleteMessage="Delete this meal?"
      busy={busy}
    >
      <Choice options={MEAL_KINDS} value={values.kind} onChange={set('kind')} />

      {!meal && favourites?.items.length > 0 && (
        <Group label="Saved meals">
          <ul className="flex flex-wrap gap-2">
            {favourites.items.map(({ id, kind, description, kcal, protein, carbs, fat }) => (
              <li key={id} className="flex max-w-full items-center rounded-full bg-shade">
                <button type="button" onClick={() => fill({ kind, description, kcal, protein, carbs, fat })} className="min-h-10 min-w-0 truncate pl-4 text-sm font-bold">{description}</button>
                <IconButton label={`Forget ${description}`} icon={X} onClick={() => save(() => api.remove(`favourite-meals/${id}`), { done: 'Deleted' })} />
              </li>
            ))}
          </ul>
        </Group>
      )}

      <Field label="What did you have?">
        {(id) => (
          <>
            <textarea id={id} required maxLength={500} rows={2} className="input block" value={values.description} onChange={(e) => set('description')(e.target.value)} />
            <div className="mt-1 flex flex-wrap items-center gap-2">
              <MicButton onText={(text) => set('description')(`${values.description} ${text}`.trim())} />
              {user.aiReady && (
                <>
                  <label className="flex min-h-11 items-center gap-2 rounded-full px-3 text-sm font-bold text-soft focus-within:outline-2 focus-within:outline-accent-ink hover:text-ink">
                    <Camera className="size-5" />
                    {photo ? 'Other photo' : 'Photo'}
                    <input type="file" accept="image/*" className="sr-only" onChange={(e) => setPhoto(e.target.files[0] ?? null)} />
                  </label>
                  <Button small variant="soft" busy={estimate.busy} disabled={!values.description.trim() && !photo} onClick={askEstimate}>
                    <Sparkles className="size-4" />
                    Estimate
                  </Button>
                </>
              )}
            </div>
            {photo && <p className="text-xs text-soft">{photo.name}. Only used for the estimate, not kept.</p>}
          </>
        )}
      </Field>

      <div className="grid grid-cols-2 gap-3">
        {NUTRITION.map(([field, label]) => (
          <NumberField key={field} label={label} max={10000} value={values[field]} onChange={set(field)} />
        ))}
      </div>
      <div className="grid grid-cols-2 gap-3">
        <DateField label="Day" required value={values.day} onChange={set('day')} />
        <TextField label="Time" type="time" required value={values.time} onChange={set('time')} />
      </div>
      <Group label="Where"><Choice clearable options={MEAL_CONTEXTS} value={values.context} onChange={set('context')} /></Group>
      <Switch label="I ate in a rush" checked={values.rushed} onChange={set('rushed')} />
      <details>
        <summary className="min-h-11 py-2 font-bold">How did it feel?</summary>
        <div className="flex flex-col gap-4 pt-2">
          <Group label="Hunger before"><ScalePicker value={values.hungerBefore} onChange={set('hungerBefore')} low="Not hungry" high="Very hungry" /></Group>
          <Group label="Fullness after"><ScalePicker value={values.fullnessAfter} onChange={set('fullnessAfter')} low="Still hungry" high="Too full" /></Group>
          <Group label="Energy after"><ScalePicker value={values.energyAfter} onChange={set('energyAfter')} low="Drained" high="Energised" /></Group>
          <Group label="Mood after"><ScalePicker value={values.moodAfter} onChange={set('moodAfter')} low="Low" high="Great" /></Group>
        </div>
      </details>
      {!meal && <Switch label="Save it to use again" checked={favourite} onChange={setFavourite} />}
    </FormSheet>
  );
}
