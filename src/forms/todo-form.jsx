import { useState } from 'react';
import useSWR from 'swr';
import * as api from '../api/index.js';
import AreaField from '../components/area-field.jsx';
import Dropdown from '../components/dropdown.jsx';
import FormSheet from '../components/form-sheet.jsx';
import { DateField } from '../components/day-picker.jsx';
import { Choice, Field, Group, NoteField, Switch, TextField } from '../components/ui.jsx';
import { GOAL_TERMS, goalsByTerm } from '../lib/options.js';
import { areaIdFor } from '../lib/areas.js';
import { useForm, useSave } from '../lib/save.js';
import { todoBody } from '../lib/todo.js';
import { TONES } from '../lib/tones.js';

export default function TodoForm({ todo, onClose }) {
  const { data } = useSWR('goals');
  const [values, set] = useForm(todo ? todoBody(todo) : { title: '', goalId: null, term: 'short', areaId: null, notes: '', day: '', time: '', done: false });
  // What's typed; until then the one it has
  const [typed, setTyped] = useState(null);
  const { save, busy } = useSave();
  const goals = (data?.goals ?? []).filter(({ id, done }) => !done || id === values.goalId);
  const areas = data?.areas ?? [];
  const areaName = typed ?? areas.find(({ id }) => id === values.areaId)?.name ?? '';
  const goalOptions = [
    { value: null, label: 'No goal' },
    ...goalsByTerm(goals),
  ];
  // What it takes over from its goal
  const goalArea = areas.find(({ id }) => id === goals.find((goal) => goal.id === values.goalId)?.area);

  const submit = async () => {
    const body = { ...values, day: values.day || null, time: (values.day && values.time) || null };
    const done = await save(async () => {
      if (typed !== null) body.areaId = await areaIdFor(typed);
      return todo ? api.put(`todos/${todo.id}`, body) : api.post('todos', body);
    }, { done: 'Saved' });
    if (done) onClose();
  };

  return (
    <FormSheet
      tone={TONES.todo}
      title={todo ? 'To do' : 'Something to do'}
      onClose={onClose}
      onSubmit={submit}
      onDelete={todo && (async () => (await save(() => api.remove(`todos/${todo.id}`), { done: 'Deleted' })) && onClose())}
      deleteMessage={`Delete "${todo?.title}"?`}
      busy={busy}
    >
      <TextField label="What" required maxLength={200} value={values.title} onChange={set('title')} />
      {goals.length > 0 && (
        <Field label="A step towards">
          {(id) => <Dropdown id={id} look="field" value={values.goalId} onChange={set('goalId')} options={goalOptions} />}
        </Field>
      )}
      {/* With a goal it's on the list of that goal */}
      {!values.goalId && <Group label="When" hint={GOAL_TERMS.find(({ value }) => value === values.term)?.hint}><Choice options={GOAL_TERMS.map(({ value, name }) => ({ value, label: name }))} value={values.term} onChange={set('term')} /></Group>}
      <AreaField areas={areas} value={areaName} onChange={setTyped} from={goalArea && `Like its goal: ${goalArea.name}.`} />
      <DateField label="Done by" hint="Only if it has to be." value={values.day} onChange={set('day')} />
      {values.day && <TextField label="Remind me at" type="time" hint="In the app, not on your phone." value={values.time ?? ''} onChange={set('time')} />}
      <NoteField label="Notes" maxLength={5000} value={values.notes} onChange={set('notes')} />
      {todo && <Switch label="Done" checked={values.done} onChange={set('done')} />}
    </FormSheet>
  );
}
