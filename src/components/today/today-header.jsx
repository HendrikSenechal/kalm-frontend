import { Link } from 'react-router-dom';
import { Bell, Settings } from 'lucide-react';
import { longDay } from '../../lib/dates.js';

const greeting = (time) => (time < '05:00' ? 'Still up' : time < '12:00' ? 'Good morning' : time < '18:00' ? 'Good afternoon' : 'Good evening');

const headerLink = 'relative flex size-11 shrink-0 items-center justify-center rounded-full text-soft hover:bg-shade hover:text-ink';

/** The greeting, the day, and what's next in it. */
export default function TodayHeader({ name, day, time, next, birthday, unread }) {
  return (
    <header>
      <div className="flex items-start justify-between gap-2">
        <h1 className="min-w-0 pt-1 text-2xl font-bold wrap-break-word">{birthday?.slice(5) === day.slice(5) ? 'Happy birthday' : greeting(time)}, {name}</h1>
        <div className="-mr-2 flex">
          <Link to="/notifications" className={headerLink} aria-label={`Notifications${unread ? `, ${unread} new` : ''}`}>
            <Bell className="size-5" />
            {unread > 0 && <span className="absolute top-2.5 right-2.5 size-2.5 rounded-full border-2 border-paper bg-accent" />}
          </Link>
          {/* On a computer it's in the navigation */}
          <Link to="/settings" className={`${headerLink} md:hidden`} aria-label="Settings"><Settings className="size-5" /></Link>
        </div>
      </div>
      <p className="-mt-1.5 text-soft">{longDay(day)}{next && <> · {next.name} at {next.time}</>}</p>
    </header>
  );
}
