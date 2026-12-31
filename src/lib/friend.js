import { useRef, useState } from 'react';
import * as api from '../api/index.js';
import { toNumber, useSave } from './save.js';

const text = (value) => String(value ?? '');

/**
 * Adding a friend, or changing one (`friend`). It only keeps what you changed:
 * the rest follows the friend, also when a hangout moves "last seen".
 */
export function useFriendForm(friend) {
  const [changes, setChanges] = useState({});
  const [photo, setPhoto] = useState();
  // Added already, when only the photo failed: not a second time
  const added = useRef(friend?.id);
  const { save, busy } = useSave();

  const own = {
    name: friend?.name ?? '',
    group: friend?.group ?? '',
    withGroup: friend?.withGroup ?? false,
    everyDays: friend ? friend.everyDays : 14,
    birthday: friend?.birthday ?? '',
    seenOn: friend?.lastSeen ?? '',
    notes: friend?.notes ?? '',
    inactive: friend?.inactive ?? false,
  };
  const values = { ...own, ...changes };
  const isChanged = (field) => field in changes && text(changes[field]) !== text(own[field]);

  const submit = async () => {
    const { seenOn, ...rest } = values;
    const body = { ...rest, everyDays: toNumber(values.everyDays), birthday: values.birthday || null };
    // Left out: as it was. That of a hangout comes from there
    if (isChanged('seenOn')) body.seenOn = seenOn && seenOn !== friend?.lastHangout ? seenOn : null;
    const saved = await save(async () => {
      if (added.current) await api.put(`friends/${added.current}`, body);
      else added.current = (await api.post('friends', body)).id;
      if (photo) await api.putPhoto(`friends/${added.current}/photo`, photo);
    }, { done: 'Saved' });
    if (saved) undo();
    return saved;
  };
  const undo = () => {
    setChanges({});
    setPhoto(undefined);
  };

  return {
    values,
    set: (field) => (value) => setChanges((old) => ({ ...old, [field]: value })),
    // Back to what's saved, of one field
    forget: (field) => setChanges(({ [field]: _FIELD, ...old }) => old),
    photo,
    setPhoto,
    changed: photo !== undefined || Object.keys(changes).some(isChanged),
    submit,
    undo,
    busy,
  };
}
