import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import useSWR from 'swr';
import { ChevronLeft, ChevronRight, Pencil } from 'lucide-react';
import * as api from '../api/index.js';
import DayPicker from '../components/day-picker.jsx';
import { Badge, Button, Card, Empty, IconButton, NoteField, Page, Waiting } from '../components/ui.jsx';
import JournalForm from '../forms/journal-form.jsx';
import { addDays, addMonths, currentTime, daysFrom, format, longDay, relativeDay, today, weekStart } from '../lib/dates.js';
import { JOURNAL_MOMENTS } from '../lib/journal.js';
import { useSave } from '../lib/save.js';
import { TONES } from '../lib/tones.js';

function Write() {
  const [text, setText] = useState('');
  const { save, busy } = useSave();
  const submit = async (e) => {
    e.preventDefault();
    const body = { day: today(), time: currentTime(), moment: 'other', text: text.trim() };
    if (body.text && await save(() => api.post('journal', body), { done: 'Saved' })) setText('');
  };
  return (
    <Card>
      <form onSubmit={submit} className="flex flex-col gap-3">
        <NoteField label={JOURNAL_MOMENTS.other.question} maxLength={5000} value={text} onChange={setText} />
        <Button type="submit" small busy={busy} disabled={!text.trim()} className="self-end">Save</Button>
      </form>
    </Card>
  );
}

/** The days of a week, with a dot under the ones with something written. */
function Week({ day, written, onPick }) {
  const now = today();
  // The one in the calendar, for its dots
  const [month, setMonth] = useState(null);
  const { data } = useSWR(month && `journal?from=${addDays(month, -6)}&to=${addDays(addMonths(month, 1), 6)}`, { keepPreviousData: true });
  const start = weekStart(day);
  // The same weekday, but not after today
  const go = (days) => onPick([addDays(day, days), now].sort()[0]);
  return (
    <Card className="p-3">
      <div className="flex items-center">
        <p className="min-w-0 grow pl-2 font-bold">{format(day, { month: 'long', year: 'numeric' })}</p>
        {day !== now && <Button small variant="ghost" onClick={() => onPick(now)}>Today</Button>}
        <DayPicker label="Go to a day" value={day} max={now} marked={new Set(data?.items.map((entry) => entry.day))} onMonth={setMonth} onChange={onPick} />
        <IconButton label="The week before" icon={ChevronLeft} onClick={() => go(-7)} />
        <IconButton label="The week after" icon={ChevronRight} disabled={start === weekStart(now)} onClick={() => go(7)} />
      </div>
      <div className="mt-1 grid grid-cols-7">
        {daysFrom(start, 7).map((date) => (
          <button key={date} type="button" disabled={date > now} aria-current={date === day ? 'date' : undefined} aria-label={`${longDay(date)}${written.has(date) ? ', something written' : ''}`} onClick={() => onPick(date)} className="flex flex-col items-center gap-1 rounded-xl py-1 text-xs text-soft disabled:opacity-40">
            {format(date, { weekday: 'short' })}
            <span className={`flex size-9 items-center justify-center rounded-full text-base font-bold ${date === day ? 'bg-accent text-on-accent' : 'text-ink'}`}>{Number(date.slice(8))}</span>
            <span className={`size-1.5 rounded-full ${written.has(date) ? 'bg-accent-ink' : ''}`} />
          </button>
        ))}
      </div>
    </Card>
  );
}

function Entry({ entry, onChange }) {
  const { icon, label, question } = JOURNAL_MOMENTS[entry.moment];
  return (
    <li>
      <Card>
        <div className="flex items-center gap-3">
          <Badge icon={icon} quiet />
          <div className="min-w-0 grow">
            <h3 className="font-bold">{label ?? entry.time ?? 'In between'}</h3>
            {label && <p className="text-xs text-soft">{[entry.time, question].filter(Boolean).join(' · ')}</p>}
          </div>
          <IconButton label="Change" icon={Pencil} className="-mr-2" onClick={() => onChange(entry)} />
        </div>
        <p className="mt-3 whitespace-pre-wrap wrap-break-word">{entry.text}</p>
      </Card>
    </li>
  );
}

/** What you wrote, a day at a time: in your routines and in between. */
export default function Journal() {
  const [params, setParams] = useSearchParams();
  const now = today();
  const asked = params.get('day');
  const day = /^\d{4}-\d\d-\d\d$/.test(asked) && asked <= now ? asked : now;
  const start = weekStart(day);
  const { data, error } = useSWR(`journal?from=${start}&to=${addDays(start, 6)}`);
  const [changing, setChanging] = useState(null);
  const entries = data?.items.filter((entry) => entry.day === day) ?? [];
  const pick = (date) => setParams(date === now ? {} : { day: date }, { replace: true });

  return (
    <Page tone={TONES.journal} title="Journal">
      <Week day={day} written={new Set(data?.items.map((entry) => entry.day))} onPick={pick} />
      {day === now && <Write />}
      <h2 className="px-1 font-bold">{day >= addDays(now, -1) ? `${relativeDay(day)}, ${longDay(day)}` : longDay(day)}</h2>
      {!data ? <Waiting error={error} /> : entries.length ? (
        <ul className="flex flex-col gap-3">{entries.map((entry) => <Entry key={entry.id} entry={entry} onChange={setChanging} />)}</ul>
      ) : <Empty>{day === now ? 'Nothing written yet today.' : 'Nothing written this day.'}</Empty>}
      {changing && <JournalForm entry={changing} onClose={() => setChanging(null)} />}
    </Page>
  );
}
