import { Link } from 'react-router-dom';
import useSWR from 'swr';
import { ChevronRight, Dumbbell, ListChecks, Moon, NotebookPen, Repeat, Smile, Users, Utensils, Waves } from 'lucide-react';
import GoalChart from '../components/goal-chart.jsx';
import { ReportCard } from '../components/report.jsx';
import { Badge, Card, CardTitle, Page, Waiting } from '../components/ui.jsx';
import { shortDay } from '../lib/dates.js';
import { TONES } from '../lib/tones.js';

const AREAS = [
  { to: 'habits', tone: TONES.habits, label: 'Habits', icon: Repeat },
  { to: 'routines', tone: TONES.routines, label: 'Routines', icon: ListChecks },
  { to: 'mood', tone: TONES.mood, label: 'Mood', icon: Smile },
  { to: 'sleep', tone: TONES.sleep, label: 'Sleep', icon: Moon },
  { to: 'meals', tone: TONES.meals, label: 'Meals', icon: Utensils },
  { to: 'sports', tone: TONES.sports, label: 'Sports', icon: Dumbbell },
  { to: 'friends', tone: TONES.friends, label: 'Friends', icon: Users },
  { to: 'letting-go', tone: TONES.lettingGo, label: 'Letting go', icon: Waves },
  { to: 'notes', tone: TONES.notes, label: 'Notes', icon: NotebookPen },
];

/** The week's one number, what it's made of, and the weeks before. */
function Consistency({ consistency: { current, weeks } }) {
  const parts = [['Habits', current.habits], ['Sleep rhythm', current.sleep], ['Routines', current.routines]].filter(([, value]) => value !== null);
  return (
    <Card>
      <CardTitle>Consistency this week</CardTitle>
      {current.score === null ? <p className="text-soft">Nothing to show yet this week.</p> : (
        <div className="flex flex-wrap items-end gap-x-6 gap-y-3">
          <p className="text-5xl font-bold tabular-nums">{current.score}<span className="text-2xl text-soft">%</span></p>
          <ul className="text-sm text-soft">{parts.map(([name, value]) => <li key={name}>{name} <strong className="text-ink">{value}%</strong></li>)}</ul>
        </div>
      )}
      <ol className="mt-5 flex h-28 items-end gap-2" aria-label="The last weeks">
        {weeks.map(({ start, score }, index) => (
          <li key={start} className="flex h-full min-w-0 grow basis-0 flex-col items-center justify-end gap-1" title={`Week of ${shortDay(start)}: ${score === null ? 'nothing known' : `${score}%`}`}>
            <span className="text-xs text-soft tabular-nums">{score ?? '–'}</span>
            <span className={`w-full max-w-8 rounded-t-sm ${index === weeks.length - 1 ? 'bg-accent' : 'bg-accent/45'}`} style={{ height: `${(score ?? 0) * 0.6}%` }} />
            <span className="text-xs text-soft">{start.slice(8)}/{start.slice(5, 7)}</span>
          </li>
        ))}
      </ol>
      <p className="mt-3 text-xs text-soft">Up to yesterday. Paused days don't count.</p>
    </Card>
  );
}

export default function Track() {
  const { data, error } = useSWR('insights');
  return (
    <Page tone={TONES.habits} title="Track">
      <nav aria-label="What you track" className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {AREAS.map(({ to, label, tone, icon }) => (
          <Link key={to} to={to} className="flex min-h-16 items-center gap-3 rounded-card border border-line bg-card px-3 font-bold transition hover:bg-shade">
            <Badge icon={icon} tone={tone} />
            <span className="grow">{label}</span>
            <ChevronRight className="size-4 text-soft" />
          </Link>
        ))}
      </nav>
      <ReportCard />
      <GoalChart />
      {!data ? <Waiting error={error} /> : (
        <>
          <Consistency consistency={data.consistency} />
          <Card>
            <CardTitle>What goes together</CardTitle>
            {data.items.length ? (
              <ul className="flex flex-col gap-3">
                {data.items.map(({ key, text, days }) => (
                  <li key={key}>
                    {text}
                    <span className="block text-xs text-soft">From {days[0]} and {days[1]} days</span>
                  </li>
                ))}
              </ul>
            ) : <p className="text-soft">Patterns show up here after a week or two of check-ins.</p>}
            <p className="mt-3 text-xs text-soft">From your last two months. Things that go together don't have to cause each other.</p>
          </Card>
        </>
      )}
    </Page>
  );
}
