import { format, shortDay, today } from '../lib/dates.js';
import { WEEKDAYS } from '../lib/options.js';
import { colorStyle } from '../lib/calendar-colors.js';
import { planTone } from '../lib/tones.js';

const SHOWN = 3;

/** A month with what's planned in it; a day opens when you tap it. `drag`: a copy on its way. */
export default function MonthGrid({ days, month, items, events, drag, onPickDay }) {
  return (
    <div className="flex grow flex-col overflow-hidden rounded-card border border-line bg-card">
      <div className="grid grid-cols-7 border-b border-line text-center text-xs text-soft">{WEEKDAYS.map(({ value, label }) => <span key={value} className="py-2">{label}</span>)}</div>
      <div className="grid grow auto-rows-fr grid-cols-7 gap-px bg-line">
        {days.map((day) => {
          const all = [
            ...events.filter((event) => event.day === day).map((event) => ({ ...event, style: colorStyle(event.color) })),
            ...items.filter((item) => item.day === day).map((item) => ({ ...item, tone: planTone(item.about) })),
          ].sort((a, b) => (a.startTime ?? '').localeCompare(b.startTime ?? ''));
          // One line for "+2" when they don't all fit
          const shown = all.length > SHOWN ? all.slice(0, SHOWN - 1) : all;
          return (
            <button key={day} data-day={day} type="button" aria-label={`${shortDay(day)}, ${all.length} planned`} onClick={() => onPickDay(day)} className={`flex min-h-24 min-w-0 flex-col items-stretch gap-0.5 bg-card p-0.5 pb-1 text-left transition md:min-h-28 md:p-1 ${drag?.day === day ? 'outline-2 -outline-offset-2 outline-accent outline-dashed' : 'hover:bg-shade'}`}>
              <span className={`mx-auto mb-0.5 flex size-7 shrink-0 items-center justify-center rounded-full text-sm ${day === today() ? 'bg-accent font-bold text-white' : day.startsWith(month) ? '' : 'text-soft/70'}`}>{Number(day.slice(8))}</span>
              {shown.map((item, index) => (
                <span key={index} data-item={item.tone && item.id} style={item.style} className={`select-none [-webkit-touch-callout:none] ${item.tone ?? ''} truncate rounded-sm px-1 text-[0.6875rem] leading-4 font-bold ${item.startTime ? 'bg-accent text-on-accent' : 'bg-accent-soft text-ink'} ${item.done ? 'line-through opacity-55' : ''}`}>
                  {item.startTime && <span className="hidden font-normal md:inline">{item.startTime} </span>}
                  {item.title}
                </span>
              ))}
              {all.length > shown.length && <span className="px-1 text-[0.6875rem] leading-4 text-soft">+{all.length - shown.length}</span>}
            </button>
          );
        })}
      </div>
      <p className="sr-only">{format(`${month}-01`, { month: 'long', year: 'numeric' })}</p>
    </div>
  );
}
