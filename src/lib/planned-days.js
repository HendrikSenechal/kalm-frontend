import { useEffect, useRef } from 'react';
import useSWR from 'swr';
import { format } from './dates.js';
import { showNotice } from './toast.js';

/** The days that are planned from today on, with what was last rearranged. */
export const usePlannedDays = () => useSWR('planned-days', { refreshInterval: 5 * 60 * 1000 }).data?.items;

const slotText = ({ startTime, endTime }) => (startTime ? [startTime, endTime].filter(Boolean).join(' – ') : 'no set time');

/** What was rearranged, as { title, was, now }; `was` is empty for what was added. */
export const changesOf = ({ items, added, routines }) => [
  ...items.map(({ title, was, now }) => ({ title, was: slotText(was), now: slotText(now) })),
  ...added.map(({ title, startTime }) => ({ title, now: startTime })),
  ...routines.map(({ title, from, to }) => ({ title, was: from ?? 'no set time', now: to })),
];

/** Says so in a card when a planned day was rearranged; a click shows it. */
export function useRearranged() {
  const days = usePlannedDays();
  const known = useRef(null);
  useEffect(() => {
    if (!days) return;
    const before = known.current;
    known.current = new Map(days.map(({ day, change }) => [day, change?.at]));
    // What was there when you opened the app is no news
    if (!before) return;
    days.filter(({ day, change }) => change && before.get(day) !== change.at).forEach(({ day, change }) => showNotice({
      title: `${format(day, { weekday: 'long' })} was rearranged`,
      text: changesOf(change).map(({ title, now }) => `${title}: ${now}`).join(', '),
      path: `/plan?day=${day}&planned=1`,
    }));
  }, [days]);
}
