import { useRef, useState } from 'react';
import { useLocation, useSearchParams } from 'react-router-dom';
import useSWR from 'swr';
import { ChevronLeft, ChevronRight, Lightbulb, Plus } from 'lucide-react';
import * as api from '../api/index.js';
import Dropdown from '../components/dropdown.jsx';
import MonthGrid from '../components/month-grid.jsx';
import Suggestions from '../components/suggestions.jsx';
import TimeGrid from '../components/time-grid.jsx';
import { Button, IconButton, Page, Waiting } from '../components/ui.jsx';
import { useAuth } from '../contexts/auth.js';
import PlannerForm from '../forms/planner-form.jsx';
import PlannedDaySheet from '../forms/planned-day-sheet.jsx';
import MomentForm from '../forms/moment-form.jsx';
import { toMinutes, toTime } from '../lib/calendar.js';
import { addDays, addMonths, daysBetween, daysFrom, format, monthStart, today, weekStart } from '../lib/dates.js';
import { useDragCopy } from '../lib/drag-copy.js';
import { moveMoment } from '../lib/moments.js';
import { usePlannedDays } from '../lib/planned-days.js';
import { useSave } from '../lib/save.js';
import { PLAN_TONES, TONES } from '../lib/tones.js';

const VIEWS = [{ value: 'day', label: 'Day' }, { value: 'three', label: '3 days' }, { value: 'week', label: 'Week' }, { value: 'month', label: 'Month' }];
const VIEW_KEY = 'kalm-plan-view';
const SWIPE_PX = 60;

function firstView() {
  const kept = localStorage.getItem(VIEW_KEY);
  if (VIEWS.some(({ value }) => value === kept)) return kept;
  return window.matchMedia('(min-width: 48rem)').matches ? 'week' : 'three';
}

// The days a view shows
function daysOf(view, day) {
  if (view === 'day') return [day];
  if (view === 'three') return daysFrom(day, 3);
  if (view === 'week') return daysFrom(weekStart(day), 7);
  // Whole weeks, so the grid is full
  const from = weekStart(monthStart(day));
  const last = addDays(addMonths(day, 1), -1);
  return daysFrom(from, daysBetween(from, addDays(weekStart(last), 6)) + 1);
}

// "December 2026", or "Dec 2026 – Jan 2027" over two months
function labelOf(view, day, days) {
  const [first, last] = [days[0], days.at(-1)];
  if (view === 'day') return format(day, { weekday: 'long', day: 'numeric', month: 'long' });
  if (view === 'month' || first.slice(0, 7) === last.slice(0, 7)) return format(day, { month: 'long', year: 'numeric' });
  const sameYear = first.slice(0, 4) === last.slice(0, 4);
  return `${format(first, { month: 'short', ...(!sameYear && { year: 'numeric' }) })} – ${format(last, { month: 'short', year: 'numeric' })}`;
}

