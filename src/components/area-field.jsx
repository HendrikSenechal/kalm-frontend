import ComboField from './combo-field.jsx';
import { Field } from './ui.jsx';

/** What part of your life it belongs to: pick one, or type a new one. `from`: where it takes it over from, when it's left empty. */
export default function AreaField({ areas, value, onChange, from }) {
  const isNew = value.trim() && !areas.some(({ name }) => name.toLowerCase() === value.trim().toLowerCase());
  const hint = from && !value ? from : isNew ? 'A new one: it comes last until you move it with Order.' : 'Decides how high it stands on your list.';
  return (
    <Field label="Part of" hint={hint}>
      {(id) => <ComboField id={id} options={areas.map(({ name }) => name)} maxLength={50} value={value} onChange={onChange} />}
    </Field>
  );
}
