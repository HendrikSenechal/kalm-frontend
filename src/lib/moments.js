import * as api from '../api/index.js';
import { toMinutes, toTime } from './calendar.js';
import { PLAN_TONES } from './tones.js';

const USUAL_MINUTES = 30;

const lengthOf = ({ steps }) => steps.reduce((sum, { minutes }) => sum + (minutes ?? 0), 0) || USUAL_MINUTES;

const moment = (title, day, usualTime, startTime, minutes) => ({
  day,
  staysOnDay: true,
  usualTime,
  title,
  tone: PLAN_TONES.personal,
  startTime,
  endTime: toTime(toMinutes(startTime) + minutes),
});

/** What comes back every day, on this one: a routine or meal can be at another time than usual. */
export const momentsOn = (day, { routines, routineDays, anchors, anchorDays }) => [
  ...routines.flatMap((routine) => {
    const { id, name, startTime: usual } = routine;
    const startTime = routineDays.find((own) => own.day === day && own.routineId === id)?.startTime ?? usual;
    return startTime ? [{ id: `routine-${id}-${day}`, routineId: id, ...moment(name, day, usual, startTime, lengthOf(routine)) }] : [];
  }),
  ...anchors.map(({ name, time }, index) => {
    const startTime = anchorDays.find((own) => own.day === day && own.name === name)?.startTime ?? time;
    return { id: `anchor-${index}-${day}`, ...moment(name, day, time, startTime, USUAL_MINUTES) };
  }),
];

/** Another time for a routine or a meal, on its day only; null: the usual one again. */
export const moveMoment = ({ routineId, title, day }, startTime) => (routineId
  ? api.put(`routines/${routineId}/day`, { day, startTime })
  : api.put('planner/anchors', { name: title, day, startTime }));
