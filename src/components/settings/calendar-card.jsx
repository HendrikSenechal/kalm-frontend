import { useState } from 'react';
import { Plus, X } from 'lucide-react';
import FeedLink from '../calendar-feed.jsx';
import Calendars from '../calendars.jsx';
import Dropdown from '../dropdown.jsx';
import FoldCard from '../fold-card.jsx';
import { Button, Group, IconButton } from '../ui.jsx';
import { changeAt, removeAt } from '../../lib/lists.js';
import { toNumber, useSave } from '../../lib/save.js';
import { saveSettings } from '../../lib/settings.js';

const PLACES = [{ value: 'before', label: 'before' }, { value: 'after', label: 'after' }];

/** What comes by itself before or after an appointment, like getting ready for work. */
function CalendarBlocks({ blocks }) {
  const { save, busy } = useSave();
  const [rows, setRows] = useState(blocks);
  const submit = (e) => {
    e.preventDefault();
    save(() => saveSettings({ calendarBlocks: rows.map((row) => ({ ...row, minutes: toNumber(row.minutes) })) }), { done: 'Saved' });
  };
  return (
    <form onSubmit={submit} className="flex flex-col gap-3">
      <p className="text-sm text-soft">Like 30 minutes to get ready before every "Bistro" in your calendars.</p>
      {rows.map((row, index) => {
        const change = (part) => setRows(changeAt(rows, index, part));
        return (
          <div key={index} className="grid grid-cols-[minmax(0,1fr)_4.75rem_1.75rem] items-center gap-2 rounded-xl border border-line p-3 sm:grid-cols-[minmax(0,1fr)_4.75rem_6.5rem_minmax(0,1fr)_1.75rem] sm:border-0 sm:p-0">
            <input aria-label={`Block ${index + 1}: what`} placeholder="Get ready" required maxLength={100} className="input" value={row.title} onChange={(e) => change({ title: e.target.value })} />
            <input aria-label={`Block ${index + 1}: minutes`} title="Minutes" type="number" inputMode="numeric" required min={5} max={480} className="input px-2! text-center" value={row.minutes} onChange={(e) => change({ minutes: e.target.value })} />
            <IconButton label={`Remove block ${index + 1}`} icon={X} className="-mx-2 sm:order-last" onClick={() => setRows(removeAt(rows, index))} />
            <div className="col-span-3 grid grid-cols-[6.5rem_minmax(0,1fr)] gap-2 sm:contents">
              <Dropdown look="field" label={`Block ${index + 1}: before or after`} options={PLACES} value={row.place} onChange={(place) => change({ place })} />
              <input aria-label={`Block ${index + 1}: around which appointments`} placeholder="Bistro" required maxLength={100} className="input" value={row.match} onChange={(e) => change({ match: e.target.value })} />
            </div>
          </div>
        );
      })}
      <div className="flex items-center justify-between gap-3">
        {rows.length < 20 && <Button small variant="soft" onClick={() => setRows([...rows, { title: '', minutes: 30, place: 'before', match: '' }])}><Plus className="size-4" />Add a block</Button>}
        {(rows.length > 0 || blocks.length > 0) && <Button type="submit" small busy={busy} className="ml-auto">Save</Button>}
      </div>
    </form>
  );
}

export default function CalendarCard({ settings }) {
  return (
    <FoldCard id="calendars" title="Calendars">
      <p className="mb-3 text-sm text-soft">Your work schedule or Google Calendar, shown in your plan. The assistant plans around them.</p>
      <Calendars />
      {settings.calendars.length > 0 && (
        <div className="mt-5 border-t border-line pt-4">
          <Group label="Before and after"><CalendarBlocks blocks={settings.calendarBlocks} /></Group>
        </div>
      )}
      <div className="mt-5 flex flex-col gap-3 border-t border-line pt-4">
        <Group label="Your plan in Google Calendar" hint={'In Google Calendar: "Other calendars", "From URL". Google looks for changes a few times a day.'}>
          <div className="flex flex-col gap-3"><p className="text-sm text-soft">Everything you plan, your routines with a fixed time, and birthdays.</p><FeedLink /></div>
        </Group>
      </div>
    </FoldCard>
  );
}
