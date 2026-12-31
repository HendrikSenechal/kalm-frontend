import { useEffect, useRef, useState } from 'react';
import useSWR from 'swr';
import { addDays, daysBetween, daysFrom, duration, shortDay, today, weekStart } from '../lib/dates.js';
import { TONES } from '../lib/tones.js';
import ScrollRow from './scroll-row.jsx';
import { Card, CardTitle, Choice, Empty, Waiting } from './ui.jsx';

const count = ({ value, goal }) => `${value} of ${goal}`;
const percent = (share) => `${Math.round(share * 100)}%`;

// In the colours of their screens. Dashes, and the darker version of a pale
// colour, keep the ones that look alike apart.
const LINES = [
  { key: 'habits', label: 'Habits', tone: TONES.habits, text: count, about: 'every habit of that day' },
  { key: 'routines', label: 'Routines', tone: TONES.routines, ink: true, dash: '6 4', text: ({ value, goal }) => percent(value / goal), about: 'every step of your routines' },
  { key: 'mood', label: 'Mood', tone: TONES.mood, text: count, about: '5 of 5' },
  { key: 'sleep', label: 'Sleep', tone: TONES.sleep, text: ({ value, goal }) => `${duration(value)} of ${duration(goal)}`, about: 'the hours between your bed and wake time' },
  { key: 'meals', label: 'Meals', tone: TONES.meals, ink: true, text: count, about: 'breakfast, lunch and dinner' },
  { key: 'water', label: 'Water', tone: TONES.water, dash: '2 4', text: ({ value, goal }) => `${value / 1000} of ${goal / 1000} l`, about: 'your daily target' },
  { key: 'sports', label: 'Sports', tone: TONES.sports, text: ({ value, goal }) => `${duration(value / 60)} of ${duration(goal / 60)}`, about: 'your daily minutes of moving' },
  { key: 'friends', label: 'Friends', tone: TONES.friends, dash: '6 4', text: ({ value, goal }) => percent(value / goal), about: 'everyone seen as often as you want' },
  { key: 'lettingGo', label: 'Letting go', tone: TONES.lettingGo, text: ({ value, goal }) => (value === goal ? 'free' : `${value} of ${goal} free`), about: 'a day without' },
];
// Three months a day at a time is only noise: a mean a week
const PERIODS = [{ value: 14, label: '2 weeks' }, { value: 30, label: 'Month' }, { value: 91, label: '3 months' }];
const WEEKLY = 91;

// Higher than this is drawn at the top; the bubble has the real number
const HIGHEST = 1.5;
const HEIGHT = 240;
const LEFT = 38;
const RIGHT = 12;
const TOP = 12;
const BOTTOM = 26;
const y = (share) => TOP + ((HIGHEST - Math.min(share, HIGHEST)) / HIGHEST) * (HEIGHT - TOP - BOTTOM);

const KEY = 'kalmGoalLines';
const readHidden = () => {
  try {
    const kept = JSON.parse(localStorage.getItem(KEY));
    return Array.isArray(kept) ? kept : [];
  } catch {
    return [];
  }
};

const strokeOf = ({ ink }) => (ink ? 'stroke-accent-ink' : 'stroke-accent');
const fillOf = ({ ink }) => (ink ? 'fill-accent-ink' : 'fill-accent');

/** { day, share, text } for each point, a week together in the long period. */
function toPoints(points, text, weekly) {
  if (!weekly) return points.map((point) => ({ day: point.day, share: point.value / point.goal, text: text(point) }));
  const weeks = [...new Set(points.map(({ day }) => weekStart(day)))];
  return weeks.map((day) => {
    const all = points.filter((point) => weekStart(point.day) === day);
    const share = all.reduce((sum, { value, goal }) => sum + value / goal, 0) / all.length;
    return { day, share, text: percent(share) };
  });
}

