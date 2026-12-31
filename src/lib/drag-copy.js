import { useEffect, useRef, useState } from 'react';
import { DAY_MINUTES, toMinutes, toTime } from './calendar.js';

const START_PX = 6;
const HOLD_MS = 400;
const SNAP_MINUTES = 15;
const NEW_MINUTES = 60;
// This close to the edge of the hours, they scroll along
const EDGE_PX = 36;
const SCROLL_PX = 7;

const minutesAt = (column, y) => {
  const { top, height } = column.getBoundingClientRect();
  return ((y - top) / height) * DAY_MINUTES;
};

/** The day and time under the pointer, as { day, startTime, endTime }; null outside the days. */
function placeAt(item, grabbedAt, x, y) {
  let cell = document.elementFromPoint(x, y)?.closest('[data-day]');
  if (!cell) return null;
  // Comes back every day, so it only goes up and down on its own
  if (item.staysOnDay && cell.dataset.part !== 'hours') return null;
  if (item.staysOnDay) cell = document.querySelector(`[data-part=hours][data-day="${item.day}"]`);
  const { day, part } = cell.dataset;
  if (part === 'tasks') return { day, startTime: null, endTime: null };
  if (part !== 'hours') return { day, startTime: item.startTime, endTime: item.endTime };
  const from = item.startTime ? toMinutes(item.startTime) : 0;
  const until = item.endTime ? toMinutes(item.endTime) : null;
  const pastMidnight = until !== null && until <= from;
  const length = until === null ? item.minutes ?? NEW_MINUTES : until - from + (pastMidnight ? DAY_MINUTES : 0);
  const last = DAY_MINUTES - (pastMidnight ? SNAP_MINUTES : length);
  const start = Math.max(0, Math.min(last, Math.round((minutesAt(cell, y) - grabbedAt) / SNAP_MINUTES) * SNAP_MINUTES));
  // Without an end it stays without one, but a task gets an hour
  const end = until === null && item.startTime ? null : start + length;
  return { day, startTime: toTime(start), endTime: end === null ? null : toTime(end > DAY_MINUTES ? end - DAY_MINUTES : end) };
}

/**
 * Dragging something in the calendar to copy it, or a suggestion next to it
 * (with its `minutes`) into it: at once with a mouse, after
 * holding it with a finger, so that still scrolls. What can be dragged has
 * `data-item` (its id), where it can go `data-day` and maybe `data-part`
 * ('hours' or 'tasks'). `onEnd` comes after every drag, dropped or not. `drag` is where the copy would come; `bind` goes on
 * the element around it all.
 */
export function useDragCopy({ items, onStart, onCopy, onEnd }) {
  const root = useRef(null);
  const latest = useRef({});
  const [drag, setDrag] = useState(null);

  useEffect(() => {
    latest.current = { items, onStart, onCopy, onEnd };
  }, [items, onStart, onCopy, onEnd]);

  useEffect(() => {
    const area = root.current;
    // What's held: { item, x, y, grabbedAt, timer, on, place }
    let held = null;
    let frame = 0;

    const end = () => {
      setDrag(null);
      latest.current.onEnd?.();
    };
    const stop = () => {
      clearTimeout(held?.timer);
      cancelAnimationFrame(frame);
      held = null;
    };
    const cancel = () => {
      if (held?.on) end();
      stop();
    };
    const update = () => {
      const place = placeAt(held.item, held.grabbedAt, held.x, held.y);
      const old = held.place;
      if (old !== undefined && old?.day === place?.day && old?.startTime === place?.startTime) return;
      held.place = place;
      setDrag({ item: held.item, ...place });
    };
    const scrollAlong = () => {
      const hours = area.querySelector('[data-hours-scroller]');
      if (hours) {
        const { bottom, left, right } = hours.getBoundingClientRect();
        // Below the days on top, which stay in place
        const top = hours.firstElementChild.getBoundingClientRect().bottom;
        const inside = held.x > left && held.x < right;
        if (inside && held.y > top && held.y < top + EDGE_PX) hours.scrollTop -= SCROLL_PX;
        else if (inside && held.y > bottom - EDGE_PX) hours.scrollTop += SCROLL_PX;
        update();
      }
      frame = requestAnimationFrame(scrollAlong);
    };
    const start = () => {
      held.on = true;
      latest.current.onStart?.();
      update();
      frame = requestAnimationFrame(scrollAlong);
    };

    const onDown = (e) => {
      const block = e.target.closest('[data-item]');
      // A second finger ends it
      if (held || !e.isPrimary) {
        cancel();
        return;
      }
      if (!block || e.button !== 0) return;
      const item = latest.current.items.find(({ id }) => String(id) === block.dataset.item);
      if (!item) return;
      const column = block.closest('[data-part=hours]');
      held = {
        item,
        x: e.clientX,
        y: e.clientY,
        from: [e.clientX, e.clientY],
        grabbedAt: column ? minutesAt(column, e.clientY) - toMinutes(item.startTime) : 0,
        mouse: e.pointerType === 'mouse',
      };
      if (!held.mouse) {
        held.timer = setTimeout(() => {
          navigator.vibrate?.(15);
          start();
        }, HOLD_MS);
      }
    };
    const onMove = (e) => {
      if (!held || !e.isPrimary) return;
      held.x = e.clientX;
      held.y = e.clientY;
      if (held.on) update();
      else if (Math.hypot(e.clientX - held.from[0], e.clientY - held.from[1]) > START_PX) {
        if (held.mouse) start();
        else cancel();
      }
    };
    const onUp = () => {
      if (!held?.on) {
        cancel();
        return;
      }
      const { item, place } = held;
      stop();
      // Letting go isn't also a tap on what's there
      const noClick = (e) => {
        e.stopPropagation();
        e.preventDefault();
      };
      window.addEventListener('click', noClick, true);
      setTimeout(() => window.removeEventListener('click', noClick, true), 50);
      if (!place || (place.day === item.day && place.startTime === item.startTime)) end();
      else Promise.resolve(latest.current.onCopy(item, place)).finally(end);
    };
    const onKey = (e) => {
      if (e.key === 'Escape' && held?.on) cancel();
    };
    // While holding, a finger moves the copy and not the screen
    const onTouchMove = (e) => {
      if (held?.on && e.cancelable) e.preventDefault();
    };
    const onMenu = (e) => {
      if (held && !held.mouse) e.preventDefault();
    };

    area.addEventListener('pointerdown', onDown);
    area.addEventListener('touchmove', onTouchMove, { passive: false });
    area.addEventListener('contextmenu', onMenu);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', cancel);
    window.addEventListener('blur', cancel);
    window.addEventListener('keydown', onKey);
    return () => {
      stop();
      area.removeEventListener('pointerdown', onDown);
      area.removeEventListener('touchmove', onTouchMove);
      area.removeEventListener('contextmenu', onMenu);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', cancel);
      window.removeEventListener('blur', cancel);
      window.removeEventListener('keydown', onKey);
    };
  }, []);

  return { drag, root };
}
