import { useState } from 'react';
import * as api from '../api/index.js';
import FormSheet from '../components/form-sheet.jsx';
import { NoteField } from '../components/ui.jsx';
import { currentTime, today } from '../lib/dates.js';
import { JOURNAL_MOMENTS } from '../lib/journal.js';
import { useSave } from '../lib/save.js';
import { TONES } from '../lib/tones.js';

/** Something for in the journal, now; or `entry`, to change what's in it. */
export default function JournalForm({ entry, onClose }) {
  const [text, setText] = useState(entry?.text ?? '');
  const { save, busy } = useSave();

  const submit = async () => {
    const { id, ...rest } = entry ?? { day: today(), time: currentTime(), moment: 'other' };
    const body = { ...rest, text: text.trim() };
    if (await save(() => (id ? api.put(`journal/${id}`, body) : api.post('journal', body)), { done: 'Saved' })) onClose();
  };

  return (
    <FormSheet
      tone={TONES.journal}
      title={entry ? 'Change entry' : 'Journal'}
      onClose={onClose}
      onSubmit={submit}
      onDelete={entry && (async () => (await save(() => api.remove(`journal/${entry.id}`), { done: 'Deleted' })) && onClose())}
      deleteMessage="Delete this from your journal?"
      busy={busy}
    >
      <NoteField label={JOURNAL_MOMENTS[entry?.moment ?? 'other'].question} required maxLength={5000} rows={8} value={text} onChange={setText} />
    </FormSheet>
  );
}
