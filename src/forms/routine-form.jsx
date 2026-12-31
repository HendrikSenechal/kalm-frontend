import { MessageCircleHeart, Moon, Mountain, NotebookPen, Plus, X } from 'lucide-react';
import * as api from '../api/index.js';
import DragList from '../components/drag-list.jsx';
import FormSheet from '../components/form-sheet.jsx';
import { Button, Choice, Group, IconButton, TextField } from '../components/ui.jsx';
import { TIMES_OF_DAY } from '../lib/options.js';
import { AFFIRMATIONS_STEP, GOAL_STEP, JOURNAL_STEP, SLEEP_STEP, totalTime } from '../lib/routine.js';
import { toNumber, useForm, useSave } from '../lib/save.js';
import { showWarning } from '../lib/toast.js';
import { TONES } from '../lib/tones.js';

// Yours to move, not to change or remove
const FIXED = {
  [SLEEP_STEP]: { moments: ['morning'], icon: Moon, about: 'Always part of your morning' },
  [AFFIRMATIONS_STEP]: { moments: ['morning'], icon: MessageCircleHeart, about: 'Always part of your morning' },
  [GOAL_STEP]: { moments: ['morning'], icon: Mountain, about: 'You write it in Settings' },
  [JOURNAL_STEP]: { moments: ['morning', 'evening'], icon: NotebookPen, about: 'Always part of your morning and evening' },
};

function FixedStep({ name, icon: Icon, about }) {
  return (
    <p className="mr-10 flex min-h-11 grow items-center gap-3 rounded-xl bg-accent-soft px-3">
      <Icon className="size-5 shrink-0 text-accent-ink" />
      <span><span className="block font-bold">{name}</span><span className="block text-xs text-soft">{about}</span></span>
    </p>
  );
}

const newStep = () => ({ id: crypto.randomUUID(), name: '', minutes: '' });

export default function RoutineForm({ routine, onClose }) {
  const [values, set] = useForm({
    name: routine?.name ?? '',
    timeOfDay: routine?.timeOfDay ?? 'morning',
    startTime: routine?.startTime ?? '',
    steps: routine?.steps ?? [newStep()],
  });
  const { save, busy } = useSave();

  // A fixed one is only in a routine of its own moments
  const shown = values.steps.filter(({ id }) => !FIXED[id] || FIXED[id].moments.includes(values.timeOfDay));

  const setStep = (id, change) => set('steps')(values.steps.map((step) => (step.id === id ? { ...step, ...change } : step)));

  const submit = async () => {
    const steps = shown.filter(({ name }) => name.trim()).map(({ id, name, minutes }) => ({ id, name, minutes: toNumber(minutes) }));
    if (!steps.some(({ id }) => !FIXED[id])) {
      showWarning('Add at least one step.');
      return;
    }
    const body = { ...values, steps, startTime: values.startTime || null };
    if (await save(() => (routine ? api.put(`routines/${routine.id}`, body) : api.post('routines', body)), { done: 'Saved' })) onClose();
  };

  return (
    <FormSheet
      tone={TONES.routines}
      title={routine ? 'Change routine' : 'New routine'}
      onClose={onClose}
      onSubmit={submit}
      onDelete={routine && (async () => (await save(() => api.remove(`routines/${routine.id}`), { done: 'Deleted' })) && onClose())}
      deleteMessage={`Delete "${routine?.name}" and its history?`}
      busy={busy}
      summary={<><span className="text-soft">Total</span> <strong>{totalTime(shown)}</strong></>}
    >
      <TextField label="Name" required maxLength={100} value={values.name} onChange={set('name')} />
      <Group label="When"><Choice options={TIMES_OF_DAY} value={values.timeOfDay} onChange={set('timeOfDay')} /></Group>
      <TextField label="Usually starts at" type="time" value={values.startTime} onChange={set('startTime')} />
      <Group label="Steps, with minutes if you like">
        <DragList items={shown} nameOf={({ name }) => name} onChange={set('steps')}>
          {(step, index) => (FIXED[step.id] ? <FixedStep name={step.name} {...FIXED[step.id]} /> : (
            <>
              <input aria-label={`Step ${index + 1}`} className="input" maxLength={100} value={step.name} onChange={(e) => setStep(step.id, { name: e.target.value })} />
              <input aria-label={`Minutes for step ${index + 1}`} placeholder="min" type="number" inputMode="numeric" min={1} max={180} className="input ml-2 max-w-17" value={step.minutes ?? ''} onChange={(e) => setStep(step.id, { minutes: e.target.value })} />
              <IconButton label={`Remove step ${index + 1}`} icon={X} className="-mr-3 -ml-1" onClick={() => set('steps')(values.steps.filter(({ id }) => id !== step.id))} />
            </>
          ))}
        </DragList>
        <Button small variant="soft" className="mt-2" disabled={values.steps.length >= 30} onClick={() => set('steps')([...values.steps, newStep()])}>
          <Plus className="size-4" />
          Add a step
        </Button>
      </Group>
    </FormSheet>
  );
}
