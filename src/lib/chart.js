import { useEffect, useRef, useState } from 'react';
import { daysBetween } from './dates.js';

/**
 * The width of the box a chart is in, as [ref, width]: drawn at its real
 * width, the text is as big on a phone as on a computer. `isShown`: whether
 * the box is there already.
 */
export function useWidth(isShown = true) {
  const box = useRef(null);
  const [width, setWidth] = useState(320);
  useEffect(() => {
    if (!box.current) return undefined;
    const observer = new ResizeObserver(([entry]) => setWidth(Math.max(200, entry.contentRect.width)));
    observer.observe(box.current);
    return () => observer.disconnect();
  }, [isShown]);
  return [box, width];
}

/** The points in pieces of line: a new one after a missing day (or week, with a `gap` of 7). */
export const toPieces = (points, gap = 1) => points.reduce((all, point, index) => {
  if (index && daysBetween(points[index - 1].day, point.day) === gap) all.at(-1).push(point);
  else all.push([point]);
  return all;
}, []);

/** The one closest to the pointer; `x` gives where each one is drawn. */
export function nearestTo({ clientX, currentTarget }, width, all, x) {
  const area = currentTarget.getBoundingClientRect();
  const at = ((clientX - area.left) / area.width) * width;
  return all.reduce((best, one) => (Math.abs(x(one) - at) < Math.abs(x(best) - at) ? one : best), all[0]);
}

/** The next or the one before with the arrow keys; the last one to start with. */
export const stepFrom = (all, active, by) => {
  const index = all.indexOf(active);
  return all[Math.min(all.length - 1, Math.max(0, index < 0 ? all.length - 1 : index + by))];
};

/** Next to where you point, on the side with the most room. */
export const bubbleStyle = (at, width) => {
  const share = (at / width) * 100;
  return at > width / 2 ? { right: `${100 - share + 3}%` } : { left: `${share + 3}%` };
};
