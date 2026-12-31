import { Minus, Plus } from 'lucide-react';
import * as api from '../api/index.js';
import { habitIcon } from '../lib/options.js';
import { useSave } from '../lib/save.js';
import { habitTone } from '../lib/tones.js';
import TickButton from './tick-button.jsx';
import { Badge, IconButton } from './ui.jsx';

/**
 * A habit to tick off, or to count up to its target. `planned`: the same thing
 * in today's plan, done along with it.
 */
export default function HabitRow({ habit, day, onRoutine, planned }) {
  const { save, busy } = useSave();
  const { id, name, icon, target, unit, count, done, week } = habit;
  const log = (next) => save(async () => {
    await api.put(`habits/${id}/log`, { day, count: Math.max(0, next) });
    if (planned && planned.done !== next >= target) {
      const { id: itemId, about: _ABOUT, ...item } = planned;
      await api.put(`planner/${itemId}`, { ...item, done: next >= target });
    }
  });

  return (
    <li className={`${habitTone(icon)} py-1.5`}>
      <div className="flex items-center gap-3">
        <Badge icon={habitIcon(icon)} quiet={!done} />
        <div className="min-w-0 grow">
          <p className={`font-bold wrap-break-word ${done ? 'text-soft' : ''}`}>{name}</p>
          <p className="text-xs text-soft">
            {planned?.startTime && `${[planned.startTime, planned.endTime].filter(Boolean).join(' – ')} · `}
            {target > 1 && `${count} of ${target} ${unit ?? ''} · `}
            {week.done} of {week.goal} this week
          </p>
        </div>
        {target > 1 ? (
          <div className="flex shrink-0">
            <IconButton label={`One less: ${name}`} icon={Minus} disabled={busy || count === 0} onClick={() => log(count - 1)} />
            <IconButton label={`One more: ${name}`} icon={Plus} disabled={busy} onClick={() => log(count + 1)} className="bg-accent-soft text-ink" />
          </div>
        ) : (
          <TickButton
            label={name}
            done={done}
            disabled={busy}
            // A routine's habit is done by going through the routine
            onClick={() => (habit.routineId && !done && onRoutine ? onRoutine(habit.routineId) : log(done ? 0 : 1))}
          />
        )}
      </div>
    </li>
  );
}
