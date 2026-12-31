import useSWR from 'swr';
import * as api from '../api/index.js';
import Dropdown from '../components/dropdown.jsx';
import FriendPicker from '../components/friend-picker.jsx';
import FormSheet from '../components/form-sheet.jsx';
import { DateField } from '../components/day-picker.jsx';
import { Field, Group, NoteField, Switch, TextField } from '../components/ui.jsx';
import { today } from '../lib/dates.js';
import { PLAN_GROUPS } from '../lib/options.js';
import { useForm, useSave } from '../lib/save.js';
import { PLAN_TONES, TONES } from '../lib/tones.js';

const COLOURS = [{ value: null, label: 'Automatic, from the title' }, ...PLAN_GROUPS.map((group) => ({ ...group, tone: PLAN_TONES[group.value] }))];

/** `item`: one that's there already; its `withIds`: the friends it's with, also from the title. `title` and the rest: to start a new one with. */
export default function PlannerForm({ item, title = '', day, startTime, endTime, topic = null, friendIds = null, onClose }) {
  const { data: friends } = useSWR('friends');
  const { withIds = [], ...own } = item ?? {};
  const [values, set] = useForm(item ? own : { title, day: day ?? today(), startTime: startTime ?? '', endTime: endTime ?? '', notes: '', done: false, topic, friendIds });
  const { save, busy } = useSave();

  // The assistant says what something is about, which isn't a choice of colour
  const colour = PLAN_GROUPS.some(({ value }) => value === values.topic) ? values.topic : null;

  const submit = async () => {
    const { id, ...body } = values;
    body.startTime = body.startTime || null;
    body.endTime = body.endTime || null;
    if (await save(() => (id ? api.put(`planner/${id}`, body) : api.post('planner', body)), { done: 'Saved' })) onClose();
  };

  return (
    <FormSheet
      tone={TONES.plan}
      title={item ? 'Plan' : 'Add to your plan'}
      onClose={onClose}
      onSubmit={submit}
      onDelete={item && (async () => (await save(() => api.remove(`planner/${item.id}`), { done: 'Deleted' })) && onClose())}
      deleteMessage={`Delete "${item?.title}"?`}
      busy={busy}
    >
      <TextField label="What" required maxLength={200} value={values.title} onChange={set('title')} />
      <DateField label="Day" required value={values.day} onChange={set('day')} />
      <div className="grid grid-cols-2 gap-3">
        <TextField label="From" type="time" value={values.startTime} onChange={set('startTime')} />
        <TextField label="Until" type="time" disabled={!values.startTime} value={values.endTime} onChange={set('endTime')} />
      </div>
      <p className="-mt-3 text-xs text-soft">Without a time it's a task for some moment that day.</p>
      <Field label="Colour">{(id) => <Dropdown id={id} look="field" options={COLOURS} value={colour} onChange={set('topic')} />}</Field>
      {friends?.items.length > 0 && (
        <Group label="With" hint="A friend you name in the title counts by themselves. Tick it off when it's done, and their last seen date changes along.">
          <FriendPicker friends={friends.items} value={values.friendIds ?? withIds} onChange={set('friendIds')} />
        </Group>
      )}
      <NoteField label="Notes" maxLength={5000} value={values.notes} onChange={set('notes')} />
      {item && <Switch label="Done" checked={values.done} onChange={set('done')} />}
    </FormSheet>
  );
}
