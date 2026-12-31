import FormSheet from '../components/form-sheet.jsx';
import { Button, TextField } from '../components/ui.jsx';
import { shortDay } from '../lib/dates.js';
import { moveMoment } from '../lib/moments.js';
import { useForm, useSave } from '../lib/save.js';
import { TONES } from '../lib/tones.js';

/** Another time for a routine or a meal on one day; the other days stay as they are. */
export default function MomentForm({ moment, onClose }) {
  const { title, day, startTime, usualTime, routineId } = moment;
  const [values, set] = useForm({ startTime });
  const { save, busy } = useSave();
  const submit = async (time) => {
    if (await save(() => moveMoment(moment, time), { done: 'Saved' })) onClose();
  };

  return (
    <FormSheet tone={TONES.plan} title={title} onClose={onClose} onSubmit={() => submit(values.startTime)} busy={busy}>
      <TextField label={`Starts at, on ${shortDay(day)}`} type="time" required value={values.startTime} onChange={set('startTime')} />
      <p className="-mt-3 text-xs text-soft">Only for this day.{usualTime && ` Usually it's at ${usualTime}.`} To change it for every day, go to your {routineId ? 'routines' : 'settings'}.</p>
      {startTime !== usualTime && <Button variant="soft" disabled={busy} onClick={() => submit(null)}>Back to the usual time</Button>}
    </FormSheet>
  );
}
