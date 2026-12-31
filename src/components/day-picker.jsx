import { useId, useLayoutEffect, useRef, useState } from 'react';
import { CalendarDays, CalendarSearch, ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react';
import { addMonths, daysFrom, format, longDay, monthStart, shortDay, today, weekStart } from '../lib/dates.js';
import { WEEKDAYS } from '../lib/options.js';
import { Button, Field, IconButton } from './ui.jsx';

const GAP = 8;
// How far the years go when there's no first or last day
const YEARS = 10;

const yearOf = (day) => Number(day.slice(0, 4));
const cell = 'min-h-11 rounded-full text-sm font-bold transition disabled:pointer-events-none disabled:opacity-40';
const CHOSEN = 'bg-accent text-on-accent';

/** Years or months to go to; the chosen one is in view. */
function Choices({ options, chosen, onPick }) {
  const list = useRef(null);
  useLayoutEffect(() => {
    const box = list.current;
    const current = box.querySelector('[aria-current]');
    if (current) box.scrollTop = current.offsetTop - box.offsetTop - box.clientHeight / 2;
  }, []);
  return (
    <div ref={list} className="mt-1 grid max-h-64 grid-cols-3 gap-1 overflow-y-auto overscroll-contain">
      {options.map(({ value, label, disabled }) => (
        <button key={value} type="button" disabled={disabled} aria-current={value === chosen || undefined} onClick={() => onPick(value)} className={`${cell} ${value === chosen ? CHOSEN : 'hover:bg-shade'}`}>{label}</button>
      ))}
    </div>
  );
}

/**
 * A button that opens a month to pick a day from, between `min` and `max`; the
 * name of the month goes to the years. Days in `marked` get a dot; `onMonth`
 * gets the first day of the month that's shown. `field`: the id of its label in
 * a form, `clearable` when it can be empty there.
 */
export default function DayPicker({ label, value, min, max, marked, onMonth, onChange, field, clearable = false, disabled = false }) {
  const id = useId();
  const root = useRef(null);
  const popup = useRef(null);
  const now = today();
  const [open, setOpen] = useState(false);
  const [month, setMonth] = useState(monthStart(value || now));
  // 'days', 'months' or 'years'
  const [view, setView] = useState('days');

  const show = (next) => {
    setMonth(next);
    onMonth?.(next);
  };
  const pick = (day) => {
    popup.current.hidePopover();
    onChange(day);
  };
  const onToggle = (e) => {
    const isOpen = e.newState === 'open';
    setOpen(isOpen);
    if (!isOpen) return;
    show(monthStart(value || now));
    // A birthday is far away: that starts with the year
    setView(!value && min ? 'years' : 'days');
  };

  // Only this, not the form it's in
  const onKeyDown = (e) => {
    if (e.key !== 'Escape' || !open) return;
    e.preventDefault();
    popup.current.hidePopover();
  };

  // At its button, as far as that fits on the screen
  useLayoutEffect(() => {
    if (!open) return undefined;
    const place = () => {
      const { left, right, top, bottom } = root.current.getBoundingClientRect();
      const { offsetWidth, offsetHeight, style } = popup.current;
      const x = field ? left : right - offsetWidth;
      const fits = bottom + GAP + offsetHeight + GAP <= window.innerHeight;
      const y = fits || top < offsetHeight + 2 * GAP ? Math.min(bottom + GAP, window.innerHeight - offsetHeight - GAP) : top - offsetHeight - GAP;
      style.left = `${Math.max(GAP, Math.min(x, window.innerWidth - offsetWidth - GAP))}px`;
      style.top = `${Math.max(GAP, y)}px`;
    };
    place();
    const onScroll = (e) => !popup.current?.contains(e.target) && place();
    document.addEventListener('scroll', onScroll, true);
    window.addEventListener('resize', place);
    return () => {
      document.removeEventListener('scroll', onScroll, true);
      window.removeEventListener('resize', place);
    };
  }, [open, month, view, field]);

  const nextMonth = addMonths(month, 1);
  const year = yearOf(month);
  const isOff = (day) => Boolean((max && day > max) || (min && day < min));
  const firstYear = Math.min(min ? yearOf(min) : yearOf(now) - YEARS, year);
  const lastYear = Math.max(max ? yearOf(max) : yearOf(now) + YEARS, year);
  const shownDate = value && (yearOf(value) === yearOf(now) ? shortDay(value) : format(value, { day: 'numeric', month: 'short', year: 'numeric' }));

  return (
    <div ref={root} onKeyDown={onKeyDown}>
      {field ? (
        <button id={field} type="button" disabled={disabled} popoverTarget={id} aria-expanded={open} aria-label={`${label}: ${value ? format(value, { day: 'numeric', month: 'long', year: 'numeric' }) : 'no date'}`} className="input flex min-h-11 items-center justify-between gap-2 text-left disabled:opacity-60">
          <span className={`truncate ${value ? '' : 'text-soft'}`}>{shownDate || 'Pick a date'}</span>
          <CalendarDays aria-hidden="true" className="size-4 shrink-0 text-soft" />
        </button>
      ) : <IconButton label={label} icon={CalendarSearch} disabled={disabled} popoverTarget={id} aria-expanded={open} />}
      <div ref={popup} id={id} popover="auto" role="dialog" aria-label={label} onToggle={onToggle} className="fixed inset-auto m-0 w-80 max-w-[calc(100vw-1rem)] rounded-card border border-line bg-card p-3 text-ink shadow-xl">
        {open && (
          <>
            <div className="flex min-h-11 items-center">
              <button type="button" aria-expanded={view !== 'days'} onClick={() => setView(view === 'days' ? 'years' : 'days')} className="flex min-h-11 items-center gap-1.5 rounded-full px-2 font-bold hover:bg-shade">
                <span aria-live="polite">{view === 'months' ? year : format(month, { month: 'long', year: 'numeric' })}</span>
                <ChevronDown aria-hidden="true" className={`size-4 transition-transform ${view === 'days' ? '' : 'rotate-180'}`} />
              </button>
              {view === 'days' && (
                <span className="ml-auto flex">
                  <IconButton label="The month before" icon={ChevronLeft} disabled={Boolean(min) && month <= min} onClick={() => show(addMonths(month, -1))} />
                  <IconButton label="The month after" icon={ChevronRight} disabled={Boolean(max) && nextMonth > max} onClick={() => show(nextMonth)} />
                </span>
              )}
            </div>
            {view === 'years' && (
              <Choices
                key="years"
                options={Array.from({ length: lastYear - firstYear + 1 }, (_YEAR, n) => ({ value: firstYear + n, label: firstYear + n }))}
                chosen={year}
                onPick={(next) => {
                  show(`${next}${month.slice(4)}`);
                  setView('months');
                }}
              />
            )}
            {view === 'months' && (
              <Choices
                key="months"
                options={Array.from({ length: 12 }, (_MONTH, n) => {
                  const first = addMonths(`${year}-01-01`, n);
                  return { value: first, label: format(first, { month: 'short' }), disabled: Boolean((max && first > max) || (min && addMonths(first, 1) <= min)) };
                })}
                chosen={month}
                onPick={(next) => {
                  show(next);
                  setView('days');
                }}
              />
            )}
            {view === 'days' && (
              <div className="grid grid-cols-7 justify-items-center">
                {WEEKDAYS.map((weekday) => <span key={weekday.value} aria-hidden="true" className="py-1 text-xs text-soft">{weekday.label}</span>)}
                {daysFrom(weekStart(month), 42).filter((day) => weekStart(day) < nextMonth).map((day) => {
                  const look = day === value ? CHOSEN : `hover:bg-shade ${day === now ? 'text-accent-ink ring-1 ring-accent ring-inset' : day.startsWith(month.slice(0, 7)) ? '' : 'font-normal text-soft'}`;
                  return (
                    <button key={day} type="button" disabled={isOff(day)} aria-current={day === value ? 'date' : undefined} aria-label={`${longDay(day)}${marked?.has(day) ? ', something written' : ''}`} onClick={() => pick(day)} className={`relative flex size-10 items-center justify-center rounded-full text-sm font-bold transition disabled:pointer-events-none disabled:opacity-40 ${look}`}>
                      {Number(day.slice(8))}
                      {marked?.has(day) && <span aria-hidden="true" className={`absolute bottom-1 size-1 rounded-full ${day === value ? 'bg-on-accent' : 'bg-accent-ink'}`} />}
                    </button>
                  );
                })}
              </div>
            )}
            <div className="mt-2 flex justify-between">
              {clearable && value ? <Button small variant="ghost" onClick={() => pick('')}>Clear</Button> : <span />}
              {!isOff(now) && <Button small variant="ghost" onClick={() => pick(now)}>Today</Button>}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

/** A day in a form; without `required` it can be empty. */
export function DateField({ label, hint, required = false, ...props }) {
  return <Field label={label} hint={hint}>{(id) => <DayPicker field={id} label={label} clearable={!required} {...props} />}</Field>;
}
