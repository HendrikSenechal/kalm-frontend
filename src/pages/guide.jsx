import { useState } from 'react';
import { Link } from 'react-router-dom';
import useSWR from 'swr';
import { FileUp, Pencil, Plus } from 'lucide-react';
import * as api from '../api/index.js';
import { Badge, Button, Card, Choice, Empty, Field, MicButton, Page, Sheet, Waiting } from '../components/ui.jsx';
import { useAuth } from '../contexts/auth.js';
import GuideForm from '../forms/guide-form.jsx';
import { prepareFile } from '../lib/image.js';
import { GUIDE_TYPES, guideType } from '../lib/options.js';
import { useSave } from '../lib/save.js';
import { TONES } from '../lib/tones.js';

/** Text, a photo or a file, turned into entries to check one by one. */
function ImportSheet({ onClose }) {
  const [text, setText] = useState('');
  const [file, setFile] = useState(null);
  const [found, setFound] = useState(null);
  const [open, setOpen] = useState(null);
  const { save, busy } = useSave();

  const read = async () => {
    const answer = await save(async () => api.upload('assistant/proposals', { text, file: file && (await prepareFile(file)) }), { refresh: false });
    if (answer) setFound(answer.items);
  };

  if (open !== null) {
    return (
      <GuideForm
        entry={found[open]}
        onSaved={() => {
          const left = found.filter((_ENTRY, index) => index !== open);
          setFound(left);
          if (!left.length) onClose();
        }}
        onClose={() => setOpen(null)}
      />
    );
  }

  return (
    <Sheet title="From text, a photo or a file" onClose={onClose}>
      {found ? (
        <div className="flex flex-col gap-3">
          <p>Check what I made of it. Nothing is saved until you do.</p>
          {found.map((entry, index) => (
            <Card key={index} className="flex items-center gap-3">
              <span className="min-w-0 grow">
                <span className="block text-xs text-soft">{guideType(entry.type).label}</span>
                <span className="block font-bold wrap-break-word">{entry.title}</span>
              </span>
              <Button small variant="soft" onClick={() => setOpen(index)}>Check</Button>
            </Card>
          ))}
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          <Field label="Paste, type or say it">
            {(id) => (
              <>
                <textarea id={id} rows={6} maxLength={10000} className="input block" value={text} onChange={(e) => setText(e.target.value)} />
                <MicButton withLabel onText={(words) => setText((old) => `${old} ${words}`.trim())} />
              </>
            )}
          </Field>
          <label className="flex min-h-14 items-center gap-3 rounded-2xl border border-dashed border-line px-4 focus-within:outline-2 focus-within:outline-accent-ink">
            <FileUp className="size-5 shrink-0 text-accent-ink" />
            <span className="min-w-0 truncate">{file ? file.name : 'Or choose a photo, PDF or text file'}</span>
            <input type="file" accept="image/*,application/pdf,text/plain,.md" className="sr-only" onChange={(e) => setFile(e.target.files[0] ?? null)} />
          </label>
          <Button busy={busy} disabled={!text.trim() && !file} onClick={read}>{busy ? 'Reading…' : 'Read it'}</Button>
        </div>
      )}
    </Sheet>
  );
}

export default function Guide() {
  const { user } = useAuth();
  const { data, error } = useSWR('guide');
  const [type, setType] = useState(null);
  const [search, setSearch] = useState('');
  const [adding, setAdding] = useState(null);

  const words = search.toLowerCase().split(/\s+/).filter(Boolean);
  const entries = (data?.items ?? [])
    .filter((entry) => !type || entry.type === type)
    .filter(({ title, body, tags }) => words.every((word) => `${title} ${body ?? ''} ${tags.join(' ')}`.toLowerCase().includes(word)))
    // What helps most first; not tried yet in the middle
    .sort((a, b) => (b.helped ?? 3) - (a.helped ?? 3));

  return (
    <Page tone={TONES.guide} title="Guide book" action={<Button small onClick={() => setAdding(user.aiReady ? 'choose' : 'write')}><Plus className="size-4" />Add</Button>}>
      {!data ? <Waiting error={error} /> : (
        <>
          <input type="search" aria-label="Search your guide book" placeholder="Search, or how you feel" className="input" value={search} onChange={(e) => setSearch(e.target.value)} />
          <Choice clearable options={GUIDE_TYPES.map(({ value, plural }) => ({ value, label: plural }))} value={type} onChange={setType} />
          {entries.length ? (
            <ul className="flex flex-col gap-3">
              {entries.map(({ id, type: kind, title, tags, helped, uses }) => {
                return (
                  <li key={id}>
                    <Card as={Link} to={`/guide/${id}`} className="flex items-start gap-4 transition hover:bg-shade">
                      <Badge icon={guideType(kind).icon} quiet />
                      <span className="min-w-0 grow">
                        <span className="block font-bold wrap-break-word">{title}</span>
                        <span className="block text-sm text-soft">{tags.join(', ')}</span>
                      </span>
                      {uses > 0 && <span className="shrink-0 text-sm text-soft">helps {helped.toFixed(1)}/5</span>}
                    </Card>
                  </li>
                );
              })}
            </ul>
          ) : <Empty>{data.items.length ? 'Nothing found.' : 'What helps you when it\'s hard? Write down one thing, however small.'}</Empty>}
        </>
      )}
      {adding === 'choose' && (
        <Sheet title="Add to your guide book" onClose={() => setAdding(null)}>
          <div className="flex flex-col gap-3 pb-3">
            <Button variant="soft" onClick={() => setAdding('import')}><FileUp className="size-5" />From text, a photo or a file</Button>
            <Button variant="soft" onClick={() => setAdding('write')}><Pencil className="size-5" />Write it myself</Button>
          </div>
        </Sheet>
      )}
      {adding === 'import' && <ImportSheet onClose={() => setAdding(null)} />}
      {adding === 'write' && <GuideForm onClose={() => setAdding(null)} />}
    </Page>
  );
}
