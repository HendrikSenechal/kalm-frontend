import { addDays, weekday } from './dates.js';

export const DAY_MINUTES = 24 * 60;
// How long something without an end shows, and the least that's still readable
const NO_END_MINUTES = 60;
const LEAST_MINUTES = 25;

export const toMinutes = (time) => Number(time.slice(0, 2)) * 60 + Number(time.slice(3, 5));
export const toTime = (minutes) => {
  const inDay = Math.min(DAY_MINUTES - 1, minutes);
  return `${String(Math.floor(inDay / 60)).padStart(2, '0')}:${String(inDay % 60).padStart(2, '0')}`;
};

/**
 * Where each block of a day goes: `top` and `height` in minutes, and side by
 * side (`lane` of `lanes`) where they overlap.
 */
export function layOut(blocks) {
  const placed = blocks.map((block) => {
    const top = toMinutes(block.startTime);
    const end = block.endTime ? toMinutes(block.endTime) : top + NO_END_MINUTES;
    // Past midnight: until the end of the day
    const until = Math.min(DAY_MINUTES, end <= top ? DAY_MINUTES : end);
    return { ...block, top, height: Math.max(LEAST_MINUTES, until - top) };
  }).sort((a, b) => a.top - b.top || b.height - a.height);

  // A group is everything that touches, however indirectly
  let group = [];
  let groupEnd = 0;
  const close = () => {
    const lanes = Math.max(0, ...group.map(({ lane }) => lane + 1));
    for (const block of group) block.lanes = lanes;
    group = [];
  };
  for (const block of placed) {
    if (block.top >= groupEnd) close();
    const taken = group.filter((other) => other.top + other.height > block.top).map(({ lane }) => lane);
    block.lane = 0;
    while (taken.includes(block.lane)) block.lane += 1;
    group.push(block);
    groupEnd = Math.max(group.length === 1 ? 0 : groupEnd, block.top + block.height);
  }
  close();
  return placed;
}

/** The hours you sleep on a day, as [from, until] in minutes. */
export function nightOf(rhythm, day) {
  const at = (which) => (weekday(which) >= 6 ? rhythm.weekend : rhythm.workday);
  const { bed, wake } = at(day);
  const tonight = at(addDays(day, 1)).bed;
  return [
    wake && [bed && bed < '12:00' ? toMinutes(bed) : 0, toMinutes(wake)],
    tonight && tonight >= '12:00' && [toMinutes(tonight), DAY_MINUTES],
  ].filter((part) => part && part[1] > part[0]);
}
