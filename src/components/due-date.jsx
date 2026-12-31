import { relativeDay, today } from '../lib/dates.js';
import { dueTone } from '../lib/todo.js';

/** When a to-do or goal has to be done, in the colour of how much time is left. */
export default function DueDate({ day, term, time }) {
  const name = relativeDay(day);
  return (
    <span className={`${dueTone(day, term)} shrink-0 rounded-full bg-accent-soft px-2.5 py-1 text-xs font-bold text-accent-ink`}>
      {day < today() ? `Since ${name.replace('Yesterday', 'yesterday')}` : [name, time].filter(Boolean).join(', ')}
    </span>
  );
}
