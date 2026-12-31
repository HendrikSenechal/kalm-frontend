import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import useSWR from 'swr';
import { Minus, Plus, UserPlus } from 'lucide-react';
import { Button, Card, Choice, Empty, IconButton, Page, Waiting } from '../components/ui.jsx';
import Avatar from '../components/avatar.jsx';
import { photoUrl } from '../lib/photo.js';
import FriendForm from '../forms/friend-form.jsx';
import HangoutForm from '../forms/hangout-form.jsx';
import { TONES } from '../lib/tones.js';

const ago = (days) => ({ 0: 'today', 1: 'yesterday' }[days] ?? `${days} days ago`);

function FriendRow({ friend }) {
  const { id, name, group, seenDaysAgo, overdue, everyDays, inactive, photo } = friend;
  const withGroup = group && friend.withGroup;
  return (
    <li>
      <Card as={Link} to={`/track/friends/${id}`} className="flex items-center gap-4 transition hover:bg-shade">
        <Avatar name={name} src={photo && photoUrl(photo)} look={!withGroup && overdue !== null && overdue >= 0 ? 'bg-accent text-on-accent' : undefined} />
        <span className="min-w-0 grow">
          <span className="block font-bold wrap-break-word">{name}</span>
          <span className="block text-sm text-soft">{[group, seenDaysAgo === null ? 'not seen yet' : `last seen ${ago(seenDaysAgo)}`].filter(Boolean).join(' · ')}</span>
        </span>
        {withGroup && !inactive && <span className="shrink-0 text-sm text-soft">With the group</span>}
        {everyDays && !inactive && !withGroup && <span className="shrink-0 text-sm text-soft">{overdue >= 0 ? 'Time to catch up' : `in ${-overdue} ${overdue === -1 ? 'day' : 'days'}`}</span>}
      </Card>
    </li>
  );
}

export default function Friends() {
  const { data, error } = useSWR('friends');
  const [form, setForm] = useState(null);
  // In the address, so a suggestion of a group can open it
  const [params, setParams] = useSearchParams();
  const setGroup = (name) => setParams(name ? { group: name } : {}, { replace: true });

  const groups = [...new Set((data?.items ?? []).map((friend) => friend.group).filter(Boolean))].sort();
  // One that's gone or renamed shows everyone
  const group = groups.find((name) => name === params.get('group')) ?? null;
  const friends = (data?.items ?? []).filter((friend) => !group || friend.group === group);
  const active = friends.filter(({ inactive }) => !inactive);
  const inactive = friends.filter((friend) => friend.inactive);

  return (
    <Page tone={TONES.friends} title="Friends" back="/track" action={<IconButton label="Add a friend" icon={UserPlus} onClick={() => setForm('friend')} />}>
      {!data ? <Waiting error={error} /> : (
        <>
          {data.items.length > 0 && <Button onClick={() => setForm('hangout')}><Plus className="size-5" />Add a hangout</Button>}
          {(groups.length > 1 || group) && <Choice clearable options={groups.map((name) => ({ value: name, label: name }))} value={group} onChange={setGroup} />}
          {active.length > 0 && (
            <ul className="flex flex-col gap-3">
              {active.map((friend) => <FriendRow key={friend.id} friend={friend} />)}
            </ul>
          )}
          {friends.length === 0 && <Empty>Add the friends you'd like to see more, and how often.</Empty>}
          {inactive.length > 0 && (
            <details className="group">
              <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between px-1 font-bold text-soft [&::-webkit-details-marker]:hidden">
                Inactive ({inactive.length})
                <Plus aria-hidden="true" className="size-5 group-open:hidden" />
                <Minus aria-hidden="true" className="hidden size-5 group-open:block" />
              </summary>
              <ul className="mt-2 flex flex-col gap-3">
                {inactive.map((friend) => <FriendRow key={friend.id} friend={friend} />)}
              </ul>
            </details>
          )}
          {data.items.length === 0 && <Button onClick={() => setForm('friend')}>Add a friend</Button>}
        </>
      )}
      {form === 'friend' && <FriendForm onClose={() => setForm(null)} />}
      {form === 'hangout' && <HangoutForm onClose={() => setForm(null)} />}
    </Page>
  );
}
