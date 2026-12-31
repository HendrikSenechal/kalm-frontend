import * as api from '../api/index.js';
import FormSheet from '../components/form-sheet.jsx';
import { DateField } from '../components/day-picker.jsx';
import { Group, NoteField, ScalePicker, Tags, TextField } from '../components/ui.jsx';
import { currentTime, today } from '../lib/dates.js';
import { TRIGGERS } from '../lib/letting-go.js';
import { useForm, useSave } from '../lib/save.js';
import { TONES } from '../lib/tones.js';

/** A slip, or a change to one or an urge (`log` with an id). */
export default function QuitLogForm({ quit, log, onClose }) {
  const [values, set] = useForm({
    kind: 'slip', day: today(), time: currentTime(), strength: null, triggers: [], note: '', ...log,
  });
  const { save, busy } = useSave();
  const isSlip = values.kind === 'slip';
  const path = `quits/${quit.id}/logs`;

  const submit = async () => {
    const { id, ...body } = values;
    if (await save(() => (id ? api.put(`${path}/${id}`, body) : api.post(path, body)), { done: 'Saved' })) onClose();
  };

  return (
    <FormSheet
      tone={TONES.lettingGo}
      title={isSlip ? 'It happened' : 'An urge'}
      onClose={onClose}
      onSubmit={submit}
      onDelete={log.id && (async () => (await save(() => api.remove(`${path}/${log.id}`), { done: 'Deleted' })) && onClose())}
      deleteMessage="Delete this?"
      busy={busy}
    >
      {isSlip && !log.id && <p>That's okay. One time doesn't undo the days before it. Looking at what came first makes the next time easier.</p>}
      <div className="grid grid-cols-2 gap-3">
        <DateField label="Day" required max={today()} value={values.day} onChange={set('day')} />
        <TextField label="Around" type="time" required value={values.time} onChange={set('time')} />
      </div>
      <Group label="What was going on?"><Tags options={TRIGGERS} value={values.triggers} onChange={set('triggers')} addable="Something else" /></Group>
      {!isSlip && <Group label="How strong was it?"><ScalePicker value={values.strength} onChange={set('strength')} low="A little" high="Very strong" /></Group>}
      <NoteField label={isSlip ? 'What could help next time?' : 'Note'} maxLength={5000} value={values.note} onChange={set('note')} />
    </FormSheet>
  );
}
