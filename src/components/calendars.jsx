import { useState } from 'react';
import { CalendarDays, Plus, X } from 'lucide-react';
import * as api from '../api/index.js';
import { useAuth } from '../contexts/auth.js';
import { useConfirm } from '../contexts/confirm.js';
import { useForm, useSave } from '../lib/save.js';
import { CALENDAR_COLORS, colorStyle, DEFAULT_COLOR } from '../lib/calendar-colors.js';
import ColorPicker from './color-picker.jsx';
import { Button, Group, IconButton, TextField } from './ui.jsx';

const EMPTY = { name: '', url: '', color: null };

/** The calendars shown in the plan and planned around: Google's, a work schedule… */
export default function Calendars() {
  const { user } = useAuth();
  const { calendars } = user.settings;
  const confirm = useConfirm();
  const { save, busy } = useSave();
  const [values, set, setValues] = useForm(EMPTY);
  const [adding, setAdding] = useState(false);
  // How much was found in the one just added
  const [added, setAdded] = useState(null);
  // The calendar whose colour is being chosen
  const [coloring, setColoring] = useState(null);
  // One that's not in use yet
  const free = [DEFAULT_COLOR, ...CALENDAR_COLORS.map(({ value }) => value)].find((value) => calendars.every(({ color }) => color !== value));
  const color = values.color ?? free;
  const isOpen = adding || !calendars.length;

  const close = () => {
    setAdding(false);
    setValues(EMPTY);
  };
  const add = async (e) => {
    e.preventDefault();
    const { name } = values;
    const result = await save(() => api.post('planner/calendars', { ...values, color }));
    if (!result) return;
    setAdded({ name, daysAhead: result.daysAhead });
    close();
  };
  const remove = async ({ id, name }) => {
    if (!await confirm({ message: `Take "${name}" out of your plan? Nothing changes in the calendar itself.`, confirmLabel: 'Remove' })) return;
    setAdded(null);
    save(() => api.remove(`planner/calendars/${id}`), { done: 'Removed' });
  };

  return (
    <div className="flex flex-col gap-4">
      {calendars.length > 0 && (
        <ul className="divide-y divide-line">
          {calendars.map((calendar) => (
            <li key={calendar.id} className="py-1.5">
              <div className="flex min-h-11 items-center gap-3">
                <button type="button" aria-label={`Colour of ${calendar.name}`} title="Change the colour" aria-expanded={coloring === calendar.id} style={colorStyle(calendar.color)} onClick={() => setColoring(coloring === calendar.id ? null : calendar.id)} className="flex size-11 shrink-0 items-center justify-center rounded-full bg-accent text-on-accent transition hover:opacity-90">
                  <CalendarDays className="size-5" />
                </button>
                <span className="min-w-0 grow">
                  <span className="block font-bold wrap-break-word">{calendar.name}</span>
                  {/* Not the whole link: it's secret */}
                  <span className="block truncate text-xs text-soft">{new URL(calendar.url).hostname}</span>
                </span>
                <IconButton label={`Remove ${calendar.name}`} icon={X} disabled={busy} className="-mr-2" onClick={() => remove(calendar)} />
              </div>
              {coloring === calendar.id && <div className="mt-2"><ColorPicker label={`Colour of ${calendar.name}`} value={calendar.color} disabled={busy} onChange={(next) => save(() => api.put(`planner/calendars/${calendar.id}`, { color: next }))} /></div>}
            </li>
          ))}
        </ul>
      )}
      {added && (
        <p role="status" className="rounded-xl bg-shade p-3 text-sm">
          {added.name} is in your plan. In the next four weeks {added.daysAhead === 0 ? 'there\'s nothing in it.' : `it has something on ${added.daysAhead} ${added.daysAhead === 1 ? 'day' : 'days'}.`}
        </p>
      )}
      {isOpen ? (
        <form onSubmit={add} className="flex flex-col gap-3">
          <TextField label="Name" hint="The assistant sees this name and when you're busy, not what the appointments are." placeholder="Work" required maxLength={50} value={values.name} onChange={set('name')} />
          <TextField label="iCal link" placeholder="https://…" inputMode="url" autoComplete="off" autoCapitalize="none" spellCheck={false} required maxLength={1000} value={values.url} onChange={set('url')} />
          <Group label="Colour"><ColorPicker label="Colour" value={color} onChange={set('color')} /></Group>
          <details className="text-sm text-soft">
            <summary className="flex min-h-8 cursor-pointer items-center">Where do I find it?</summary>
            <p className="mt-1"><strong>Google Calendar</strong>, on a computer: Settings, pick your calendar on the left, then "Secret address in iCal format" at the bottom.</p>
            <p className="mt-2"><strong>Your work schedule</strong>: in its app or website, look for "iCal", "subscribe", "sync" or "export to calendar", often in your profile.</p>
          </details>
          <div className="flex justify-end gap-2">
            {calendars.length > 0 && <Button small variant="ghost" onClick={close}>Cancel</Button>}
            <Button type="submit" small busy={busy}>Add calendar</Button>
          </div>
        </form>
      ) : (
        <>
          <Button
            small
            variant="soft"
            className="self-start"
            onClick={() => {
              setAdded(null);
              setAdding(true);
            }}
          >
            <Plus className="size-4" />
            Add a calendar
          </Button>
        </>
      )}
    </div>
  );
}
