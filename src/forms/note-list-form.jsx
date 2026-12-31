import { Check } from 'lucide-react';
import * as api from '../api/index.js';
import FormSheet from '../components/form-sheet.jsx';
import { Group, TextField } from '../components/ui.jsx';
import { NOTE_TONES } from '../lib/notes.js';
import { useForm, useSave } from '../lib/save.js';

/** A list of your own in Notes. `onSaved` gets its key; `tone`: for a new one. */
export default function NoteListForm({ list, tone = 'purple', onSaved, onDeleted, onClose }) {
  const [values, set] = useForm({ name: list?.name ?? '', tone: list?.tone ?? tone });
  const { save, busy } = useSave();
  const submit = async () => {
    const saved = await save(() => (list ? api.put(`lists/${list.key}`, values) : api.post('lists', values)), { done: 'Saved' });
    if (saved) onSaved(list?.key ?? saved.key);
  };
  const remove = async () => {
    // What was on it is gone too, so first to another list
    if (await save(() => api.remove(`lists/${list.key}`), { refresh: false, done: 'Deleted' })) onDeleted();
  };
  return (
    <FormSheet
      tone={`tone-${values.tone}`}
      title={list ? 'Change list' : 'New list'}
      onClose={onClose}
      onSubmit={submit}
      onDelete={list && remove}
      deleteMessage={`Delete "${list?.name}" with everything on it, also what's in its archive? This can't be undone.`}
      busy={busy}
    >
      <TextField label="Name" required maxLength={50} placeholder="Films, gifts, places to go…" value={values.name} onChange={set('name')} />
      <Group label="Colour">
        <div role="radiogroup" aria-label="Colour" className="grid w-max grid-cols-6 gap-0.5">
          {NOTE_TONES.map(({ value, label }) => (
            <button key={value} type="button" role="radio" aria-checked={value === values.tone} aria-label={label} title={label} onClick={() => set('tone')(value)} className={`tone-${value} flex size-11 items-center justify-center rounded-full transition hover:bg-shade`}>
              <span className="flex size-7 items-center justify-center rounded-full bg-accent text-on-accent">{value === values.tone && <Check className="size-4.5" strokeWidth={3} />}</span>
            </button>
          ))}
        </div>
      </Group>
    </FormSheet>
  );
}
