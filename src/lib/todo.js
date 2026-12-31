import { addDays, addMonths, daysBetween, today } from './dates.js';

/** What the backend takes, out of a to-do as it's shown. */
export const todoBody = ({ title, goalId, term, areaId, notes, day, time, done }) => ({ title, goalId, term, areaId, notes, day, time, done });
export const goalBody = ({ title, term, goalId, areaId, why, day, done }) => ({ title, term, goalId, areaId, why, day, done });

// The same day some months later, or the last one of a shorter month
function monthsLater(day, count) {
  const first = addMonths(day, count);
  const last = daysBetween(first, addMonths(first, 1));
  return addDays(first, Math.min(Number(day.slice(8)), last) - 1);
}

// The end of 1 and of 2 days, weeks or months from now
const LEFT = {
  short: (count) => addDays(today(), count),
  medium: (count) => addDays(today(), count * 7),
  long: (count) => monthsLater(today(), count),
};

/**
 * Red with one day, week or month left (by its term) or when it's late, orange
 * with two, else green. The backend puts what's red on Today (isNear in goal.rules.ts).
 */
export function dueTone(day, term) {
  const until = LEFT[term] ?? LEFT.short;
  if (day <= until(1)) return 'tone-red';
  return day <= until(2) ? 'tone-orange' : 'tone-green';
}

/** What has a red date: it's on top of Today. */
export const isNear = ({ day, term, done }) => Boolean(day) && !done && dueTone(day, term) === 'tone-red';

/** To-dos and goals together as rows: what matters most first, then by day, and what's done last. */
export function listRows(todos, goals, areas) {
  const rank = ({ area }) => {
    const index = areas.findIndex(({ id }) => id === area);
    return index < 0 ? areas.length : index;
  };
  return [...goals.map((goal) => ({ key: `goal-${goal.id}`, goal, item: goal })), ...todos.map((todo) => ({ key: `todo-${todo.id}`, todo, item: todo }))]
    .sort(({ item: a }, { item: b }) => a.done - b.done || rank(a) - rank(b) || (a.day ?? '9999').localeCompare(b.day ?? '9999'));
}
