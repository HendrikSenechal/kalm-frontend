import { useState } from 'react';
import useSWR from 'swr';
import { Pencil, Play, Plus } from 'lucide-react';
import RoutineCard from '../components/routine-card.jsx';
import RoutineFocus from '../components/routine-focus.jsx';
import { Button, Card, CardTitle, Empty, IconButton, Page, Waiting } from '../components/ui.jsx';
import RoutineForm from '../forms/routine-form.jsx';
import { TONES } from '../lib/tones.js';

export default function Routines() {
  // Today's version: with what's done already
  const { data, error } = useSWR('today');
  const [focus, setFocus] = useState(null);
  const [trial, setTrial] = useState(null);
  const [form, setForm] = useState(null);

  return (
    <Page tone={TONES.routines} title="Routines" back="/track" action={<Button small onClick={() => setForm({})}><Plus className="size-4" />New</Button>}>
      {!data ? <Waiting error={error} /> : data.routines.length ? data.routines.map((routine) => (
        <RoutineCard key={routine.id} routine={routine} day={data.day} onFocus={() => setFocus(routine)} action={<IconButton label={`Change ${routine.name}`} icon={Pencil} onClick={() => setForm({ routine })} />} />
      )) : <Empty>A routine is a short list of steps, like a calm start of the day.</Empty>}
      {data?.routines.length > 0 && (
        <Card>
          <CardTitle>Test a routine</CardTitle>
          <p className="mb-3 text-soft">Go through it from the start to see how it looks. Nothing is saved.</p>
          <div className="flex flex-wrap gap-2">
            {data.routines.map((routine) => <Button key={routine.id} small variant="soft" onClick={() => setTrial(routine)}><Play className="size-4" />Test {routine.name.toLowerCase()}</Button>)}
          </div>
        </Card>
      )}
      {form && <RoutineForm routine={form.routine} onClose={() => setForm(null)} />}
      {focus && <RoutineFocus routine={focus} day={data.day} checkins={data.checkins} onClose={() => setFocus(null)} />}
      {trial && <RoutineFocus routine={trial} day={data.day} checkins={data.checkins} trial onClose={() => setTrial(null)} />}
    </Page>
  );
}
