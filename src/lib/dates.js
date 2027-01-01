// Days are 'YYYY-MM-DD' and times 'HH:MM', Belgian time like the backend's.

const TIME_ZONE = 'Europe/Brussels';

export const now = () => new Date().toLocaleString('sv-SE', { timeZone: TIME_ZONE }).slice(0, 16);
export const today = () => now().slice(0, 10);
export const currentTime = () => now().slice(11);

const utc = (day) => new Date(`${day}T00:00:00Z`);

export function addDays(day, amount) {
  const date = utc(day);
  date.setUTCDate(date.getUTCDate() + amount);
  return date.toISOString().slice(0, 10);
}

export const daysBetween = (from, to) => Math.round((utc(to) - utc(from)) / 86_400_000);

/** 1 (Monday) to 7 (Sunday). */
export const weekday = (day) => utc(day).getUTCDay() || 7;
export const weekStart = (day) => addDays(day, 1 - weekday(day));

/** `count` days starting with `from`. */
export const daysFrom = (from, count) => Array.from({ length: count }, (_, n) => addDays(from, n));

export const monthStart = (day) => `${day.slice(0, 7)}-01`;
export function addMonths(day, amount) {
  const date = utc(monthStart(day));
  date.setUTCMonth(date.getUTCMonth() + amount);
  return date.toISOString().slice(0, 10);
}

export const format = (day, options) => utc(day).toLocaleDateString('en-GB', { ...options, timeZone: 'UTC' });
export const shortDay = (day) => format(day, { weekday: 'short', day: 'numeric', month: 'short' });
export const longDay = (day) => format(day, { weekday: 'long', day: 'numeric', month: 'long' });

/** 'Today', 'Yesterday', 'Tomorrow' or the day itself. */
export function relativeDay(day) {
  const distance = daysBetween(today(), day);
  return { 0: 'Today', 1: 'Tomorrow', [-1]: 'Yesterday' }[distance] ?? shortDay(day);
}

export function hoursSlept(bedtime, wakeTime) {
  if (!bedtime || !wakeTime) return null;
  const minutes = (time) => Number(time.slice(0, 2)) * 60 + Number(time.slice(3));
  return ((minutes(wakeTime) - minutes(bedtime) + 1440) % 1440) / 60;
}

/** Minutes past the bedtime you chose, also over midnight; before it: below 0. */
export function lateBy(bedtime, goal) {
  const hours = hoursSlept(goal, bedtime);
  return hours === null ? null : Math.round((hours > 12 ? hours - 24 : hours) * 60);
}

/** 7.5 as '7h 30m', 0.75 as '45m'. */
export function duration(hours) {
  const total = Math.round(hours * 60);
  const h = Math.floor(total / 60);
  const m = total % 60;
  return [h && `${h}h`, (m || !h) && `${m}m`].filter(Boolean).join(' ');
}

/** '20:45' for '20:30' and 15, on the same day. */
export function addMinutes(time, minutes) {
  const total = Math.min(1439, Number(time.slice(0, 2)) * 60 + Number(time.slice(3)) + minutes);
  return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
}