/** Everything you track in one chart, each next to its own goal. */
export default function GoalChart() {
  const [period, setPeriod] = useState(14);
  const [hidden, setHidden] = useState(readHidden);
  const [active, setActive] = useState(null);
  // Drawn at its real width, so the text is as big on a phone as on a computer
  const [width, setWidth] = useState(320);
  const box = useRef(null);
  const to = today();
  const weekly = period === WEEKLY;
  const from = weekly ? weekStart(addDays(to, 1 - period)) : addDays(to, 1 - period);
  const { data, error } = useSWR(`insights/goals?from=${from}&to=${to}`, { keepPreviousData: true });
  useEffect(() => localStorage.setItem(KEY, JSON.stringify(hidden)), [hidden]);
  const ready = Boolean(data);
  useEffect(() => {
    if (!box.current) return undefined;
    const observer = new ResizeObserver(([entry]) => setWidth(Math.max(200, entry.contentRect.width)));
    observer.observe(box.current);
    return () => observer.disconnect();
  }, [ready]);

  if (!data) return <Card><CardTitle>Next to your goals</CardTitle><Waiting error={error} /></Card>;

  const gap = weekly ? 7 : 1;
  const days = daysFrom(from, daysBetween(from, to) + 1).filter((_, index) => index % gap === 0);
  const last = days.at(-1);
  const x = (day) => LEFT + (daysBetween(from, day) / Math.max(1, daysBetween(from, last))) * (width - LEFT - RIGHT);
  const lines = LINES.map((line) => ({
    ...line,
    // The period before is still shown while the new one loads
    points: toPoints(data.items.find(({ key }) => key === line.key)?.points ?? [], line.text, weekly).filter(({ day }) => day >= from),
  }));
  const shown = lines.filter(({ key, points }) => points.length && !hidden.includes(key));
  const known = lines.filter(({ points }) => points.length);

  const toggle = (key) => setHidden((old) => (old.includes(key) ? old.filter((other) => other !== key) : [...old, key]));
  const point = (e) => {
    const area = e.currentTarget.getBoundingClientRect();
    const at = ((e.clientX - area.left) / area.width) * width;
    setActive(days.reduce((best, day) => (Math.abs(x(day) - at) < Math.abs(x(best) - at) ? day : best)));
  };
  const step = (by) => setActive(days[Math.min(days.length - 1, Math.max(0, active === null ? days.length - 1 : days.indexOf(active) + by))]);
  const at = active && days.includes(active) ? shown.flatMap((line) => line.points.filter(({ day }) => day === active).map((found) => ({ ...line, ...found }))) : [];
  const title = (day) => (weekly ? `Week of ${shortDay(day)}` : shortDay(day));

  return (
    <Card className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-bold">Next to your goals</h2>
        <Choice options={PERIODS} value={period} onChange={(value) => {
          setPeriod(value);
          setActive(null);
        }} />
      </div>
      {known.length ? (
        <>
          <ScrollRow role="group" aria-label="Lines to show" className="-mx-4" inner="px-4">
            {lines.map((line) => {
              const { key, label, tone, dash, points } = line;
              const on = points.length > 0 && !hidden.includes(key);
              return (
                <button key={key} type="button" aria-pressed={on} disabled={!points.length} title={points.length ? undefined : 'Nothing known in this period'} onClick={() => toggle(key)} className={`${tone} flex min-h-10 shrink-0 items-center gap-2 rounded-full border px-3 text-sm font-bold transition disabled:opacity-40 ${on ? 'border-accent bg-accent-soft text-ink' : 'border-line bg-card text-soft hover:text-ink'}`}>
                  <svg viewBox="0 0 20 8" className={`h-2 w-5 ${on ? '' : 'opacity-30'}`} aria-hidden="true"><line x1={1} x2={19} y1={4} y2={4} strokeWidth={3} strokeDasharray={dash} className={strokeOf(line)} /></svg>
                  {label}
                </button>
              );
            })}
          </ScrollRow>
          <div ref={box} className="relative">
            <svg
              viewBox={`0 0 ${width} ${HEIGHT}`}
              role="img"
              tabIndex={0}
              aria-label={`${shown.map(({ label }) => label).join(', ') || 'Nothing'} next to your goals, ${shortDay(from)} to ${shortDay(to)}. The arrow keys go through the days.`}
              className="block w-full touch-pan-y"
              onPointerMove={point}
              onPointerDown={point}
              onPointerLeave={(e) => e.pointerType === 'mouse' && setActive(null)}
              onBlur={() => setActive(null)}
              onKeyDown={(e) => {
                if (e.key === 'ArrowLeft') step(-1);
                if (e.key === 'ArrowRight') step(1);
              }}
            >
              {[0, 0.5, 1, 1.5].map((share) => (
                <g key={share}>
                  <line x1={LEFT} x2={width - RIGHT} y1={y(share)} y2={y(share)} className={share === 1 ? 'stroke-soft' : 'stroke-line'} />
                  <text x={LEFT - 6} y={y(share) + 4} textAnchor="end" className={`text-xs ${share === 1 ? 'fill-ink font-bold' : 'fill-soft'}`}>{share === 1 ? 'Goal' : percent(share)}</text>
                </g>
              ))}
              {active && <line x1={x(active)} x2={x(active)} y1={TOP} y2={HEIGHT - BOTTOM} className="stroke-soft" strokeDasharray="3 4" />}
              {shown.map((line) => {
                // A new piece of line after a day without anything known
                const pieces = line.points.reduce((all, one, index) => {
                  if (index && daysBetween(line.points[index - 1].day, one.day) === gap) all.at(-1).push(one);
                  else all.push([one]);
                  return all;
                }, []);
                return (
                  <g key={line.key} className={line.tone} data-line={line.key}>
                    {pieces.map((piece) => (piece.length > 1
                      ? <polyline key={piece[0].day} points={piece.map(({ day, share }) => `${x(day)},${y(share)}`).join(' ')} fill="none" strokeWidth={2} strokeLinejoin="round" strokeLinecap={line.dash ? 'butt' : 'round'} strokeDasharray={line.dash} className={strokeOf(line)} />
                      : <circle key={piece[0].day} cx={x(piece[0].day)} cy={y(piece[0].share)} r={3} className={fillOf(line)} />))}
                  </g>
                );
              })}
              {at.map((line) => <circle key={line.key} cx={x(active)} cy={y(line.share)} r={5} strokeWidth={2} className={`${line.tone} ${fillOf(line)} stroke-card`} />)}
              <text x={LEFT} y={HEIGHT - 4} className="fill-soft text-xs">{shortDay(from)}</text>
              <text x={width - RIGHT} y={HEIGHT - 4} textAnchor="end" className="fill-soft text-xs">{weekly ? 'This week' : 'Today'}</text>
            </svg>
            {active && (
              <div className="pointer-events-none absolute top-0 z-1 w-max max-w-48 rounded-xl border border-line bg-card px-3 py-2 text-xs shadow-lg" style={x(active) > width / 2 ? { right: `${100 - (x(active) / width) * 100 + 3}%` } : { left: `${(x(active) / width) * 100 + 3}%` }}>
                <p className="font-bold">{title(active)}</p>
                {at.map(({ key, label, text, tone, ...line }) => (
                  <p key={key} className={`${tone} flex items-center gap-1.5`}>
                    <svg viewBox="0 0 8 8" className="size-2 shrink-0"><circle cx={4} cy={4} r={4} className={fillOf(line)} /></svg>
                    <span className="text-soft">{label}</span>
                    <strong>{text}</strong>
                  </p>
                ))}
                {!at.length && <p className="text-soft">Nothing known</p>}
              </div>
            )}
          </div>
          {/* Tall enough to tap, without the space that takes */}
          <details className="-mt-3 -mb-3 open:mb-0">
            <summary className="py-3 text-sm text-soft">What the goals are</summary>
            <ul className="text-sm">{lines.map(({ key, label, about }) => <li key={key}><strong>{label}</strong> <span className="text-soft">{about}</span></li>)}</ul>
            <p className="mt-2 text-xs text-soft">Moving, water and your bed and wake times are in Settings.</p>
          </details>
        </>
      ) : <Empty>Your lines show up here once you track something.</Empty>}
    </Card>
  );
}
