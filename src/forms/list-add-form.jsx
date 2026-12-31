import { useEffect, useRef } from 'react';
import { Mic, Square } from 'lucide-react';
import * as api from '../api/index.js';
import ComboField from '../components/combo-field.jsx';
import FormSheet from '../components/form-sheet.jsx';
import { Field, IconButton } from '../components/ui.jsx';
import { useForm, useSave } from '../lib/save.js';
import { speechSupported, useSpeech } from '../lib/speech.js';

/** Something new on a list of Notes. `label`: what it's called there; `category`: to start with. */
export default function ListAddForm({ list, label, category = '', categories, tone, onAdded, onClose }) {
  const [values, set, setValues] = useForm({ title: '', category });
  const { save, busy } = useSave();
  const { listening, error: speechError, toggle } = useSpeech((text) => setValues((old) => ({ ...old, title: `${old.title.trimEnd()} ${text}`.trim() })));
  const title = useRef(null);
  // Once the sheet is open, so you can type straight away
  useEffect(() => {
    title.current.focus();
  }, []);

  const submit = async () => {
    const body = { title: values.title.trim(), category: values.category.trim() || null };
    if (body.title && await save(() => api.post(`lists/${list}`, body))) onAdded(body.category);
  };
  const mic = listening ? { label: 'Stop listening', icon: Square } : { label: 'Speak', icon: Mic };
  return (
    <FormSheet tone={tone} title="New" saveLabel="Add" onClose={onClose} onSubmit={submit} busy={busy}>
      <Field label="Category" hint="Type a new one, or pick one you used before.">{(id) => <ComboField id={id} options={categories} maxLength={50} value={values.category} onChange={set('category')} />}</Field>
      <Field label={label}>
        {(id) => (
          <>
            <div className="relative">
              <input ref={title} id={id} required maxLength={500} enterKeyHint="done" className={`input ${speechSupported ? 'pr-11!' : ''}`} value={values.title} onChange={(e) => set('title')(e.target.value)} />
              {speechSupported && <IconButton {...mic} aria-pressed={listening} onClick={toggle} className={`absolute! inset-y-0 right-0 my-auto ${listening ? 'text-accent-ink!' : ''}`} />}
            </div>
            {speechError && <p role="alert" className="mt-2 text-xs text-soft">{speechError}</p>}
          </>
        )}
      </Field>
    </FormSheet>
  );
}
