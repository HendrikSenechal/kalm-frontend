import * as api from '../api/index.js';
import ComboField from '../components/combo-field.jsx';
import FormSheet from '../components/form-sheet.jsx';
import { Field, NoteField } from '../components/ui.jsx';
import { useForm, useSave } from '../lib/save.js';

/** Something on a list with categories, to change. */
export default function ListItemForm({ list, item, categories, tone, onClose }) {
  const [values, set] = useForm({ title: item.title, category: item.category ?? '' });
  const { save, busy } = useSave();
  const url = `lists/${list}/${item.id}`;
  const submit = async () => {
    if (await save(() => api.put(url, { title: values.title.trim(), category: values.category.trim() || null, done: item.done }), { done: 'Saved' })) onClose();
  };
  return (
    <FormSheet tone={tone} title="Change" onClose={onClose} onSubmit={submit} onDelete={async () => (await save(() => api.remove(url), { done: 'Deleted' })) && onClose()} deleteMessage={`Delete "${item.title}"?`} busy={busy}>
      <NoteField label="What" required rows={2} maxLength={500} value={values.title} onChange={set('title')} />
      <Field label="Category" hint="Type a new one, or pick one you used before.">{(id) => <ComboField id={id} options={categories} maxLength={50} value={values.category} onChange={set('category')} />}</Field>
    </FormSheet>
  );
}
