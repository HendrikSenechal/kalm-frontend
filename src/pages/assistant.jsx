import { useEffect, useRef, useState } from 'react';
import useSWR from 'swr';
import { Trash2 } from 'lucide-react';
import Message from '../components/assistant/message.jsx';
import MessageBox from '../components/assistant/message-box.jsx';
import Start from '../components/assistant/start.jsx';
import Guided, { DidItHelp } from '../components/guided.jsx';
import { HelpButton } from '../components/help.jsx';
import { IconButton, Sheet, Waiting } from '../components/ui.jsx';
import { useAuth } from '../contexts/auth.js';
import GuideForm from '../forms/guide-form.jsx';
import { useChat } from '../lib/chat.js';
import { TONES } from '../lib/tones.js';

// It stays on top. Above it nothing shows through (unless there's a notice
// there), and below it the messages fade away.
const STICKY_HEADER = [
  'sticky top-[max(0.75rem,env(safe-area-inset-top))] z-5 -mx-4 mb-6 bg-paper px-4 md:top-3',
  'before:absolute before:inset-x-0 before:bottom-full before:h-[max(0.75rem,env(safe-area-inset-top))] before:bg-paper in-[main:has(>[role=status])]:before:hidden',
  'after:pointer-events-none after:absolute after:inset-x-0 after:top-full after:h-16 after:bg-linear-to-b after:from-paper after:to-transparent',
].join(' ');

export default function Assistant() {
  const { user } = useAuth();
  const { data, error, pending, text, file, busy, setText, setFile, send, clear } = useChat();
  const { data: guide } = useSWR('guide');
  const [open, setOpen] = useState(null);
  const input = useRef(null);
  const count = data?.items.length;
  // It puts more under the answers, so the page gets longer
  const isComplete = Boolean(guide);

  useEffect(() => {
    // All the way down: the message box floats above the last bit of the page
    window.scrollTo(0, document.documentElement.scrollHeight);
  }, [count, pending, isComplete]);

  const write = (words) => {
    setText(words);
    input.current.focus();
  };

  if (!data) return <Waiting error={error} />;

  return (
    <div className={`${TONES.assistant} flex min-h-[calc(100dvh-7.5rem-env(safe-area-inset-bottom))] flex-col gap-4 md:min-h-[calc(100dvh-4rem)]`}>
      <header className={`${STICKY_HEADER} flex min-h-12 items-center gap-1`}>
        <h1 className="grow text-2xl font-bold">Assistant</h1>
        <HelpButton />
        {count > 0 && <IconButton label="Delete the conversation" icon={Trash2} onClick={clear} />}
      </header>

      {count === 0 && !pending && <Start user={user} onSend={send} onWrite={write} />}

      <ul aria-live="polite" className="flex grow flex-col justify-end gap-4">
        {[...data.items, ...(pending ? [pending] : [])].map((message) => (
          <Message key={message.id} message={message} guide={guide?.items ?? []} onOpen={setOpen} />
        ))}
        {pending && <li className="animate-pulse text-sm text-soft">Thinking…</li>}
      </ul>

      <MessageBox ref={input} text={text} file={file} busy={busy} canAddFile={user.aiReady} onText={setText} onFile={setFile} onSend={send} />

      {open?.guided && (
        <Guided
          title={open.guided.title}
          steps={open.guided.steps}
          entryId={guide?.items.some(({ id }) => id === open.guided.guideId) ? open.guided.guideId : null}
          onSaveNew={() => setOpen({ entry: { ...open.guided, type: 'method', body: open.guided.why, source: 'website' } })}
          onClose={() => setOpen(null)}
        />
      )}
      {open?.rate && <Sheet title="Good that you tried" onClose={() => setOpen(null)}><div className="flex justify-center pb-4"><DidItHelp entryId={open.rate} onDone={() => setOpen(null)} /></div></Sheet>}
      {open?.entry && <GuideForm entry={{ ...open.entry, id: undefined }} onClose={() => setOpen(null)} />}
    </div>
  );
}
