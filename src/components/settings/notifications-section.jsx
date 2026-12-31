import PushRow from '../push-row.jsx';
import { Choice, Group, Switch, TextField } from '../ui.jsx';
import { useForm } from '../../lib/save.js';
import { saveSettings } from '../../lib/settings.js';
import Section from './section.jsx';

const TONES = [
  { value: 'gentle', label: 'Always gentle' },
  { value: 'balanced', label: 'Up to clear' },
  { value: 'direct', label: 'Up to direct' },
];

export default function NotificationsSection({ settings }) {
  const [values, set] = useForm({ ...settings.pushes, maxTone: settings.maxTone });
  return (
    <Section
      id="notifications"
      title="Notifications"
      onSave={() => {
        const { maxTone, checkup, ...times } = values;
        return saveSettings({
          pushes: { checkup, ...Object.fromEntries(Object.entries(times).map(([name, time]) => [name, time || null])) },
          maxTone,
        });
      }}
    >
      <PushRow />
      <p className="text-sm text-soft">Your phone only gets these, once a day each, and not when it's already done, and your weekly report on Monday. Clear a time to turn it off. Everything else waits quietly in the app.</p>
      <div className="grid grid-cols-2 gap-3">
        <TextField label="Morning routine" type="time" value={values.morning} onChange={set('morning')} />
        <TextField label="Midday food" type="time" value={values.food} onChange={set('food')} />
        <TextField label="Letting go" type="time" value={values.lettingGo} onChange={set('lettingGo')} />
        <TextField label="Evening routine" type="time" value={values.evening} onChange={set('evening')} />
      </div>
      <Switch label="A check-up at a random moment" checked={values.checkup} onChange={set('checkup')} />
      <Group label="How firm may I get?" hint="It always starts gentle, gets firmer when you keep skipping something, and is gentle on a bad day.">
        <Choice options={TONES} value={values.maxTone} onChange={set('maxTone')} />
      </Group>
    </Section>
  );
}