export default function Plan() {
  const { user } = useAuth();
  const { rhythm } = user.settings;
  const [view, setView] = useState(firstView);
  // From the assistant: /plan?day=2026-12-28
  const [params] = useSearchParams();
  const [day, setDay] = useState(() => (/^\d{4}-\d\d-\d\d$/.test(params.get('day')) ? params.get('day') : today()));
  // The day of the open "planned" pop-up
  const [plannedDay, setPlannedDay] = useState(() => (params.get('planned') ? day : null));
  // Also from a card while you're here already
  const { key } = useLocation();
  const [shownKey, setShownKey] = useState(key);
  if (key !== shownKey) {
    setShownKey(key);
    if (params.get('day')) setDay(params.get('day'));
    if (params.get('planned')) setPlannedDay(params.get('day'));
  }
  const planned = usePlannedDays() ?? [];
  // The open form: an item, or the day and time for a new one
  const [form, setForm] = useState(null);
  // The suggestions, on a smaller screen
  const [listOpen, setListOpen] = useState(false);
  const touch = useRef(null);
  const days = daysOf(view, day);
  const { data, error } = useSWR(`planner?from=${days[0]}&to=${days.at(-1)}`, { keepPreviousData: true });
  const { data: routines } = useSWR('routines');
  // Of the week you're looking at
  const week = weekStart(day);
  const { data: missing } = useSWR(`suggestions?day=${week}`, { keepPreviousData: true });
  const suggestions = missing?.items ?? [];

  // What comes back every day; a routine can be at another time on one of them
  const fixedOn = (on) => [
    ...(routines?.items ?? []).map((routine) => ({
      ...routine,
      usualTime: routine.startTime,
      startTime: data?.routineDays.find((own) => own.day === on && own.routineId === routine.id)?.startTime ?? routine.startTime,
    })).filter(({ startTime }) => startTime).map(({ id, name, startTime, usualTime, steps }) => ({
      id: `routine-${id}-${on}`,
      routineId: id,
      day: on,
      staysOnDay: true,
      usualTime,
      title: name,
      tone: PLAN_TONES.personal,
      startTime,
      endTime: toTime(toMinutes(startTime) + (steps.reduce((sum, { minutes }) => sum + (minutes ?? 0), 0) || 30)),
    })),
    ...rhythm.anchors.map(({ name, time }, index) => {
      const startTime = data?.anchorDays.find((own) => own.day === on && own.name === name)?.startTime ?? time;
      return { id: `anchor-${index}-${on}`, day: on, staysOnDay: true, usualTime: time, title: name, tone: PLAN_TONES.personal, startTime, endTime: toTime(toMinutes(startTime) + 30) };
    }),
  ];

  // Dragging something you planned makes a copy of it, a suggestion plans it,
  // and a routine or meal moves for that day
  const { save } = useSave();
  const { drag, root } = useDragCopy({
    items: [...(data?.items ?? []), ...suggestions, ...days.flatMap(fixedOn)],
    // Not also a swipe
    onStart: () => {
      touch.current = null;
    },
    onCopy: (item, place) => save(() => {
      if (item.staysOnDay) return moveMoment(item, place.startTime);
      const { title, notes, topic, friendIds } = item;
      return api.post('planner', { title, notes, topic, friendIds, ...place, done: false });
    }),
    onEnd: () => setListOpen(false),
  });

  const pick = ({ title, topic, friendIds }) => {
    setListOpen(false);
    setForm({ title, topic, friendIds, day: day < today() ? today() : day });
  };

  const togglePlanned = (on) => {
    if (planned.some((one) => one.day === on)) setPlannedDay(on);
    else save(() => api.put(`planned-days/${on}`), { done: 'Planned' });
  };
  const openPlanned = planned.find((one) => one.day === plannedDay);

  const show = (next) => {
    localStorage.setItem(VIEW_KEY, next);
    setView(next);
  };
  const move = (by) => setDay(view === 'month' ? addMonths(day, by) : addDays(day, by * days.length));
  const openDay = (date) => {
    setDay(date);
    setView('day');
  };
  const open = (item) => setForm(item.staysOnDay ? { moment: item } : { item: { id: item.id, title: item.title, day: item.day, startTime: item.startTime, endTime: item.endTime, notes: item.notes, done: item.done, topic: item.topic, friendIds: item.friendIds, withIds: item.about.friendIds } });

  // Sideways to the next or the one before, as on a phone's calendar
  const swipe = {
    onTouchStart: ({ touches }) => {
      touch.current = touches.length === 1 ? touches[0] : null;
    },
    onTouchEnd: ({ changedTouches: [end] }) => {
      if (!touch.current) return;
      const x = end.clientX - touch.current.clientX;
      const y = end.clientY - touch.current.clientY;
      if (Math.abs(x) > SWIPE_PX && Math.abs(x) > 2 * Math.abs(y)) move(x < 0 ? 1 : -1);
    },
  };

  const controls = (
    <>
      <span className="flex gap-1.5 sm:gap-2">
        <Dropdown label="View" options={VIEWS} value={view} onChange={show} />
        <Button small variant="soft" onClick={() => setDay(today())}>Today</Button>
        {suggestions.length > 0 && (
          <Button small variant="soft" aria-label={`Still missing: ${suggestions.length}`} className="lg:hidden" onClick={() => setListOpen(true)}><Lightbulb className="size-4" />{suggestions.length}</Button>
        )}
      </span>
      <span className="flex max-md:-mr-2">
        <IconButton label="Earlier" icon={ChevronLeft} onClick={() => move(-1)} />
        <IconButton label="Later" icon={ChevronRight} className="max-md:-ml-2" onClick={() => move(1)} />
      </span>
    </>
  );
  const add = <Button small onClick={() => setForm({ day })}><Plus className="size-4" />Add</Button>;

  return (
    <Page fill tone={TONES.plan} title={labelOf(view, day, days)} action={<span className="flex items-center gap-2"><span className="hidden items-center gap-2 md:flex">{controls}</span>{add}</span>}>
      {/* On a phone they don't fit next to the title */}
      <div className="flex items-center justify-between md:hidden">{controls}</div>
      {!data && <Waiting error={error} />}
      {data?.failedCalendars.length > 0 && <p className="px-1 text-sm text-soft">{data.failedCalendars.join(' and ')} didn't answer just now, so {data.failedCalendars.length === 1 ? 'its' : 'their'} appointments are missing here.</p>}
      <div ref={root} className={`flex grow flex-col gap-3 lg:flex-row ${drag ? `select-none ${drag.item.staysOnDay ? '[&_*]:cursor-grabbing!' : '[&_*]:cursor-copy!'}` : ''}`}>
        {missing && <Suggestions items={suggestions} isOver={addDays(week, 6) < today()} open={listOpen} isDragging={Boolean(drag)} onPick={pick} onClose={() => setListOpen(false)} />}
        <div {...swipe} className="flex min-w-0 grow flex-col">
          {data && (view === 'month'
            ? <MonthGrid days={days} month={day.slice(0, 7)} items={data.items} events={data.events} drag={drag} onPickDay={openDay} />
            : <TimeGrid days={days} items={data.items} events={data.events} rhythm={rhythm} fixedOn={fixedOn} drag={drag} planned={new Set(planned.map((one) => one.day))} onPlanned={togglePlanned} onOpen={open} onAdd={setForm} onPickDay={openDay} />)}
        </div>
      </div>
      {openPlanned && <PlannedDaySheet planned={openPlanned} onClose={() => setPlannedDay(null)} />}
      {form?.moment && <MomentForm moment={form.moment} onClose={() => setForm(null)} />}
      {form && !form.moment && <PlannerForm {...form} onClose={() => setForm(null)} />}
    </Page>
  );
}
