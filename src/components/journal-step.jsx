import { useState } from 'react';
import useSWR from 'swr';
import { Check } from 'lucide-react';
import * as api from '../api/index.js';
import { currentTime } from '../lib/dates.js';
import { JOURNAL_MOMENTS } from '../lib/journal.js';
import { useSave } from '../lib/save.js';
import { showWarning } from '../lib/toast.js';
import { Button, NoteField, Waiting } from './ui.jsx';

/**
 * The journal in the morning or evening routine. `onDone` once there's
 * something written; `trial` saves nothing.
 */
export default function JournalStep({ day, moment, trial = false, onDone }) {
  // Asked again every time it opens: an old copy would undo what was written since
  const [opened] = useState(() => Date.now());
  const { data, error } = useSWR(['journal-step', day, opened], () => api.get(`journal?from=${day}&to=${day}`), { revalidateOnFocus: false });
  if (!data) return <Waiting error={error} />;
  return <StepForm day={day} moment={moment} entry={trial ? undefined : data.items.find((row) => row.moment === moment)} trial={trial} onDone={onDone} />;
}

function StepForm({ day, moment, entry, trial, onDone }) {
  const [text, setText] = useState(entry?.text ?? '');
  const { save, busy } = useSave();

  const submit = async (e) => {
    e.preventDefault();
    if (trial) {
      onDone();
      return;
    }
    if (!text.trim()) {
      showWarning('Write something first, one sentence is enough.');
      return;
    }
    const body = { day, moment, time: entry ? entry.time : currentTime(), text: text.trim() };
    if (await save(() => (entry ? api.put(`journal/${entry.id}`, body) : api.post('journal', body)))) onDone();
  };

  return (
    <form onSubmit={submit} className="flex w-full max-w-md flex-col gap-5">
      <div className="text-center">
        <p className="text-2xl font-bold">Write in your journal</p>
        <p className="mt-2 text-soft">One sentence is enough.</p>
      </div>
      <NoteField label={JOURNAL_MOMENTS[moment].question} maxLength={5000} rows={6} value={text} onChange={setText} />
      <Button type="submit" busy={busy} className="min-w-40 self-center"><Check className="size-5" />Save</Button>
    </form>
  );
}
