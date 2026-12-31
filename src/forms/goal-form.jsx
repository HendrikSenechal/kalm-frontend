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
import { goalBody } from '../lib/todo.js';
import { TONES } from '../lib/tones.js';

export default function GoalForm({ goal, term = 'short', onClose }) {
  const { data } = useSWR('goals');
  const [values, set] = useForm(goal
    ? goalBody(goal)
    : { title: '', term, goalId: null, areaId: null, why: '', day: '', done: false });
  // What's typed; until then the one it has
  const [typed, setTyped] = useState(null);
  const { save, busy } = useSave();
  const place = GOAL_TERMS.findIndex(({ value }) => value === values.term);
  // It can be part of one that takes longer
  const longer = GOAL_TERMS.slice(place + 1).map(({ value }) => value);
  const parents = (data?.goals ?? []).filter((other) => longer.includes(other.term) && other.id !== goal?.id && (!other.done || other.id === values.goalId));
  const areas = data?.areas ?? [];
  const areaName = typed ?? areas.find(({ id }) => id === values.areaId)?.name ?? '';
  const parent = parents.find(({ id }) => id === values.goalId);
  const parentArea = areas.find(({ id }) => id === parent?.area);

  const submit = async () => {
    const body = { ...values, goalId: parent?.id ?? null, day: values.day || null };
    const done = await save(async () => {
      if (typed !== null) body.areaId = await areaIdFor(typed);
      return goal ? api.put(`goals/${goal.id}`, body) : api.post('goals', body);
    }, { done: 'Saved' });
    if (done) onClose();
  };

  return (
    <FormSheet
      tone={TONES.goals}
      title={goal ? 'Goal' : 'A new goal'}
      onClose={onClose}
      onSubmit={submit}
      onDelete={goal && (async () => (await save(() => api.remove(`goals/${goal.id}`), { done: 'Deleted' })) && onClose())}
      deleteMessage={`Delete "${goal?.title}"? Its to-dos stay.`}
      busy={busy}
    >
      <TextField label="What do you want to reach?" required maxLength={200} value={values.title} onChange={set('title')} />
      <Group label="When" hint={GOAL_TERMS[place].hint}><Choice options={GOAL_TERMS.map(({ value, name }) => ({ value, label: name }))} value={values.term} onChange={set('term')} /></Group>
      {parents.length > 0 && (
        <Field label="Part of a bigger goal">
          {(id) => <Dropdown id={id} look="field" value={parent?.id ?? null} onChange={set('goalId')} options={[{ value: null, label: 'No, on its own' }, ...goalsByTerm(parents)]} />}
        </Field>
      )}
      <AreaField areas={areas} value={areaName} onChange={setTyped} from={parentArea && `Like its bigger goal: ${parentArea.name}.`} />
      <DateField label="By when" hint="Only if a date helps you." value={values.day} onChange={set('day')} />
      <NoteField label="Why it matters to me" maxLength={2000} value={values.why} onChange={set('why')} />
      {goal && <Switch label="Reached" checked={values.done} onChange={set('done')} />}
    </FormSheet>
  );
}
