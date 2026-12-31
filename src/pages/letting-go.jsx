import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import useSWR from 'swr';
import { Bell, Check, ChevronRight, Plus } from 'lucide-react';
import LettingGoCheckIn from '../components/letting-go-check-in.jsx';
import PushRow from '../components/push-row.jsx';
import { Button, Card, CardTitle, Empty, Page, Progress, Waiting } from '../components/ui.jsx';
import { useAuth } from '../contexts/auth.js';
import QuitForm from '../forms/quit-form.jsx';
import { daysText } from '../lib/letting-go.js';
import { TONES } from '../lib/tones.js';

function QuitList({ quits }) {
  return (
    <ul className="flex flex-col gap-3">
      {quits.map(({ id, name, daysFree, recent }) => (
        <li key={id}>
          <Card as={Link} to={`/track/letting-go/${id}`} className="flex items-center gap-4 transition hover:bg-shade">
            <span className="min-w-0 grow">
              <span className="block font-bold wrap-break-word">{name}</span>
              <span className="mb-2 block text-sm text-soft">{daysFree ? `${daysText(daysFree)} free` : 'Today is a new start'}</span>
              <Progress label={`${name}, days without`} value={recent.free} max={recent.days} />
            </span>
            <ChevronRight className="size-5 shrink-0 text-soft" />
          </Card>
        </li>
      ))}
    </ul>
  );
}

/** The daily check-in, and when you're reminded of it. */
function CheckInCard({ quits, onOpen }) {
  const { user } = useAuth();
  const time = user.settings.pushes.lettingGo;
  const done = quits.every(({ answered }) => answered);
  return (
    <Card className="flex flex-col gap-4">
      <div>
        <CardTitle>Daily check-in</CardTitle>
        {done
          ? <p className="flex items-center gap-2 text-soft"><Check className="size-5 shrink-0 text-accent-ink" />You checked in today. See you tomorrow.</p>
          : <Button className="w-full" onClick={onOpen}><Check className="size-5" />Check in for today</Button>}
        <Link to="/settings#notifications" className="mt-2 -mb-2 inline-flex min-h-11 items-center gap-2 text-sm text-soft hover:text-ink">
          <Bell className="size-4 shrink-0" />{time ? `Reminder every day at ${time}` : 'No daily reminder. Set a time'}
        </Link>
      </div>
      {time && <PushRow quiet />}
    </Card>
  );
}

export default function LettingGo() {
  const { data, error } = useSWR('quits');
  const [adding, setAdding] = useState(false);
  // Its notification opens it right away
  const [params, setParams] = useSearchParams();
  const setCheckIn = (open) => setParams(open ? { checkin: 1 } : {}, { replace: true });
  const active = data?.items.filter(({ archived }) => !archived);
  const archived = data?.items.filter((quit) => quit.archived);

  return (
    <Page tone={TONES.lettingGo} title="Letting go" back="/track" action={<Button small onClick={() => setAdding(true)}><Plus className="size-4" />New</Button>}>
      {!data ? <Waiting error={error} /> : (
        <>
          {active.length > 0 && <CheckInCard quits={active} onOpen={() => setCheckIn(true)} />}
          {active.length ? <QuitList quits={active} /> : <Empty>Something you'd like to stop? Add it here, and take it a day at a time.</Empty>}
          {archived.length > 0 && (
            <details>
              <summary className="min-h-11 py-2 font-bold text-soft">Archived ({archived.length})</summary>
              <QuitList quits={archived} />
            </details>
          )}
        </>
      )}
      {params.has('checkin') && <LettingGoCheckIn onClose={() => setCheckIn(false)} />}
      {adding && <QuitForm onClose={() => setAdding(false)} />}
    </Page>
  );
}
