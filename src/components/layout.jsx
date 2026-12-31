import { Suspense } from 'react';
import { NavLink, Outlet, ScrollRestoration } from 'react-router-dom';
import { BookHeart, CalendarDays, ChartNoAxesColumn, ListTodo, MessageCircleHeart, NotebookPen, Settings, Sun } from 'lucide-react';
import AppStatus from './app-status.jsx';
import { Loader } from './ui.jsx';
import { useRearranged } from '../lib/planned-days.js';
import { TONES } from '../lib/tones.js';

const TABS = [
  { to: '/', label: 'Today', tone: TONES.today, icon: Sun },
  { to: '/plan', label: 'Plan', tone: TONES.plan, icon: CalendarDays },
  { to: '/todo', label: 'To do', tone: TONES.todo, icon: ListTodo },
  { to: '/journal', label: 'Journal', tone: TONES.journal, icon: NotebookPen },
  { to: '/track', label: 'Track', tone: TONES.habits, icon: ChartNoAxesColumn },
  { to: '/assistant', label: 'Assistant', tone: TONES.assistant, icon: MessageCircleHeart },
  { to: '/guide', label: 'Guide', tone: TONES.guide, icon: BookHeart },
  // On a phone it's on top of Today
  { to: '/settings', label: 'Settings', tone: TONES.settings, icon: Settings, className: 'hidden md:block' },
];

/** The tabs: along the bottom on a phone, on the left on a computer. */
export default function Layout() {
  useRearranged();
  // A screen with data-fill gets the full height, and is wider, like the plan
  return (
    <div className="md:pl-24">
      <main className="mx-auto min-h-dvh max-w-2xl px-4 pt-[max(0.75rem,env(safe-area-inset-top))] pb-[calc(6rem+env(safe-area-inset-bottom))] md:pt-6 md:pb-10 has-data-fill:flex has-data-fill:max-w-6xl has-data-fill:flex-col has-data-fill:pb-[calc(4.75rem+env(safe-area-inset-bottom))] md:has-data-fill:pb-6">
        <AppStatus />
        <Suspense fallback={<Loader />}>
          <Outlet />
        </Suspense>
      </main>
      <nav aria-label="Main" className="fixed inset-x-0 bottom-0 z-10 border-t border-line bg-card pb-[env(safe-area-inset-bottom)] md:inset-y-0 md:right-auto md:w-24 md:border-t-0 md:border-r md:pt-6">
        <ul className="mx-auto grid max-w-lg grid-cols-7 md:grid-cols-1 md:gap-2">
          {TABS.map(({ to, label, tone, icon: Icon, className }) => (
            <li key={to} className={className}>
              <NavLink to={to} end={to === '/'} className={({ isActive }) => `${tone} flex min-h-16 flex-col items-center justify-center gap-0.5 text-[0.625rem] font-bold tracking-tighter transition md:text-xs md:tracking-tight ${isActive ? 'text-ink' : 'text-soft hover:text-ink'}`}>
                {({ isActive }) => (
                  <>
                    <span className={`flex h-8 w-10 md:w-11 items-center justify-center rounded-full transition ${isActive ? 'bg-accent text-white' : ''}`}><Icon className="size-6" strokeWidth={isActive ? 2.25 : 1.75} /></span>
                    {label}
                  </>
                )}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
      <ScrollRestoration />
    </div>
  );
}
