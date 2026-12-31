import { NumberField } from '../ui.jsx';
import { toNumber, useForm } from '../../lib/save.js';
import { saveSettings } from '../../lib/settings.js';
import Section from './section.jsx';

export default function TargetsSection({ targets }) {
  const [values, set] = useForm(targets);
  return (
    <Section title="Daily targets" onSave={() => saveSettings({ targets: Object.fromEntries(Object.entries(values).map(([field, value]) => [field, toNumber(value)])) })}>
      <div className="grid grid-cols-2 gap-3">
        <NumberField label="Calories (kcal)" min={500} max={10000} value={values.kcal} onChange={set('kcal')} />
        <NumberField label="Water (ml)" min={250} max={10000} value={values.waterMl} onChange={set('waterMl')} />
        <NumberField label="Moving (minutes)" min={1} max={1440} value={values.sportMinutes} onChange={set('sportMinutes')} />
        <NumberField label="Protein (g)" max={1000} value={values.protein} onChange={set('protein')} />
        <NumberField label="Carbs (g)" max={2000} value={values.carbs} onChange={set('carbs')} />
        <NumberField label="Fat (g)" max={1000} value={values.fat} onChange={set('fat')} />
      </div>
      <p className="text-xs text-soft">Leave empty what you don't want to follow.</p>
    </Section>
  );
}
