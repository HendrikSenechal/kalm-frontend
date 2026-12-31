import { useState } from 'react';
import { ArrowDown, ArrowUp, Plus, X } from 'lucide-react';
import * as api from '../api/index.js';
import { useSave } from '../lib/save.js';
import { TONES } from '../lib/tones.js';
import FormSheet from './form-sheet.jsx';
import { Button, IconButton } from './ui.jsx';

const MOST = 12;

/** The areas of your life, in the order they matter to you. */
export default function AreasSheet({ areas: saved, onClose }) {
  const [areas, setAreas] = useState(saved);
  const { save, busy } = useSave();

  const move = (index, by) => {
    const next = [...areas];
    [next[index], next[index + by]] = [next[index + by], next[index]];
    setAreas(next);
  };
  const submit = async () => {
    const done = await save(async () => {
      const { settings } = await api.get('users/me');
      return api.put('users/me/settings', { ...settings, areas: areas.filter(({ name }) => name.trim()) });
    }, { done: 'Saved' });
    if (done) onClose();
  };

  return (
    <FormSheet tone={TONES.todo} title="What comes first" onClose={onClose} onSubmit={submit} busy={busy}>
      <p className="text-sm text-soft">Your to-dos and goals follow this order: what's on top matters most.</p>
      <ol className="flex flex-col gap-2">
        {areas.map(({ id, name }, index) => (
          <li key={id} className="flex items-center gap-1">
            <span className="w-5 shrink-0 text-center font-bold text-accent-ink tabular-nums">{index + 1}</span>
            <input aria-label={`Area ${index + 1}`} maxLength={50} className="input min-w-0" value={name} onChange={(e) => setAreas(areas.map((area) => (area.id === id ? { ...area, name: e.target.value } : area)))} />
            <IconButton label={`Move ${name} up`} icon={ArrowUp} className="-mr-3" disabled={index === 0} onClick={() => move(index, -1)} />
            <IconButton label={`Move ${name} down`} icon={ArrowDown} className="-mr-3" disabled={index === areas.length - 1} onClick={() => move(index, 1)} />
            <IconButton label={`Remove ${name}`} icon={X} onClick={() => setAreas(areas.filter((area) => area.id !== id))} />
          </li>
        ))}
      </ol>
      {areas.length < MOST && <Button small variant="soft" className="self-start" onClick={() => setAreas([...areas, { id: crypto.randomUUID(), name: '' }])}><Plus className="size-4" />Add an area</Button>}
      <p className="text-xs text-soft">Remove one, and what's in it stays, without an area.</p>
    </FormSheet>
  );
}
