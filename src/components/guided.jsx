import { useState } from 'react';
import * as api from '../api/index.js';
import { useSave } from '../lib/save.js';
import FocusMode from './focus-mode.jsx';
import { Button, ScalePicker } from './ui.jsx';
import { TONES } from '../lib/tones.js';

/** How much an entry helped: it decides what's suggested next time. */
export function DidItHelp({ entryId, onDone }) {
  const { save, busy } = useSave();
  const [helped, setHelped] = useState(null);
  return (
    <div className="flex w-full max-w-sm flex-col gap-4 text-center">
      <p className="text-xl font-bold">Did it help?</p>
      <div><ScalePicker value={helped} onChange={setHelped} low="Not really" high="A lot" /></div>
      <Button disabled={!helped} busy={busy} onClick={async () => (await save(() => api.post(`guide/${entryId}/uses`, { helped }))) && onDone()}>Save</Button>
    </div>
  );
}

/** Walks through a method step by step, and asks afterwards. */
export default function Guided({ title, steps, entryId, onSaveNew, onClose }) {
  const timed = steps.length > 0 && steps.every(({ seconds }) => seconds);
  return (
    <FocusMode tone={TONES.guide} title={title} steps={steps} autoStart={timed} onClose={onClose}>
      {entryId ? (
        <>
          <DidItHelp entryId={entryId} onDone={onClose} />
          <Button variant="ghost" onClick={onClose}>Skip</Button>
        </>
      ) : (
        <>
          <p className="text-xl font-bold">Did it help?</p>
          <p className="max-w-sm">This one is new. Keep it in your guide book if you'd like it again.</p>
          <Button onClick={onSaveNew}>Save it to my guide book</Button>
          <Button variant="ghost" onClick={onClose}>Not this one</Button>
        </>
      )}
    </FocusMode>
  );
}
