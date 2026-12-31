import useSWR from 'swr';
import { today } from '../lib/dates.js';
import ComboField from './combo-field.jsx';
import { DateField } from './day-picker.jsx';
import PhotoField from './photo-field.jsx';
import { Choice, Field, Group, NoteField, NumberField, Switch, TextField } from './ui.jsx';

const OFTEN = [
  { value: 7, label: 'Weekly' },
  { value: 14, label: 'Every 2 weeks' },
  { value: 30, label: 'Monthly' },
  { value: 90, label: 'Every 3 months' },
];

/** Everything about a friend; `form`: from useFriendForm. `children`: next to the photo, under the name. `action`: next to the last field. */
export default function FriendFields({ friend, form: { values, set, photo, setPhoto }, action, children }) {
  const { data } = useSWR('friends');
  const groups = [...new Set((data?.items ?? []).map(({ group }) => group).filter(Boolean))].sort();
  return (
    <>
      <PhotoField name={values.name} path={friend?.photo} value={photo} onChange={setPhoto}>
        <div className="flex min-w-0 grow flex-col gap-3">
          <TextField label="Name" required maxLength={100} value={values.name} onChange={set('name')} />
          {children}
        </div>
      </PhotoField>
      <div className="grid gap-x-6 gap-y-3 md:grid-cols-2 md:items-end">
        <Field label="Group">{(id) => <ComboField id={id} options={groups} placeholder="Football, school, work…" maxLength={50} value={values.group} onChange={set('group')} />}</Field>
        {values.group.trim() && <Switch label="Only meet them in the group" checked={values.withGroup} onChange={set('withGroup')} />}
      </div>
      <Group label="How often would you like to see them?" hint="Leave it empty if there's no rhythm.">
        <Choice clearable options={OFTEN} value={Number(values.everyDays)} onChange={set('everyDays')} />
      </Group>
      <div className="grid gap-5 md:grid-cols-3 md:gap-4">
        <NumberField label="Or every … days" min={1} max={730} value={values.everyDays} onChange={set('everyDays')} />
        <DateField label="Last seen" min={friend?.lastHangout ?? undefined} max={today()} value={values.seenOn} onChange={set('seenOn')} />
        <DateField label="Birthday" min="1900-01-01" max={today()} value={values.birthday} onChange={set('birthday')} />
      </div>
      <NoteField label="Notes" rows={2} maxLength={5000} value={values.notes} onChange={set('notes')} />
      {friend && (
        <div className="flex items-center gap-5">
          <div className="min-w-0 grow"><Switch label="Inactive" checked={values.inactive} onChange={set('inactive')} /></div>
          {action}
        </div>
      )}
    </>
  );
}
