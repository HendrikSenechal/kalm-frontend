import { isNear } from './todo.js';

// Today in the order of the day: routines, habits, what's planned and to-dos,
// each in its own part.

const partAt = (time) => (time < '12:00' ? 'morning' : time < '18:00' ? 'afternoon' : 'evening');
// Without a time it comes last, but before what closes the evening
const orderOf = ({ time, part }) => time ?? (part === 'evening' ? '20:00' : '99');
// Past midnight: all evening
const endOf = (start, end) => (!end ? start : end < start ? '24:00' : end);
const nameOf = (text) => text.trim().toLowerCase();

/**
 * Everything to do as { key, kind, part, time, done, ... }, sorted by time.
 * A habit or to-do that's planned under its own name is there once, at the
 * planned time, and both are ticked off together. A to-do with a red date has
 * the part 'near'. `checkInTime`: when you're
 * reminded of the daily check-in, if you are.
 */
export function dayRows({ habits, routines, agenda, todos, quits, paused }, now, checkInTime) {
  const free = [...agenda.items];
  const takeTwin = (name) => {
    const at = free.findIndex((item) => nameOf(item.title) === nameOf(name));
    return at < 0 ? null : free.splice(at, 1)[0];
  };
  const placeOf = (time, part = 'anytime') => ({ time: time ?? null, part: time ? partAt(time) : part });

  return [
    ...routines.map((routine) => ({
      key: `routine-${routine.id}`,
      kind: 'routine',
      routine,
      done: Boolean(routine.completedAt),
      time: routine.startTime,
      // Where you put it yourself, also when its time says otherwise; but not
      // on a day it moved, like a morning after a night shift
      part: routine.isMoved ? partAt(routine.startTime) : routine.timeOfDay,
    })),
    // A routine with a habit of its own shows as the routine
    ...habits.filter(({ routineId }) => !routineId || !routines.some(({ id }) => id === routineId)).map((habit) => {
      const planned = takeTwin(habit.name);
      return { key: `habit-${habit.id}`, kind: 'habit', habit, planned, done: habit.done, ...placeOf(planned?.startTime, habit.timeOfDay) };
    }),
    ...todos.map((todo) => {
      const planned = takeTwin(todo.title);
      return planned
        ? { key: `item-${planned.id}`, kind: 'item', item: planned, todo, done: planned.done || todo.done, ...placeOf(planned.startTime) }
        : { key: `todo-${todo.id}`, kind: 'todo', todo, done: todo.done, ...placeOf(null, isNear(todo) ? 'near' : 'anytime') };
    }),
    // Doesn't say what it's about: others may see your screen
    ...(quits.length && !paused ? [{ key: 'checkin', kind: 'checkin', done: quits.every(({ answered }) => answered), ...placeOf(checkInTime, 'evening') }] : []),
    ...free.map((item) => ({ key: `item-${item.id}`, kind: 'item', item, done: item.done, ...placeOf(item.startTime) })),
    // Nothing to tick off: gone when it's over
    ...agenda.events
      .filter(({ startTime, endTime }) => !startTime || endOf(startTime, endTime) >= now)
      .map((event, index) => ({ key: `google-${index}-${event.title}`, kind: 'google', item: event, done: false, ...placeOf(event.startTime) })),
  ].sort((a, b) => orderOf(a).localeCompare(orderOf(b)));
}
