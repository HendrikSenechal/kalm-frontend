import { useState } from 'react';
import { CalendarPlus, Check, Compass, HeartHandshake, MessageCircleQuestion } from 'lucide-react';
import PlannerForm from '../forms/planner-form.jsx';
import { addDays, addMinutes, today, weekday } from '../lib/dates.js';
import { TONES } from '../lib/tones.js';
import { Button, Card, CardTitle } from './ui.jsx';

/** The first such day from tomorrow on: a step of the coming week. */
const nextOn = (day) => addDays(today(), (day - weekday(today()) + 7) % 7 || 7);

function Step({ step: { title, why, how, onABadDay, plan }, number, onPlan }) {
  return (
    <Card as="li">
      <h3 className="flex gap-2.5 font-bold wrap-break-word">
        <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-accent text-sm text-on-accent">{number}</span>
        <span className="min-w-0">{title}</span>
      </h3>
      {why && <p className="mt-2 wrap-break-word text-soft">{why}</p>}
      <ul className="mt-3 flex flex-col gap-2">
        {how.map((line) => (
          <li key={line} className="flex gap-2">
            <Check className="mt-1 size-4 shrink-0 text-accent-ink" />
            <span className="min-w-0 wrap-break-word">{line}</span>
          </li>
        ))}
      </ul>
      {onABadDay && <p className="mt-3 rounded-xl bg-accent-soft px-3 py-2 text-sm wrap-break-word"><strong>On a bad day:</strong> {onABadDay}</p>}
      {plan && <Button small variant="soft" className="mt-3" onClick={() => onPlan(plan)}><CalendarPlus className="size-4" />Put it in my plan</Button>}
    </Card>
  );
}

/** What to do with the week: one focus, and steps to put in the planner. */
export default function Advice({ advice: { focus, steps, keep, question } }) {
  const [form, setForm] = useState(null);
  const plan = ({ title, weekday: day, startTime, minutes }) => setForm({ title, day: nextOn(day), startTime, endTime: addMinutes(startTime, minutes) });
  return (
    <section className={`${TONES.habits} flex flex-col gap-4`}>
      <Card>
        <CardTitle icon={Compass}>For the coming week</CardTitle>
        <p className="wrap-break-word">{focus}</p>
      </Card>
      <ol className="flex flex-col gap-4">{steps.map((step, index) => <Step key={step.title} step={step} number={index + 1} onPlan={plan} />)}</ol>
      {keep && (
        <Card className={TONES.guide}>
          <CardTitle icon={HeartHandshake}>Keep doing this</CardTitle>
          <p className="wrap-break-word">{keep}</p>
        </Card>
      )}
      {question && (
        <Card className={TONES.mood}>
          <CardTitle icon={MessageCircleQuestion}>To think about</CardTitle>
          <p className="wrap-break-word">{question}</p>
          <p className="mt-2 text-xs text-soft">Or something to bring to your therapist.</p>
        </Card>
      )}
      {form && <PlannerForm {...form} onClose={() => setForm(null)} />}
    </section>
  );
}
