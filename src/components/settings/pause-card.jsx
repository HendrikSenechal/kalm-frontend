import { PauseCircle } from 'lucide-react';
import * as api from '../../api/index.js';
import FoldCard from '../fold-card.jsx';
import { Button } from '../ui.jsx';
import { today } from '../../lib/dates.js';
import { useSave } from '../../lib/save.js';

export default function PauseCard({ pauses }) {
  const { save, busy } = useSave();
  const day = today();
  const paused = pauses.some(({ from, to }) => day >= from && (!to || day <= to));
  return (
    <FoldCard title="Pause">
      <p className="mb-3 text-sm text-soft">For holidays or rough days: no notifications, and nothing counts as missed.</p>
      <Button small variant={paused ? 'primary' : 'soft'} busy={busy} onClick={() => save(() => (paused ? api.remove('users/me/pause') : api.post('users/me/pause')))}>
        {!paused && <PauseCircle className="size-4" />}
        {paused ? 'End the pause' : 'Take a pause'}
      </Button>
    </FoldCard>
  );
}
