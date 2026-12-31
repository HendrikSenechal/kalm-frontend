import useSWR from 'swr';
import * as api from '../api/index.js';
import FriendPicker from '../components/friend-picker.jsx';
import FormSheet from '../components/form-sheet.jsx';
import { DateField } from '../components/day-picker.jsx';
import { Choice, Group, LinkButton, NoteField, ScalePicker, TextField } from '../components/ui.jsx';
import { today } from '../lib/dates.js';
import { useForm, useSave } from '../lib/save.js';
import { showWarning } from '../lib/toast.js';
import { TONES } from '../lib/tones.js';

const KINDS = [{ value: 'in_person', label: 'In person' }, { value: 'call', label: 'Call' }];

export default function HangoutForm({ hangout, friendId, onClose }) {
  const { data: friends } = useSWR('friends');
  const [values, set] = useForm(hangout
    ? { ...hangout, friendIds: hangout.friends.map(({ id }) => id) }
    : { friendIds: friendId ? [friendId] : [], day: today(), kind: 'in_person', activity: '' });
  const { save, busy } = useSave();

  const submit = async () => {
    if (!values.friendIds.length) {
      showWarning('Who was there? Choose at least one friend.');
      return;
    }
    const { id, friends: _FRIENDS, plannerItemId: _ITEM, ...body } = values;
    if (await save(() => (id ? api.put(`hangouts/${id}`, body) : api.post('hangouts', body)), { done: 'Saved' })) onClose();
  };

  return (
    <FormSheet
      tone={TONES.friends}
      title={hangout ? 'Hangout' : 'Add a hangout'}
      onClose={onClose}
      onSubmit={submit}
      onDelete={hangout && (async () => (await save(() => api.remove(`hangouts/${hangout.id}`), { done: 'Deleted' })) && onClose())}
      deleteMessage="Delete this hangout?"
      busy={busy}
    >
      <Group label="With">
        {friends?.items.length === 0 ? (
          <LinkButton small variant="soft" to="/track/friends">Add a friend first</LinkButton>
        ) : (
          <FriendPicker friends={friends?.items ?? []} value={values.friendIds} onChange={set('friendIds')} />
        )}
      </Group>
      <Choice options={KINDS} value={values.kind} onChange={set('kind')} />
      <TextField label="What did you do?" placeholder="Coffee, a walk…" maxLength={200} value={values.activity} onChange={set('activity')} />
      <DateField label="Day" required value={values.day} onChange={set('day')} />
      <Group label="How it felt"><ScalePicker value={values.feeling} onChange={set('feeling')} low="Draining" high="Wonderful" /></Group>
      <NoteField label="Note" maxLength={5000} value={values.note} onChange={set('note')} />
    </FormSheet>
  );
}
