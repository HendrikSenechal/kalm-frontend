import { DateField } from '../day-picker.jsx';
import Dropdown from '../dropdown.jsx';
import { Field, Group, NoteField, NumberField, TextField } from '../ui.jsx';
import { today } from '../../lib/dates.js';
import { toNumber, useForm } from '../../lib/save.js';
import { saveSettings } from '../../lib/settings.js';
import Section from './section.jsx';

const GENDERS = [{ value: null, label: 'Not filled in' }, ...['Man', 'Woman', 'Non-binary', 'Other'].map((value) => ({ value, label: value }))];

export default function AboutSection({ aboutMe }) {
  const [values, set] = useForm(aboutMe);
  // In your own words, through the assistant
  const genders = GENDERS.some(({ value }) => value === values.gender) ? GENDERS : [...GENDERS, { value: values.gender, label: values.gender }];
  const save = () => saveSettings({
    aboutMe: {
      ...Object.fromEntries(Object.entries(values).map(([field, value]) => [field, String(value ?? '').trim() || null])),
      heightCm: toNumber(values.heightCm),
      weightKg: toNumber(values.weightKg),
    },
  });
  return (
    <Section id="about" title="About me" onSave={save}>
      <p className="text-sm text-soft">The assistant and your weekly report use this to fit you better. Fill in only what you want to share with them.</p>
      <div className="grid grid-cols-2 gap-3">
        <DateField label="Birthday" min="1900-01-01" max={today()} value={values.birthday} onChange={set('birthday')} />
        <Field label="Gender">{(id) => <Dropdown id={id} look="field" options={genders} value={values.gender} onChange={set('gender')} />}</Field>
        <NumberField label="Height (cm)" min={50} max={250} value={values.heightCm} onChange={set('heightCm')} />
        <NumberField label="Weight (kg)" min={20} max={400} step={0.1} value={values.weightKg} onChange={set('weightKg')} />
      </div>
      <Group label="Address" hint="The assistant only gets the town, never your street or postcode.">
        <div className="grid grid-cols-[2fr_3fr] gap-3">
          <input aria-label="Street and number" placeholder="Street and number" autoComplete="street-address" maxLength={200} className="input col-span-2" value={values.street ?? ''} onChange={(e) => set('street')(e.target.value)} />
          <input aria-label="Postcode" placeholder="Postcode" autoComplete="postal-code" maxLength={20} className="input" value={values.postcode ?? ''} onChange={(e) => set('postcode')(e.target.value)} />
          <input aria-label="Town" placeholder="Town" autoComplete="address-level2" maxLength={100} className="input" value={values.town ?? ''} onChange={(e) => set('town')(e.target.value)} />
        </div>
      </Group>
      <TextField label="Work or study" maxLength={200} value={values.work} onChange={set('work')} />
      <TextField label="Food" hint="Allergies, a diet, what you like or can't stand." maxLength={500} value={values.food} onChange={set('food')} />
      <NoteField label="Describe yourself" rows={6} maxLength={3000} placeholder="Who you are, what you enjoy, what's hard for you, how you like to be talked to…" value={values.description} onChange={set('description')} />
    </Section>
  );
}
