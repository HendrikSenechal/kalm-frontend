import { useEffect, useRef, useState } from 'react';
import { useBlocker, useNavigate, useParams } from 'react-router-dom';
import useSWR, { useSWRConfig } from 'swr';
import { Archive, Check, Plus, Trash2 } from 'lucide-react';
import * as api from '../api/index.js';
import FriendFields from '../components/friend-fields.jsx';
import { Button, Card, Empty, IconButton, Page, Sheet, Waiting } from '../components/ui.jsx';
import { useConfirm } from '../contexts/confirm.js';
import HangoutForm from '../forms/hangout-form.jsx';
import { relativeDay, today } from '../lib/dates.js';
import { useFriendForm } from '../lib/friend.js';
import { useSave } from '../lib/save.js';
import { TONES } from '../lib/tones.js';

// Behind it, at the bottom of a phone, isn't in sight
const NAVIGATION = '0px 0px -72px 0px';

// "today", but "Mon 7 Dec"
const dayInText = (day) => relativeDay(day).replace(/^(Today|Yesterday)$/, (word) => word.toLowerCase());

const days = (count) => `${count} ${count === 1 ? 'day' : 'days'}`;

/** What follows from the rest, so isn't to fill in. */
function factsOf({ seenDaysAgo, lastSeen, lastDay, birthdayIn, feeling }) {
  return [
    seenDaysAgo === null ? 'Not seen yet' : `Last seen ${seenDaysAgo > 1 ? `${days(seenDaysAgo)} ago` : dayInText(lastSeen)}`,
    lastDay !== lastSeen && `last call ${dayInText(lastDay)}`,
    birthdayIn !== null && birthdayIn <= 30 && (birthdayIn === 0 ? 'birthday today!' : `birthday in ${days(birthdayIn)}`),
    feeling !== null && `feels ${feeling.toFixed(1)} out of 5`,
  ].filter(Boolean).join(' · ');
}

function Hangouts({ friend, onPick }) {
  if (!friend.timeline.length) return <Empty>Nothing logged yet.</Empty>;
  return (
    <ol className="flex flex-col gap-3">
      {friend.timeline.map((hangout) => (
        <li key={hangout.id}>
          <Card as="button" type="button" onClick={() => onPick(hangout)} className="block w-full text-left transition hover:bg-shade">
            <span className="block text-sm text-soft">{relativeDay(hangout.day)}{hangout.kind === 'call' && ' · call'}{hangout.feeling && ` · felt ${hangout.feeling}/5`}</span>
            <span className="block font-bold wrap-break-word">{hangout.activity || 'Together'}{hangout.friends.length > 1 && <span className="font-normal text-soft"> with {hangout.friends.filter((other) => other.id !== friend.id).map(({ name }) => name).join(', ')}</span>}</span>
            {hangout.note && <span className="block whitespace-pre-wrap wrap-break-word">{hangout.note}</span>}
          </Card>
        </li>
      ))}
    </ol>
  );
}

function FriendPage({ friend }) {
  const navigate = useNavigate();
  const confirm = useConfirm();
  const { mutate } = useSWRConfig();
  const form = useFriendForm(friend);
  const { save, busy } = useSave();
  // A hangout to change, or 'new'
  const [hangout, setHangout] = useState(null);
  // The list of them; it comes back after changing one
  const [archive, setArchive] = useState(false);

  // The Save at the bottom; while it's out of sight a bar has one too
  const bottom = useRef(null);
  const [atBottom, setAtBottom] = useState(false);
  useEffect(() => {
    const observer = new IntersectionObserver(([{ isIntersecting }]) => setAtBottom(isIntersecting), { rootMargin: NAVIGATION });
    observer.observe(bottom.current);
    return () => observer.disconnect();
  }, []);

  // Not away from what isn't saved yet, unless they're deleted
  const deleted = useRef(false);
  const blocker = useBlocker(({ currentLocation, nextLocation }) => form.changed && !deleted.current && currentLocation.pathname !== nextLocation.pathname);
  const asking = useRef(false);
  useEffect(() => {
    if (blocker.state !== 'blocked' || asking.current) return;
    asking.current = true;
    confirm({ message: 'Leave without saving your changes?', confirmLabel: 'Leave' }).then((leave) => {
      asking.current = false;
      if (leave) blocker.proceed();
      else blocker.reset();
    });
  }, [blocker, confirm]);

  const remove = async () => {
    if (!await confirm({ message: `Delete ${friend.name}? They're also taken off your hangouts.`, confirmLabel: 'Delete' })) return;
    if (!await save(() => api.remove(`friends/${friend.id}`), { refresh: false, done: 'Deleted' })) return;
    deleted.current = true;
    navigate('/track/friends');
    // Everything but this page, which is gone
    mutate((key) => key !== `friends/${friend.id}`);
  };
  const seenToday = async () => {
    if (await save(() => api.put(`friends/${friend.id}/seen`, { day: today() }), { done: 'Saved' })) form.forget('seenOn');
  };

  return (
    <Page
      tone={TONES.friends}
      title={friend.name}
      back="/track/friends"
      action={(
        <>
          <IconButton label="Hangouts" icon={Archive} onClick={() => setArchive(true)} />
          <IconButton label="Delete" icon={Trash2} disabled={busy} onClick={remove} />
        </>
      )}
    >
      <p className="-mt-2 text-sm text-soft">{factsOf(friend)}</p>
      <form
        className="flex flex-col gap-4"
        onSubmit={(e) => {
          e.preventDefault();
          form.submit();
        }}
      >
        <Card className="flex flex-col gap-5">
          <FriendFields friend={friend} form={form} action={<div ref={bottom}><Button type="submit" busy={form.busy} disabled={!form.changed}>Save</Button></div>}>
            <div className="grid gap-2 md:auto-cols-fr md:grid-flow-col">
              <Button small onClick={() => setHangout('new')}><Plus className="size-4" />Add a hangout</Button>
              {friend.seenDaysAgo !== 0 && <Button small variant="soft" disabled={busy} onClick={seenToday}><Check className="size-4" />Seen today</Button>}
            </div>
          </FriendFields>
        </Card>
        {form.changed && !atBottom && (
          <div className="sticky bottom-[calc(4.5rem+env(safe-area-inset-bottom))] z-5 flex animate-rise items-center justify-between gap-3 rounded-3xl border border-line bg-card p-1.5 pl-2 shadow-sm md:bottom-4">
            <Button variant="ghost" disabled={form.busy} onClick={form.undo}>Undo</Button>
            <Button type="submit" busy={form.busy}>Save</Button>
          </div>
        )}
      </form>
      {archive && !hangout && (
        <Sheet title="Hangouts" tone={TONES.friends} onClose={() => setArchive(false)}>
          <Hangouts friend={friend} onPick={setHangout} />
        </Sheet>
      )}
      {hangout && <HangoutForm hangout={hangout === 'new' ? null : hangout} friendId={friend.id} onClose={() => setHangout(null)} />}
    </Page>
  );
}

/** A friend: everything about them to change right there, and when you saw them. */
export default function Friend() {
  const { id } = useParams();
  const { data: friend, error } = useSWR(`friends/${id}`);
  if (!friend) return <Page tone={TONES.friends} title="Friend" back="/track/friends"><Waiting error={error} /></Page>;
  return <FriendPage key={friend.id} friend={friend} />;
}
