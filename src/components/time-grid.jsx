import { useEffect, useRef, useState } from 'react';
import { CalendarCheck2, Check } from 'lucide-react';
import * as api from '../api/index.js';
import { DAY_MINUTES, layOut, nightOf, toMinutes, toTime } from '../lib/calendar.js';
import { currentTime, format, shortDay, today } from '../lib/dates.js';
import { useNow } from '../lib/now.js';
import { useSave } from '../lib/save.js';
import { colorStyle } from '../lib/calendar-colors.js';
import { planTone } from '../lib/tones.js';
import { ErrorMessage } from './ui.jsx';

const HOUR_PX = 52;
const px = (minutes) => (minutes / 60) * HOUR_PX;
const HOURS = Array.from({ length: 23 }, (_HOUR, n) => n + 1);
const SLOT_MINUTES = 30;
const NEW_MINUTES = 60;
// What's under a routine or a meal still shows next to it
const FIXED_INSET = 0.4;
const touches = (a, b) => a.top < b.top + b.height && b.top < a.top + a.height;

const LOOKS = {
  own: 'bg-accent text-on-accent',
  // Not yours to change here, in the colour of its calendar
  google: 'bg-accent text-on-accent',
  // A routine or a meal: yours to move, for that day
  fixed: 'border-l-3 border-accent bg-accent-soft text-ink shadow-md',
};

function Block({ block, onOpen }) {
  const { kind, tone = '', color, title, startTime, endTime, location, done, isMoving, top, height, lane, lanes, inset = 0 } = block;
  const isYours = kind !== 'google';
  const Tag = isYours ? 'button' : 'div';
  const times = `${startTime}${endTime ? ` – ${endTime}` : ''}`;
  return (
    <Tag
      data-block=""
      data-item={isYours ? block.id : undefined}
      {...(isYours && { type: 'button' })}
      onClick={(e) => {
        // Not also a tap on the empty hour behind it
        e.stopPropagation();
        if (isYours) onOpen(block);
      }}
      title={[title, times, location].filter(Boolean).join(', ')}
      className={`absolute flex flex-col justify-start overflow-hidden rounded-md border border-card px-1 py-0.5 @min-[6rem]:px-1.5 text-left text-xs leading-tight ${tone} ${LOOKS[kind]} ${isYours ? 'touch-manipulation select-none [-webkit-touch-callout:none]' : ''} ${done || isMoving ? 'opacity-55' : ''}`}
      style={{ ...(color && colorStyle(color)), top: px(top), height: px(height), left: `${(inset + (lane / lanes) * (1 - inset)) * 100}%`, width: `${((1 - inset) / lanes) * 100}%` }}
    >
      <span className={`font-bold ${height < 45 ? 'shrink-0 truncate' : ''} ${done ? 'line-through' : ''}`}>{title}</span>
      {height >= 45 && <span className="@max-[4rem]:hidden">{times}</span>}
      {height >= 75 && location && <span className="truncate @max-[4rem]:hidden">{location}</span>}
    </Tag>
  );
}

/** What has no time: your tasks, to tick off, and your calendars' whole days. */
function AllDay({ day, items, events, isTarget, onOpen, onToggle, busy, narrow }) {
  return (
    <div data-day={day} data-part="tasks" className={`flex min-w-0 flex-col gap-1 border-l border-line p-0.5 pb-1.5 ${isTarget ? 'bg-accent-soft outline-2 -outline-offset-2 outline-accent outline-dashed' : ''}`}>
      {events.map((event, index) => <span key={index} title={`${event.calendar}: ${event.title}`} style={colorStyle(event.color)} className={`${LOOKS.google} truncate rounded-md px-1.5 py-1 text-xs font-bold`}>{event.title}</span>)}
      {items.map((item) => (
        <div key={item.id} data-item={item.id} className={`${planTone(item.about)} flex min-w-0 items-center select-none [-webkit-touch-callout:none] rounded-md bg-accent-soft text-xs ${item.done ? 'opacity-60' : ''}`}>
          {!narrow && (
            <button type="button" role="checkbox" aria-checked={item.done} aria-label={`${item.title} done`} disabled={busy} onClick={() => onToggle(item)} className="flex size-9 shrink-0 items-center justify-center">
              <span className={`flex size-4.5 items-center justify-center rounded-full border-2 border-accent ${item.done ? 'bg-accent text-on-accent' : ''}`}>{item.done && <Check className="size-3" strokeWidth={4} />}</span>
            </button>
          )}
          <button type="button" title={item.title} onClick={() => onOpen(item)} className={`min-w-0 grow truncate text-left font-bold ${narrow ? 'px-1 py-1' : 'min-h-9 pr-1'} ${item.done ? 'line-through' : ''}`}>{item.title}</button>
        </div>
      ))}
    </div>
  );
}

