import * as api from '../api/index.js';

/** Another time for a routine or a meal, on its day only; null: the usual one again. */
export const moveMoment = ({ routineId, title, day }, startTime) => (routineId
  ? api.put(`routines/${routineId}/day`, { day, startTime })
  : api.put('planner/anchors', { name: title, day, startTime }));
