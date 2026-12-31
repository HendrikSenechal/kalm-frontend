import { addDays, format, today, weekday, weekStart } from './dates.js';

const short = (day) => format(day, { day: 'numeric', month: 'short' });
export const weekName = (week) => `${short(week)} – ${short(addDays(week, 6))}`;

// Early in the week there's more to say about the one before
const ENOUGH_OF_WEEK = 4;

/** Which week can be written about, for one there may be a report of already. */
export const writable = (week) => {
  const start = weekStart(today());
  return { [start]: 'this', [addDays(start, -7)]: 'last' }[week] ?? null;
};
export const weekToWrite = () => (weekday(today()) >= ENOUGH_OF_WEEK ? 'this' : 'last');
