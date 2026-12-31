import { useNavigate } from 'react-router-dom';
import useSWR from 'swr';
import { NotebookText, Sparkles } from 'lucide-react';
import * as api from '../api/index.js';
import { useAuth } from '../contexts/auth.js';
import { weekName, weekToWrite } from '../lib/report.js';
import { useSave } from '../lib/save.js';
import { TONES } from '../lib/tones.js';
import { Button, Card, CardTitle, LinkButton } from './ui.jsx';

/** Has the AI write one: about this week so far, or the last one. */
export function WriteReport({ week, again = false, small = true, onDone }) {
  const { save, busy } = useSave();
  const write = async () => {
    const report = await save(() => api.post('reports', { week }));
    if (report) onDone?.(report);
  };
  const about = week === 'this' ? 'this week so far' : 'last week';
  return (
    <div>
      <Button small={small} variant="soft" busy={busy} onClick={write}>
        {!busy && <Sparkles className="size-4" />}
        {busy ? 'Looking back…' : `${again ? 'Write again' : 'Write'} about ${about}`}
      </Button>
    </div>
  );
}

/** The newest one on Track, in short. */
export function ReportCard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { data } = useSWR('reports');
  if (!data || (!user.aiReady && !data.items.length)) return null;
  const [newest] = data.items;
  return (
    <Card className={TONES.assistant}>
      <CardTitle icon={NotebookText}>Your weekly report</CardTitle>
      {newest ? (
        <>
          <p className="text-sm text-soft">{weekName(newest.week)}</p>
          <p className="mb-3 text-lg font-bold wrap-break-word">{newest.headline}</p>
          <LinkButton small variant="soft" to="/track/report">Read it</LinkButton>
        </>
      ) : (
        <>
          <p className="mb-3 text-soft">Every Monday the AI looks back on your week: what went well, what was harder, and what went together.</p>
          <WriteReport week={weekToWrite()} onDone={() => navigate('/track/report')} />
        </>
      )}
    </Card>
  );
}
