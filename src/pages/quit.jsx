import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import useSWR from 'swr';
import { Pencil, RotateCcw, Waves } from 'lucide-react';
import DoctorNote from '../components/doctor-note.jsx';
import LettingGoActions from '../components/letting-go-actions.jsx';
import { Badge, Card, CardTitle, Empty, IconButton, Page, Waiting } from '../components/ui.jsx';
import QuitForm from '../forms/quit-form.jsx';
import QuitLogForm from '../forms/quit-log-form.jsx';
import { addDays, daysFrom, relativeDay, shortDay, today } from '../lib/dates.js';
import { daysText, needsDoctor } from '../lib/letting-go.js';
import { TONES } from '../lib/tones.js';

const DAYS_SHOWN = 30;

/** The last 30 days: a day without is full, a slip is open. */
function Month({ quit }) {
  const days = daysFrom(addDays(today(), 1 - DAYS_SHOWN), DAYS_SHOWN);
  const slips = new Set(quit.logs.filter(({ kind }) => kind === 'slip').map(({ day }) => day));
  const look = (day) => (day < quit.startDay ? 'bg-shade' : slips.has(day) ? 'border-2 border-accent bg-card' : 'bg-accent');
  const label = (day) => (day < quit.startDay ? 'before you started' : slips.has(day) ? 'it happened' : 'free');
  return (
    <Card>
      <CardTitle>The last 30 days</CardTitle>
      <ol className="grid grid-cols-10 gap-2">
        {days.map((day) => <li key={day} title={`${shortDay(day)}: ${label(day)}`} aria-label={`${shortDay(day)}: ${label(day)}`} className={`aspect-square rounded-full ${look(day)}`} />)}
      </ol>
      <p className="mt-3 text-sm"><strong>{quit.recent.free} of {quit.recent.days}</strong> days free{quit.slips > 0 && <span className="text-soft">. An open circle is a day it happened.</span>}</p>
    </Card>
  );
}

export default function Quit() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data: quit, error } = useSWR(`quits/${id}`);
  const [editing, setEditing] = useState(false);
  const [log, setLog] = useState(null);

  if (!quit) return <Page tone={TONES.lettingGo} title="Letting go" back="/track/letting-go"><Waiting error={error} /></Page>;

  const facts = [
    ['Longest', daysText(quit.longest)],
    ['Urges you let pass', quit.urges],
    ['Often with', quit.triggers.map(({ name }) => name).join(', ')],
    ['Hardest', quit.hardest],
  ].filter(([, value]) => value);

  return (
    <Page tone={TONES.lettingGo} title={quit.name} back="/track/letting-go" action={<IconButton label="Change" icon={Pencil} onClick={() => setEditing(true)} />}>
      <Card>
        <p className="mb-4">
          <span className="block text-5xl font-bold tabular-nums">{quit.daysFree}</span>
          <span className="text-soft">{quit.daysFree === 0 ? 'Today is a new start' : quit.daysFree === 1 ? 'day free' : 'days free'}</span>
        </p>
        <LettingGoActions quit={quit} />
      </Card>
      {needsDoctor(quit.name) && <DoctorNote />}
      {(quit.reason || quit.plan) && (
        <Card>
          {quit.reason && <><h2 className="text-sm text-soft">Why</h2><p className="mb-3 whitespace-pre-wrap wrap-break-word last:mb-0">{quit.reason}</p></>}
          {quit.plan && <><h2 className="text-sm text-soft">Instead</h2><p className="whitespace-pre-wrap wrap-break-word">{quit.plan}</p></>}
        </Card>
      )}
      <Month quit={quit} />
      <Card>
        <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5">
          {facts.map(([name, value]) => [<dt key={name} className="text-soft">{name}</dt>, <dd key={`${name}-value`} className="wrap-break-word">{value}</dd>])}
        </dl>
      </Card>
      {quit.logs.length ? (
        <ol className="flex flex-col gap-3">
          {quit.logs.map((row) => (
            <li key={row.id}>
              <Card as="button" type="button" onClick={() => setLog(row)} className="flex w-full items-start gap-3 text-left transition hover:bg-shade">
                <Badge icon={row.kind === 'urge' ? Waves : RotateCcw} quiet />
                <span className="min-w-0">
                  <span className="block font-bold">{row.kind === 'urge' ? 'An urge that passed' : 'It happened'}</span>
                  <span className="block text-sm text-soft">{[`${relativeDay(row.day)}, ${row.time}`, row.strength && `strength ${row.strength}/5`, ...row.triggers].filter(Boolean).join(' · ')}</span>
                  {row.note && <span className="block whitespace-pre-wrap wrap-break-word">{row.note}</span>}
                </span>
              </Card>
            </li>
          ))}
        </ol>
      ) : <Empty>Urges and slips you log show up here.</Empty>}
      {editing && <QuitForm quit={quit} onClose={() => setEditing(false)} onDeleted={() => navigate('/track/letting-go')} />}
      {log && <QuitLogForm quit={quit} log={log} onClose={() => setLog(null)} />}
    </Page>
  );
}
