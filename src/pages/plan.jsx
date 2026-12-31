import { useState } from 'react';
import useSWR from 'swr';
import { ChevronLeft, ChevronRight, Lightbulb, Plus } from 'lucide-react';
import * as api from '../api/index.js';
import Dropdown from '../components/dropdown.jsx';
import FailedCalendars from '../components/failed-calendars.jsx';
import MonthGrid from '../components/month-grid.jsx';
import Suggestions from '../components/suggestions.jsx';
import TimeGrid from '../components/time-grid.jsx';
import { Button, IconButton, Page, Waiting } from '../components/ui.jsx';
import { useAuth } from '../contexts/auth.js';
import PlannerForm from '../forms/planner-form.jsx';
import PlannedDaySheet from '../forms/planned-day-sheet.jsx';
import MomentForm from '../forms/moment-form.jsx';
import { addDays, today, weekStart } from '../lib/dates.js';
import { useDragCopy } from '../lib/drag-copy.js';
import { momentsOn, moveMoment } from '../lib/moments.js';
import { usePlanView, VIEWS } from '../lib/plan-view.js';
import { usePlannedDays } from '../lib/planned-days.js';
import { toFormItem } from '../lib/planner.js';
import { useSave } from '../lib/save.js';
import { useSwipe } from '../lib/swipe.js';
import { TONES } from '../lib/tones.js';

export default function Plan() {
  const { user } = useAuth();
  const { rhythm } = user.settings;
  const { view, day, days, title, plannedDay, setDay, setPlannedDay, show, move, openDay } = usePlanView();
  const { swipe, cancelSwipe } = useSwipe(move);
  const planned = usePlannedDays() ?? [];
  // The open form: an item, or the day and time for a new one
  const [form, setForm] = useState(null);
  // The suggestions, on a smaller screen
  const [listOpen, setListOpen] = useState(false);
  const { data, error } = useSWR(`planner?from=${days[0]}&to=${days.at(-1)}`, { keepPreviousData: true });
  const { data: routines } = useSWR('routines');
  // Of the week you're looking at
  const week = weekStart(day);
  const { data: missing } = useSWR(`suggestions?day=${week}`, { keepPreviousData: true });
  const suggestions = missing?.items ?? [];

  const fixedOn = (on) => momentsOn(on, {
    routines: routines?.items ?? [],
    routineDays: data?.routineDays ?? [],
    anchors: rhythm.anchors,
    anchorDays: data?.anchorDays ?? [],
  });

  // Dragging something you planned makes a copy of it, a suggestion plans it,
  // and a routine or meal moves for that day
  const { save } = useSave();
  const { drag, root } = useDragCopy({
    items: [...(data?.items ?? []), ...suggestions, ...days.flatMap(fixedOn)],
    // Not also a swipe
    onStart: cancelSwipe,
    onCopy: (item, place) => save(() => {
      if (item.staysOnDay) return moveMoment(item, place.startTime);
      const { title, notes, topic, friendIds } = item;
      return api.post('planner', { title, notes, topic, friendIds, ...place, done: false });
    }),
    onEnd: () => setListOpen(false),
  });

  const pick = ({ title, topic, friendIds }) => {
    setListOpen(false);
    setForm({ title, topic, friendIds, day: day < today() ? today() : day });
  };

  const togglePlanned = (on) => {
    if (planned.some((one) => one.day === on)) setPlannedDay(on);
    else save(() => api.put(`planned-days/${on}`), { done: 'Planned' });
  };
  const openPlanned = planned.find((one) => one.day === plannedDay);

  const open = (item) => setForm(item.staysOnDay ? { moment: item } : { item: toFormItem(item) });

  const controls = (
    <>
      <span className="flex gap-1.5 sm:gap-2">
        <Dropdown label="View" options={VIEWS} value={view} onChange={show} />
        <Button small variant="soft" onClick={() => setDay(today())}>Today</Button>
        {suggestions.length > 0 && (
          <Button small variant="soft" aria-label={`Still missing: ${suggestions.length}`} className="lg:hidden" onClick={() => setListOpen(true)}><Lightbulb className="size-4" />{suggestions.length}</Button>
        )}
      </span>
      <span className="flex max-md:-mr-2">
        <IconButton label="Earlier" icon={ChevronLeft} onClick={() => move(-1)} />
        <IconButton label="Later" icon={ChevronRight} className="max-md:-ml-2" onClick={() => move(1)} />
      </span>
    </>
  );
  const add = <Button small onClick={() => setForm({ day })}><Plus className="size-4" />Add</Button>;

  return (
    <Page fill tone={TONES.plan} title={title} action={<span className="flex items-center gap-2"><span className="hidden items-center gap-2 md:flex">{controls}</span>{add}</span>}>
      {/* On a phone they don't fit next to the title */}
      <div className="flex items-center justify-between md:hidden">{controls}</div>
      {!data && <Waiting error={error} />}
      <FailedCalendars names={data?.failedCalendars ?? []} />
      <div ref={root} className={`flex grow flex-col gap-3 lg:flex-row ${drag ? `select-none ${drag.item.staysOnDay ? '[&_*]:cursor-grabbing!' : '[&_*]:cursor-copy!'}` : ''}`}>
        {missing && <Suggestions items={suggestions} isOver={addDays(week, 6) < today()} open={listOpen} isDragging={Boolean(drag)} onPick={pick} onClose={() => setListOpen(false)} />}
        <div {...swipe} className="flex min-w-0 grow flex-col">
          {data && (view === 'month'
            ? <MonthGrid days={days} month={day.slice(0, 7)} items={data.items} events={data.events} drag={drag} onPickDay={openDay} />
            : <TimeGrid days={days} items={data.items} events={data.events} rhythm={rhythm} fixedOn={fixedOn} drag={drag} planned={new Set(planned.map((one) => one.day))} onPlanned={togglePlanned} onOpen={open} onAdd={setForm} onPickDay={openDay} />)}
        </div>
      </div>
      {openPlanned && <PlannedDaySheet planned={openPlanned} onClose={() => setPlannedDay(null)} />}
      {form?.moment && <MomentForm moment={form.moment} onClose={() => setForm(null)} />}
      {form && !form.moment && <PlannerForm {...form} onClose={() => setForm(null)} />}
    </Page>
  );
}
