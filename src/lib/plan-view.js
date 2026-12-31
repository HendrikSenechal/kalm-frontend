import { useState } from 'react';
import { useLocation, useSearchParams } from 'react-router-dom';
import { addDays, addMonths, daysBetween, daysFrom, format, monthStart, today, weekStart } from './dates.js';

export const VIEWS = [{ value: 'day', label: 'Day' }, { value: 'three', label: '3 days' }, { value: 'week', label: 'Week' }, { value: 'month', label: 'Month' }];
const VIEW_KEY = 'kalm-plan-view';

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

/**
 * Which days the planner shows. From the assistant: /plan?day=2026-12-28, with
 * `planned=1` to open the "planned" pop-up of that day (`plannedDay`).
 */
export function usePlanView() {
  const [view, setView] = useState(firstView);
  const [params] = useSearchParams();
  const [day, setDay] = useState(() => (/^\d{4}-\d\d-\d\d$/.test(params.get('day')) ? params.get('day') : today()));
  const [plannedDay, setPlannedDay] = useState(() => (params.get('planned') ? day : null));
  // Also from a card while you're here already
  const { key } = useLocation();
  const [shownKey, setShownKey] = useState(key);
  if (key !== shownKey) {
    setShownKey(key);
    if (params.get('day')) setDay(params.get('day'));
    if (params.get('planned')) setPlannedDay(params.get('day'));
  }
  const days = daysOf(view, day);
  return {
    view,
    day,
    days,
    title: labelOf(view, day, days),
    plannedDay,
    setDay,
    setPlannedDay,
    show: (next) => {
      localStorage.setItem(VIEW_KEY, next);
      setView(next);
    },
    move: (by) => setDay(view === 'month' ? addMonths(day, by) : addDays(day, by * days.length)),
    openDay: (date) => {
      setDay(date);
      setView('day');
    },
  };
}
