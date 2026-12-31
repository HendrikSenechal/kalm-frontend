import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import useSWR from 'swr';
import { ExternalLink, Pencil, Play } from 'lucide-react';
import Guided, { DidItHelp } from '../components/guided.jsx';
import { Button, Card, CardTitle, Empty, IconButton, Page, Sheet, Waiting } from '../components/ui.jsx';
import GuideForm from '../forms/guide-form.jsx';
import { relativeDay } from '../lib/dates.js';
import { GUIDE_SOURCES, guideType } from '../lib/options.js';
import { TONES } from '../lib/tones.js';

export default function GuideEntry() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data, error } = useSWR('guide');
  const [open, setOpen] = useState(null);
  const entry = data?.items.find((row) => row.id === Number(id));
  const close = () => setOpen(null);

  if (!data) return <Waiting error={error} />;
  if (!entry) return <Page tone={TONES.guide} title="Guide book" back="/guide"><Empty>This entry isn't here any more.</Empty></Page>;

  const { type, title, body, steps, tags, source, sourceUrl, helped, uses, log } = entry;

  return (
    <Page tone={TONES.guide} title={title} back="/guide" action={<IconButton label="Change" icon={Pencil} onClick={() => setOpen('edit')} />}>
      <Card className="flex flex-col gap-4">
        <p className="text-sm text-soft">{guideType(type).label}{tags.length > 0 && ` for ${tags.join(', ')}`}</p>
        {body && <p className="whitespace-pre-wrap wrap-break-word">{body}</p>}
        {steps.length > 0 && (
          <ol className="flex flex-col gap-2">
            {steps.map(({ text, seconds }, index) => (
              <li key={index} className="flex gap-3">
                <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-accent-soft text-sm font-bold">{index + 1}</span>
                <span className="min-w-0 pt-0.5 wrap-break-word">{text}{seconds && <span className="text-soft"> ({seconds < 120 ? `${seconds} sec` : `${Math.round(seconds / 60)} min`})</span>}</span>
              </li>
            ))}
          </ol>
        )}
        <div className="flex flex-wrap gap-2">
          {steps.length > 0 && <Button onClick={() => setOpen('guided')}><Play className="size-5" />Walk me through it</Button>}
          {type !== 'insight' && <Button variant="soft" onClick={() => setOpen('rate')}>I did this</Button>}
        </div>
        <p className="text-xs text-soft">
          From: {GUIDE_SOURCES.find(({ value }) => value === source)?.label.toLowerCase()}
          {sourceUrl && <a href={sourceUrl} target="_blank" rel="noopener noreferrer" className="ml-2 inline-flex items-center gap-1 underline">Open<ExternalLink className="size-3" /></a>}
        </p>
      </Card>
      {uses > 0 && (
        <Card>
          <CardTitle>Helped {helped.toFixed(1)} out of 5</CardTitle>
          <ul className="flex flex-col gap-1 text-sm">
            {log.map(({ day, feeling, helped: rating }, index) => <li key={index} className="flex justify-between gap-3"><span className="text-soft">{relativeDay(day)}{feeling && `, ${feeling}`}</span><span>{rating}/5</span></li>)}
          </ul>
        </Card>
      )}
      {open === 'edit' && <GuideForm entry={entry} onClose={close} onDeleted={() => navigate('/guide')} />}
      {open === 'guided' && <Guided title={title} steps={steps} entryId={entry.id} onClose={close} />}
      {open === 'rate' && <Sheet title={title} onClose={close}><div className="flex justify-center pb-4"><DidItHelp entryId={entry.id} onDone={close} /></div></Sheet>}
    </Page>
  );
}
