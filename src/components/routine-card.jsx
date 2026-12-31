import { useState } from 'react';
import { Check, ListChecks, Play } from 'lucide-react';
import * as api from '../api/index.js';
import { JOURNAL_STEP, SLEEP_STEP } from '../lib/routine.js';
import { useSave } from '../lib/save.js';
import JournalStep from './journal-step.jsx';
import SleepScore from './sleep-score.jsx';
import { Badge, Button, Card, Sheet } from './ui.jsx';
import { TONES } from '../lib/tones.js';

// To answer before they count
const ASKED = {
  [SLEEP_STEP]: { title: 'Sleep score', Content: SleepScore },
  [JOURNAL_STEP]: { title: 'Journal', Content: JournalStep },
};

/**
 * A routine with its steps to tick off, or to go through one by one. With
 * `hideDone` only what's left of it shows, until you ask for the rest.
 */
export default function RoutineCard({ routine, day, onFocus, action, hideDone = false }) {
  const { save, busy } = useSave();
  const { id, name, startTime, isMoved, usualTime, steps, done, completedAt } = routine;
  const [open, setOpen] = useState(false);
  const [all, setAll] = useState(!hideDone);
  // The step that's being answered
  const [asked, setAsked] = useState(null);
  const { title, Content } = ASKED[asked] ?? {};
  const shown = all ? steps : steps.filter((step) => !done.includes(step.id));
  const toggle = (step) => save(() => api.put(`routines/${id}/log`, { day, done: done.includes(step) ? done.filter((other) => other !== step) : [...done, step] }));

  return (
    <Card className={TONES.routines}>
      <div className="flex items-center gap-3">
        <Badge icon={ListChecks} quiet={!completedAt} />
        <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className="min-h-11 min-w-0 grow text-left">
          <span className="block font-bold wrap-break-word">{name}</span>
          <span className="block text-xs text-soft">
            {[isMoved && usualTime ? `${startTime}, usually ${usualTime}` : startTime, completedAt ? `Finished at ${completedAt}` : `${done.length} of ${steps.length} steps`].filter(Boolean).join(' · ')}
          </span>
        </button>
        {action}
        {completedAt ? (
          <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-accent text-on-accent"><Check className="size-5" strokeWidth={3} /></span>
        ) : (
          <Button small onClick={onFocus}>
            <Play className="size-4" />
            {done.length ? 'Go on' : 'Start'}
          </Button>
        )}
      </div>
      {open && (
        <ul className="mt-2 flex flex-col">
          {shown.map((step) => (
            <li key={step.id}>
              <label className="flex min-h-11 items-center gap-3">
                <input type="checkbox" disabled={busy} checked={done.includes(step.id)} onChange={() => (ASKED[step.id] && !done.includes(step.id) ? setAsked(step.id) : toggle(step.id))} className="size-5 accent-accent" />
                <span className="min-w-0 grow wrap-break-word">{step.name}</span>
                {step.minutes && <span className="text-sm text-soft">{step.minutes} min</span>}
              </label>
            </li>
          ))}
          {shown.length < steps.length && <li><button type="button" onClick={() => setAll(true)} className="min-h-11 text-sm text-soft hover:text-ink">Show {steps.length - shown.length} done</button></li>}
        </ul>
      )}
      {Content && (
        <Sheet title={title} tone={TONES.routines} onClose={() => setAsked(null)}>
          <div className="flex justify-center py-2">
            <Content
              day={day}
              moment={routine.timeOfDay}
              onDone={() => {
                setAsked(null);
                toggle(asked);
              }}
            />
          </div>
        </Sheet>
      )}
    </Card>
  );
}
