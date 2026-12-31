import { Plus, X } from 'lucide-react';
import { Button, IconButton } from '../ui.jsx';
import { changeAt, removeAt } from '../../lib/lists.js';
import { toNumber, useForm } from '../../lib/save.js';
import { saveSettings } from '../../lib/settings.js';
import Section from './section.jsx';

// What's in a week besides the sports
const AMOUNTS = [
  { key: 'work', label: 'Work or study', hint: 'Filled with your goals and to-dos for work or school.' },
  { key: 'todos', label: 'Other to-dos' },
  { key: 'friends', label: 'Seeing friends' },
];
const AMOUNT_ROW = 'grid grid-cols-[minmax(0,1fr)_4.25rem_4.75rem_1.75rem] items-center gap-2';

function AmountInputs({ name, value, onChange }) {
  return (
    <>
      <input aria-label={`${name}: times a week`} type="number" inputMode="numeric" required min={0} max={14} className="input px-2! text-center" value={value.times} onChange={(e) => onChange({ times: e.target.value })} />
      <input aria-label={`${name}: minutes each time`} type="number" inputMode="numeric" required min={5} max={720} className="input px-2! text-center" value={value.minutes} onChange={(e) => onChange({ minutes: e.target.value })} />
    </>
  );
}

export default function WeekSection({ week }) {
  const [values, set] = useForm(week);
  const numbers = (row) => ({ ...row, times: toNumber(row.times), minutes: toNumber(row.minutes) });
  const save = () => saveSettings({
    week: {
      sports: values.sports.filter(({ name }) => name.trim()).map(numbers),
      ...Object.fromEntries(AMOUNTS.map(({ key }) => [key, numbers(values[key])])),
      free: numbers(values.free),
      unwind: values.unwind.filter(({ name }) => name.trim()).map(({ name, minutes }) => ({ name, minutes: toNumber(minutes) })),
    },
  });
  const heads = (label) => (
    <div className={`${AMOUNT_ROW} text-xs text-soft`}>
      <span className="text-sm font-bold text-ink">{label}</span>
      <span className="text-center">A week</span>
      <span className="text-center">Minutes</span>
    </div>
  );
  return (
    <Section id="week" title="A good week" onSave={save}>
      <p className="text-sm text-soft">How much of everything you want in a week, and how long each time. The planner suggests what's still missing. 0 for no suggestions. Your habits already have their own rhythm.</p>
      <div className="flex flex-col gap-2">
        {heads('Sports and moving')}
        {values.sports.map((sport, index) => {
          const change = (part) => set('sports')(changeAt(values.sports, index, part));
          const name = sport.name || `Sport ${index + 1}`;
          return (
            <div key={index} className={AMOUNT_ROW}>
              <input aria-label={`Name of sport ${index + 1}`} placeholder="Padel, swimming…" maxLength={50} className="input" value={sport.name} onChange={(e) => change({ name: e.target.value })} />
              <AmountInputs name={name} value={sport} onChange={change} />
              <IconButton label={`Remove ${name}`} icon={X} className="-mx-2" onClick={() => set('sports')(removeAt(values.sports, index))} />
            </div>
          );
        })}
        {values.sports.length < 15 && <Button small variant="soft" className="self-start" onClick={() => set('sports')([...values.sports, { name: '', times: 1, minutes: 60 }])}><Plus className="size-4" />Add a sport</Button>}
      </div>
      <div className="flex flex-col gap-2">
        {heads('Time to unwind')}
        <p className="text-xs text-soft">The planner suggests something else from this list each time, what you did longest ago first.</p>
        <div className={AMOUNT_ROW}>
          <span>All together</span>
          <input aria-label="Time to unwind: times a week" type="number" inputMode="numeric" required min={0} max={14} className="input px-2! text-center" value={values.free.times} onChange={(e) => set('free')({ ...values.free, times: e.target.value })} />
        </div>
        {values.unwind.map((activity, index) => {
          const change = (part) => set('unwind')(changeAt(values.unwind, index, part));
          const name = activity.name || `Activity ${index + 1}`;
          return (
            <div key={index} className={AMOUNT_ROW}>
              <input aria-label={`Name of activity ${index + 1}`} placeholder="Reading, a puzzle…" maxLength={50} className="input col-span-2" value={activity.name} onChange={(e) => change({ name: e.target.value })} />
              <input aria-label={`${name}: minutes`} type="number" inputMode="numeric" required min={5} max={720} className="input px-2! text-center" value={activity.minutes} onChange={(e) => change({ minutes: e.target.value })} />
              <IconButton label={`Remove ${name}`} icon={X} className="-mx-2" onClick={() => set('unwind')(removeAt(values.unwind, index))} />
            </div>
          );
        })}
        {values.unwind.length < 20 && <Button small variant="soft" className="self-start" onClick={() => set('unwind')([...values.unwind, { name: '', minutes: 60 }])}><Plus className="size-4" />Add an activity</Button>}
      </div>
      <div className="flex flex-col gap-2">
        {heads('And the rest')}
        {AMOUNTS.map(({ key, label, hint }) => (
          <div key={key} className={AMOUNT_ROW}>
            <span className="min-w-0">
              <span className="block">{label}</span>
              {hint && <span className="block text-xs text-soft">{hint}</span>}
            </span>
            <AmountInputs name={label} value={values[key]} onChange={(part) => set(key)({ ...values[key], ...part })} />
          </div>
        ))}
      </div>
    </Section>
  );
}