/**
 * Days next to each other with the hours down the side. `rhythm`: the
 * settings' bed and wake times; `fixedOn`: what comes back every day, with its
 * id, title, tone, startTime and endTime; `planned`: the days that are planned, as a Set; `drag`: a copy on its way (lib/drag-copy.js).
 */
export default function TimeGrid({ days, items, events, rhythm, fixedOn, drag, planned, onPlanned, onOpen, onAdd, onPickDay }) {
  const now = useNow();
  const scroller = useRef(null);
  const { save, busy } = useSave();
  // Where a new item would come: { day, start }
  const [hover, setHover] = useState(null);
  const columns = { gridTemplateColumns: `2.75rem repeat(${days.length}, minmax(0, 1fr))` };
  const narrow = days.length > 3;

  // Starts a bit before now; after that it stays where you leave it
  useEffect(() => {
    scroller.current.scrollTop = px(Math.max(0, toMinutes(currentTime()) - 90));
  }, []);

  const [copy] = drag?.startTime ? layOut([drag]) : [];
  const on = (list, day, timed) => list.filter((item) => item.day === day && Boolean(item.startTime) === timed);
  const toggle = ({ id, about: _ABOUT, ...item }) => save(() => api.put(`planner/${id}`, { ...item, done: !item.done }));
  // The half hour the mouse or finger is on
  const slotAt = (e) => {
    const minutes = ((e.clientY - e.currentTarget.getBoundingClientRect().top) / HOUR_PX) * 60;
    return Math.min(DAY_MINUTES - SLOT_MINUTES, Math.max(0, Math.floor(minutes / SLOT_MINUTES) * SLOT_MINUTES));
  };
  const add = (day) => (e) => {
    const start = slotAt(e);
    setHover(null);
    onAdd({ day, startTime: toTime(start), endTime: toTime(start + NEW_MINUTES) });
  };
  const hoverOn = (day) => (e) => {
    // A finger has no hover, dragging copies, and on a block a click opens that instead
    const start = e.pointerType !== 'mouse' || e.buttons || e.target.closest('[data-block]') ? null : slotAt(e);
    setHover((old) => (start === null ? null : old?.day === day && old.start === start ? old : { day, start }));
  };

  return (
    <>
      <div ref={scroller} data-hours-scroller className="min-h-96 grow basis-0 overflow-y-auto overscroll-contain rounded-card border border-line bg-card">
        <div className="sticky top-0 z-3 grid border-b border-line bg-card" style={columns}>
          <span />
          {days.map((day) => (
            <div key={day} className="flex min-w-0 flex-col items-center pt-1.5">
              <button type="button" aria-label={shortDay(day)} aria-current={day === today() ? 'date' : undefined} onClick={() => onPickDay(day)} className="flex w-full flex-col items-center gap-0.5 text-xs text-soft">
                {format(day, { weekday: 'short' })}
                <span className={`flex size-8 items-center justify-center rounded-full text-base font-bold ${day === today() ? 'bg-accent text-white' : 'text-ink'}`}>{Number(day.slice(8))}</span>
              </button>
              {/* What's over can't be rearranged */}
              {day >= today() ? (
                <button type="button" title={planned.has(day) ? 'Planned' : 'Mark as planned'} aria-label={`${shortDay(day)} is planned`} aria-pressed={planned.has(day)} onClick={() => onPlanned(day)} className={`flex h-7 w-full items-center justify-center transition ${planned.has(day) ? 'text-accent-ink' : 'text-soft/50 hover:text-ink'}`}>
                  <CalendarCheck2 className="size-4" strokeWidth={planned.has(day) ? 2.5 : 2} />
                </button>
              ) : <span className="h-7" />}
            </div>
          ))}
          {(items.some(({ startTime }) => !startTime) || events.some(({ startTime }) => !startTime)) && (
            <>
              <span className="pt-1.5 pr-1.5 text-right text-[0.6875rem] text-soft">Tasks</span>
              {days.map((day) => <AllDay key={day} day={day} isTarget={drag?.day === day && !drag.startTime} items={on(items, day, false)} events={on(events, day, false)} onOpen={onOpen} onToggle={toggle} busy={busy} narrow={narrow} />)}
            </>
          )}
        </div>
        <div className="relative grid" style={{ ...columns, height: px(DAY_MINUTES) }}>
          <div aria-hidden="true" className="relative">
            {HOURS.map((hour) => <span key={hour} className="absolute right-1.5 -translate-y-1/2 text-[0.6875rem] text-soft tabular-nums" style={{ top: hour * HOUR_PX }}>{toTime(hour * 60)}</span>)}
          </div>
          {days.map((day) => {
            const blocks = layOut([
              ...on(items, day, true).map((item) => ({ ...item, kind: 'own', tone: planTone(item.about), key: `own-${item.id}` })),
              ...on(events, day, true).map((event, index) => ({ ...event, kind: 'google', key: `google-${index}` })),
            ]);
            // On top, so something planned over dinner doesn't hide it
            const fixed = layOut(fixedOn(day).map((moment, index) => ({ ...moment, kind: 'fixed', key: `fixed-${index}`, isMoving: drag?.item.id === moment.id })))
              .map((moment) => ({ ...moment, inset: blocks.some((block) => touches(block, moment)) ? FIXED_INSET : 0 }));
            return (
              <div key={day} data-day={day} data-part="hours" onClick={add(day)} onPointerMove={hoverOn(day)} onPointerLeave={() => setHover(null)} className="@container relative cursor-pointer border-l border-line">
                {nightOf(rhythm, day).map(([from, until]) => <div key={from} className="absolute inset-x-0 bg-shade/70" style={{ top: px(from), height: px(until - from) }} />)}
                {HOURS.map((hour) => <div key={hour} className="absolute inset-x-0 border-t border-line" style={{ top: hour * HOUR_PX }} />)}
                <div className="absolute inset-y-0 right-1 left-0.5">
                  {[...blocks, ...fixed].map(({ key, ...block }) => <Block key={key} block={block} onOpen={onOpen} />)}
                </div>
                {drag?.day === day && drag.startTime && (
                  <div aria-hidden="true" className={`${drag.item.tone ?? planTone(drag.item.about)} pointer-events-none absolute right-1 left-0.5 z-2 overflow-hidden rounded-md border-2 border-dashed border-accent bg-accent-soft/90 px-1 text-xs font-bold text-ink shadow-lg`} style={{ top: px(copy.top), height: px(copy.height) }}>
                    <span className="block truncate">{drag.startTime}<span className="@max-[6rem]:hidden">{drag.endTime && ` – ${drag.endTime}`}</span></span>
                    <span className="block truncate">{drag.item.title}</span>
                  </div>
                )}
                {!drag && hover?.day === day && (
                  <div aria-hidden="true" className="pointer-events-none absolute right-1 left-0.5 z-1 overflow-hidden rounded-md border-2 border-dashed border-accent bg-accent-soft/80 px-1 text-xs font-bold whitespace-nowrap text-accent-ink" style={{ top: px(hover.start), height: px(Math.min(NEW_MINUTES, DAY_MINUTES - hover.start)) }}>
                    {toTime(hover.start)}<span className="@max-[6rem]:hidden"> – {toTime(hover.start + NEW_MINUTES)}</span>
                  </div>
                )}
                {day === today() && (
                  <div aria-hidden="true" className="tone-red pointer-events-none absolute inset-x-0 z-2 border-t-2 border-accent" style={{ top: px(toMinutes(now)) }}>
                    <span className="absolute -top-[0.4375rem] -left-1.5 size-3 rounded-full bg-accent" />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </>
  );
}
