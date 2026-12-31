import { useState } from 'react';
import { Waves } from 'lucide-react';
import QuitLogForm from '../forms/quit-log-form.jsx';
import { Button } from './ui.jsx';
import UrgeMode from './urge-mode.jsx';

/** The two things that can happen: an urge, or it happened. */
export default function LettingGoActions({ quit, small = false }) {
  const [urge, setUrge] = useState(false);
  const [slip, setSlip] = useState(null);
  return (
    <>
      <div className="flex gap-2">
        <Button small={small} className={small ? '' : 'grow'} onClick={() => setUrge(true)}><Waves className="size-4" />I feel an urge</Button>
        <Button small={small} variant={small ? 'ghost' : 'soft'} onClick={() => setSlip({})}>It happened</Button>
      </div>
      {urge && (
        <UrgeMode
          quit={quit}
          onClose={() => setUrge(false)}
          onSlip={(log) => {
            setUrge(false);
            setSlip(log);
          }}
        />
      )}
      {slip && <QuitLogForm quit={quit} log={slip} onClose={() => setSlip(null)} />}
    </>
  );
}
