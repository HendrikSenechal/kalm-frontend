import { useState } from 'react';
import * as api from '../api/index.js';
import { currentTime, today } from '../lib/dates.js';
import { TRIGGERS, urgeSteps } from '../lib/letting-go.js';
import { useSave } from '../lib/save.js';
import { TONES } from '../lib/tones.js';
import FocusMode from './focus-mode.jsx';
import { Button, Group, LinkButton, ScalePicker, Tags } from './ui.jsx';

/**
 * An urge: first something to do, only then the questions. Closing it early
 * keeps nothing.
 */
export default function UrgeMode({ quit, onClose, onSlip }) {
  const { save, busy } = useSave();
  // Both as they were when it came up
  const [moment] = useState(() => ({ day: today(), time: currentTime() }));
  const [steps] = useState(() => urgeSteps(quit));
  const [strength, setStrength] = useState(null);
  const [triggers, setTriggers] = useState([]);

  const submit = async () => {
    if (await save(() => api.post(`quits/${quit.id}/logs`, { ...moment, kind: 'urge', strength, triggers }))) onClose();
  };

  return (
    <FocusMode tone={TONES.lettingGo} title="This will pass" steps={steps} onClose={onClose}>
      <div className="flex w-full max-w-sm flex-col gap-6 text-left">
        <p className="text-center text-2xl font-bold">You stayed with it. Well done.</p>
        <Group label="How strong was it?"><ScalePicker value={strength} onChange={setStrength} low="A little" high="Very strong" /></Group>
        <Group label="What was going on?"><Tags options={TRIGGERS} value={triggers} onChange={setTriggers} addable="Something else" /></Group>
        <Button busy={busy} onClick={submit}>Save</Button>
        <div className="flex flex-wrap justify-center gap-1">
          <LinkButton small variant="ghost" to="/assistant">It's still there</LinkButton>
          <Button small variant="ghost" onClick={() => onSlip({ ...moment, triggers })}>It happened anyway</Button>
        </div>
      </div>
    </FocusMode>
  );
}
