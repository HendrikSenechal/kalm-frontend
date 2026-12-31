import useSWR from 'swr';
import * as api from '../api/index.js';
import Dropdown from '../components/dropdown.jsx';
import FormSheet from '../components/form-sheet.jsx';
import { Choice, Field, Group, NumberField, Switch, TextField } from '../components/ui.jsx';
import { capital, FREQUENCIES, HABIT_ICONS, TIMES_OF_DAY, WEEKDAYS } from '../lib/options.js';
import { toNumber, useForm, useSave } from '../lib/save.js';
import { habitTone } from '../lib/tones.js';

export default function HabitForm({ habit, onClose, onDeleted }) {
  const { data: types } = useSWR('workouts/types');
  const { data: routines } = useSWR('routines');
  const [values, set] = useForm({
    name: habit?.name ?? '',
    icon: habit?.icon ?? 'star',
    timeOfDay: habit?.timeOfDay ?? 'anytime',
    frequency: habit?.frequency ?? 'daily',
    weekdays: habit?.weekdays ?? [],
    every: habit?.every ?? 3,
    target: habit?.target ?? 1,
    unit: habit?.unit ?? '',
    reminderTime: habit?.reminderTime ?? '',
    sport: habit?.sport ?? '',
    routineId: habit?.routineId ?? '',
    archived: habit?.archived ?? false,
  });
  const { save, busy } = useSave();

  const submit = async () => {
    const body = {
      ...values,
      every: toNumber(values.every) ?? 1,
      target: toNumber(values.target) ?? 1,
      reminderTime: values.reminderTime || null,
      routineId: toNumber(values.routineId),
    };
    if (await save(() => (habit ? api.put(`habits/${habit.id}`, body) : api.post('habits', body)), { done: 'Saved' })) onClose();
  };

  const counted = values.target !== 1;

  const sports = [...new Set([...(types?.items ?? []), ...(values.sport ? [values.sport] : [])])];

  return (
    <FormSheet
      tone={habitTone(values.icon)}
      title={habit ? 'Change habit' : 'New habit'}
      onClose={onClose}
      onSubmit={submit}
      onDelete={habit && (async () => {
        if (await save(() => api.remove(`habits/${habit.id}`), { refresh: false, done: 'Deleted' })) onDeleted();
      })}
      deleteMessage={`Delete "${habit?.name}" and its history? You can also archive it.`}
      busy={busy}
    >
      <TextField label="Name" required maxLength={100} value={values.name} onChange={set('name')} />
      <Group label="Icon">
        <div className="grid grid-cols-7 gap-1 sm:grid-cols-10">
          {Object.entries(HABIT_ICONS).map(([name, Icon]) => (
            <button key={name} type="button" aria-label={name} aria-pressed={values.icon === name} onClick={() => set('icon')(name)} className={`flex aspect-square items-center justify-center rounded-xl transition ${values.icon === name ? 'bg-accent-soft text-ink' : 'text-soft hover:bg-shade'}`}>
              <Icon className="size-5" />
            </button>
          ))}
        </div>
      </Group>
      <Group label="When"><Choice options={TIMES_OF_DAY} value={values.timeOfDay} onChange={set('timeOfDay')} /></Group>
      <Group label="How often"><Choice options={FREQUENCIES} value={values.frequency} onChange={set('frequency')} /></Group>
      {values.frequency === 'weekdays' && (
        <div role="group" aria-label="Days" className="grid grid-cols-7 gap-1">
          {WEEKDAYS.map(({ value, label }) => {
            const on = values.weekdays.includes(value);
            return (
              <button key={value} type="button" aria-pressed={on} onClick={() => set('weekdays')(on ? values.weekdays.filter((day) => day !== value) : [...values.weekdays, value])} className={`min-h-11 rounded-xl border text-sm font-bold transition ${on ? 'border-accent bg-accent-soft' : 'border-line bg-card text-soft'}`}>
                {label}
              </button>
            );
          })}
        </div>
      )}
      {values.frequency === 'weekly' && <NumberField label="Times a week" required min={1} max={7} value={values.every} onChange={set('every')} />}
      {values.frequency === 'interval' && <NumberField label="Every … days" required min={1} max={60} value={values.every} onChange={set('every')} />}
      <Switch label="Count it (like 8 glasses)" checked={counted} onChange={(on) => set('target')(on ? 8 : 1)} />
      {counted && (
        <div className="grid grid-cols-2 gap-3">
          <NumberField label="How many a day" required min={2} max={100} value={values.target} onChange={set('target')} />
          <TextField label="Of what" placeholder="glasses" maxLength={20} value={values.unit} onChange={set('unit')} />
        </div>
      )}
      <TextField label="Reminder" type="time" hint="Shows in the app, not on your phone." value={values.reminderTime} onChange={set('reminderTime')} />
      <Field label="Ticks itself off when I log">
        {(id) => <Dropdown id={id} look="field" value={values.sport} onChange={set('sport')} options={[{ value: '', label: 'No sport' }, ...sports.map((type) => ({ value: type, label: capital(type) }))]} />}
      </Field>
      <Field label="Or when I finish">
        {(id) => <Dropdown id={id} look="field" value={values.routineId} onChange={set('routineId')} options={[{ value: '', label: 'No routine' }, ...(routines?.items ?? []).map((routine) => ({ value: routine.id, label: routine.name }))]} />}
      </Field>
      {habit && <Switch label="Archived" checked={values.archived} onChange={set('archived')} />}
    </FormSheet>
  );
}
