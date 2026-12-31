import { Link } from 'react-router-dom';
import { Cake, HandHeart, Users } from 'lucide-react';
import { Card, CardTitle } from '../ui.jsx';
import { TONES } from '../../lib/tones.js';

/** Whose birthday is near, and who to catch up with. */
export default function FriendsCard({ friends, birthdays }) {
  if (!friends.length && !birthdays.length) return null;
  return (
    <Card className={TONES.friends}>
      <CardTitle icon={Users}>Friends</CardTitle>
      <ul>
        {birthdays.map(({ id, name, birthdayIn }) => (
          <li key={`birthday-${id}`}>
            <Link to={`/track/friends/${id}`} className="flex min-h-11 items-center gap-3">
              <Cake className="size-5 shrink-0 text-accent-ink" />
              <span className="min-w-0 wrap-break-word">{birthdayIn === 0 ? `It's ${name}'s birthday!` : `${name}'s birthday ${birthdayIn === 1 ? 'is tomorrow' : `in ${birthdayIn} days`}`}</span>
            </Link>
          </li>
        ))}
        {friends.map(({ id, name, daysAgo, path }) => (
          <li key={id}>
            <Link to={path} className="flex min-h-11 items-center gap-3">
              <HandHeart className="size-5 shrink-0 text-accent-ink" />
              <span className="min-w-0 wrap-break-word">Catch up with {name}?{daysAgo !== null && <span className="text-soft"> {daysAgo} days ago</span>}</span>
            </Link>
          </li>
        ))}
      </ul>
    </Card>
  );
}
