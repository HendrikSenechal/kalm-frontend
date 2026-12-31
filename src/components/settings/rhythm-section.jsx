import { Plus, X } from 'lucide-react';
import { Button, Group, IconButton, NumberField, TextField } from '../ui.jsx';
import { changeAt, removeAt } from '../../lib/lists.js';
import { toNumber, useForm } from '../../lib/save.js';
import { saveSettings } from '../../lib/settings.js';
import Section from './section.jsx';

export default function RhythmSection({ rhythm }) {
  const [values, set] = useForm(rhythm);
  const setTime = (part, field) => (value) => set(part)({ ...values[part], [field]: value || null });
  return (
    <Section
      id="rhythm"
      title="Daily rhythm"
      onSave={() => saveSettings({ rhythm: { ...values, windDown: toNumber(values.windDown) ?? 0, anchors: values.anchors.filter(({ name, time }) => name.trim() && time) } })}
    >
      {[['workday', 'Workdays'], ['weekend', 'Weekends']].map(([part, label]) => (
        <Group key={part} label={label}>
          <div className="grid grid-cols-2 gap-3">
            <TextField label="Bedtime" type="time" value={values[part].bed} onChange={setTime(part, 'bed')} />
            <TextField label="Wake up" type="time" value={values[part].wake} onChange={setTime(part, 'wake')} />
          </div>
        </Group>
      ))}
      <p className="-mt-2 text-xs text-soft">Friday night is a weekend night, Sunday night isn't.</p>
      <NumberField label="Wind-down reminder, minutes before bedtime" hint="Shows in the app, not on your phone. 0 for none." max={180} value={values.windDown} onChange={set('windDown')} />
      <Group label="Fixed moments, like lunch">
        <ul className="flex flex-col gap-2">
          {values.anchors.map((anchor, index) => {
            const change = (part) => set('anchors')(changeAt(values.anchors, index, part));
            return (
              <li key={index} className="flex items-center gap-2">
                <input aria-label={`Name of moment ${index + 1}`} maxLength={50} className="input" value={anchor.name} onChange={(e) => change({ name: e.target.value })} />
                <input aria-label={`Time of moment ${index + 1}`} type="time" className="input max-w-32" value={anchor.time} onChange={(e) => change({ time: e.target.value })} />
                <IconButton label={`Remove moment ${index + 1}`} icon={X} className="-mx-2" onClick={() => set('anchors')(removeAt(values.anchors, index))} />
              </li>
            );
          })}
        </ul>
        {values.anchors.length < 10 && <Button small variant="soft" className="mt-2" onClick={() => set('anchors')([...values.anchors, { name: '', time: '' }])}><Plus className="size-4" />Add a moment</Button>}
      </Group>
    </Section>
  );
}
