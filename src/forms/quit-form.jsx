import * as api from '../api/index.js';
import DoctorNote from '../components/doctor-note.jsx';
import FormSheet from '../components/form-sheet.jsx';
import { DateField } from '../components/day-picker.jsx';
import { NoteField, Switch, TextField } from '../components/ui.jsx';
import { today } from '../lib/dates.js';
import { needsDoctor } from '../lib/letting-go.js';
import { useForm, useSave } from '../lib/save.js';
import { TONES } from '../lib/tones.js';

export default function QuitForm({ quit, onClose, onDeleted }) {
  const [values, set] = useForm({
    name: quit?.name ?? '',
    startDay: quit?.startDay ?? today(),
    reason: quit?.reason ?? '',
    plan: quit?.plan ?? '',
    onToday: quit?.onToday ?? true,
    archived: quit?.archived ?? false,
  });
  const { save, busy } = useSave();

  const submit = async () => {
    if (await save(() => (quit ? api.put(`quits/${quit.id}`, values) : api.post('quits', values)), { done: 'Saved' })) onClose();
  };

  return (
    <FormSheet
      tone={TONES.lettingGo}
      title={quit ? 'Change' : 'What do you want to let go of?'}
      onClose={onClose}
      onSubmit={submit}
      onDelete={quit && (async () => {
        if (await save(() => api.remove(`quits/${quit.id}`), { refresh: false, done: 'Deleted' })) onDeleted();
      })}
      deleteMessage={`Delete ${quit?.name} and everything you logged for it?`}
      busy={busy}
    >
      <TextField label="Name" hint="Any word you like. It's what shows on your screen." required maxLength={100} value={values.name} onChange={set('name')} />
      {needsDoctor(values.name) && <DoctorNote />}
      <DateField label="Free since" required max={today()} value={values.startDay} onChange={set('startDay')} />
      <NoteField label="Why do you want this?" rows={2} maxLength={1000} placeholder="You'll see this when an urge comes up" value={values.reason} onChange={set('reason')} />
      <NoteField label="What will you do instead?" rows={2} maxLength={1000} placeholder="Go for a walk, call someone…" value={values.plan} onChange={set('plan')} />
      <Switch label="Show on Today" checked={values.onToday} onChange={set('onToday')} />
      {quit && <Switch label="Archived" checked={values.archived} onChange={set('archived')} />}
    </FormSheet>
  );
}
