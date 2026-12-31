import { Plus, X } from 'lucide-react';
import * as api from '../api/index.js';
import FormSheet from '../components/form-sheet.jsx';
import { Button, Choice, Group, IconButton, NoteField, Tags, TextField } from '../components/ui.jsx';
import { FEELINGS, GUIDE_SOURCES, GUIDE_TYPES } from '../lib/options.js';
import { toNumber, useForm, useSave } from '../lib/save.js';
import { TONES } from '../lib/tones.js';

const TAGS = [...FEELINGS.slice(5), 'can\'t sleep', 'low energy'];

/**
 * A guide book entry: new, a proposal to check (without an id) or one to
 * change. `onSaved` gets the id.
 */
export default function GuideForm({ entry, onClose, onSaved, onDeleted }) {
  const [values, set] = useForm({
    type: entry?.type ?? 'method',
    title: entry?.title ?? '',
    body: entry?.body ?? '',
    steps: entry?.steps ?? [],
    tags: entry?.tags ?? [],
    source: entry?.source ?? 'me',
    sourceUrl: entry?.sourceUrl ?? '',
  });
  const { save, busy } = useSave();

  const setStep = (index, change) => set('steps')(values.steps.map((step, n) => (n === index ? { ...step, ...change } : step)));

  const submit = async () => {
    const body = {
      ...values,
      steps: values.steps.filter(({ text }) => text.trim()).map(({ text, seconds }) => ({ text, seconds: toNumber(seconds) })),
      sourceUrl: values.source === 'website' && values.sourceUrl ? values.sourceUrl : null,
    };
    const saved = await save(() => (entry?.id ? api.put(`guide/${entry.id}`, body) : api.post('guide', body)), { done: 'Saved' });
    if (saved) {
      onSaved?.(entry?.id ?? saved.id);
      onClose();
    }
  };

  return (
    <FormSheet
      tone={TONES.guide}
      title={entry?.id ? 'Change entry' : entry ? 'Check and save' : 'Add to your guide book'}
      onClose={onClose}
      onSubmit={submit}
      onDelete={entry?.id && (async () => {
        if (await save(() => api.remove(`guide/${entry.id}`), { refresh: false, done: 'Deleted' })) onDeleted();
      })}
      deleteMessage={`Delete "${entry?.title}" from your guide book?`}
      busy={busy}
    >
      <Choice options={GUIDE_TYPES} value={values.type} onChange={set('type')} />
      <TextField label={values.type === 'trigger' ? 'What sets it off?' : 'Title'} required maxLength={150} value={values.title} onChange={set('title')} />
      <NoteField label="Description" maxLength={10000} rows={4} value={values.body} onChange={set('body')} />
      <Group label={values.type === 'trigger' ? 'What I do then' : 'Steps'} hint={values.steps.length > 0 ? 'Give a step seconds, and it gets a timer when you\'re walked through it.' : undefined}>
        <ol className="flex flex-col gap-2">
          {values.steps.map((step, index) => (
            <li key={index} className="flex items-center gap-2">
              <input aria-label={`Step ${index + 1}`} className="input" maxLength={500} value={step.text} onChange={(e) => setStep(index, { text: e.target.value })} />
              <input aria-label={`Seconds for step ${index + 1}`} placeholder="sec" type="number" inputMode="numeric" min={5} max={3600} className="input max-w-20" value={step.seconds ?? ''} onChange={(e) => setStep(index, { seconds: e.target.value })} />
              <IconButton label={`Remove step ${index + 1}`} icon={X} className="-mx-2" onClick={() => set('steps')(values.steps.filter((_STEP, n) => n !== index))} />
            </li>
          ))}
        </ol>
        <Button small variant="soft" className="mt-2" disabled={values.steps.length >= 30} onClick={() => set('steps')([...values.steps, { text: '', seconds: '' }])}>
          <Plus className="size-4" />
          Add a step
        </Button>
      </Group>
      <Group label="It helps when I feel"><Tags options={TAGS} value={values.tags} onChange={set('tags')} addable="Something else" /></Group>
      <Group label="Where it comes from"><Choice options={GUIDE_SOURCES} value={values.source} onChange={set('source')} /></Group>
      {values.source === 'website' && <TextField label="Address" type="url" maxLength={500} value={values.sourceUrl} onChange={set('sourceUrl')} />}
    </FormSheet>
  );
}
