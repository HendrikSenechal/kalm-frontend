import { Star } from 'lucide-react';
import * as api from '../../api/index.js';
import { Card, CardTitle } from '../ui.jsx';
import { useSave } from '../../lib/save.js';
import { TONES } from '../../lib/tones.js';

export default function Priorities({ day, plan }) {
  const { save, busy } = useSave();
  if (!plan.priorities.length) return null;
  const toggle = (index) => save(() => api.put(`day-plans/${day}`, {
    priorities: plan.priorities.map((item, n) => (n === index ? { ...item, done: !item.done } : item)),
  }));
  return (
    <Card className={TONES.plan}>
      <CardTitle icon={Star}>Today's priorities</CardTitle>
      {plan.priorities.map(({ text, done }, index) => (
        <label key={index} className="flex min-h-11 items-center gap-3">
          <input type="checkbox" disabled={busy} checked={done} onChange={() => toggle(index)} className="size-5 accent-accent" />
          <span className={`min-w-0 wrap-break-word ${done ? 'text-soft line-through' : 'font-bold'}`}>{text}</span>
        </label>
      ))}
    </Card>
  );
}
