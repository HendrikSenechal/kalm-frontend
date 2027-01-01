import { daysBetween, longDay } from './dates.js';

const SOON = 30;
const VERY_SOON = 7;

/** How the key for Garmin is doing, by its last day; null without one. */
export function keyState(expires, day) {
  if (!expires) return null;
  const left = daysBetween(day, expires);
  const until = `${longDay(expires)} ${expires.slice(0, 4)}`;
  if (left < 0) return { expired: true, soon: true, label: 'Expired', dot: 'tone-red', hint: `Since ${until}. Nothing new comes in from Garmin.` };
  const when = left === 0 ? 'the last day' : left === 1 ? '1 day left' : `${left} days left`;
  const hint = `Until ${until}, ${when}.`;
  if (left <= SOON) return { expired: false, soon: true, label: 'Expires soon', dot: left <= VERY_SOON ? 'tone-orange' : 'tone-amber', hint };
  return { expired: false, soon: false, label: 'Valid', dot: 'tone-green', hint };
}
