import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import useSWR, { useSWRConfig } from 'swr';
import { BookHeart, BookPlus, Check, ExternalLink, ListOrdered, Paperclip, Play, Send, Trash2, X } from 'lucide-react';
import * as api from '../api/index.js';
import ActionCard from '../components/action-card.jsx';
import Guided, { DidItHelp } from '../components/guided.jsx';
import { HelpButton, HelpNumbers } from '../components/help.jsx';
import { Button, IconButton, LinkButton, MicButton, Sheet, Waiting } from '../components/ui.jsx';
import { useAuth } from '../contexts/auth.js';
import { useConfirm } from '../contexts/confirm.js';
import GuideForm from '../forms/guide-form.jsx';
import { prepareFile } from '../lib/image.js';
import { guideType, SCREENS } from '../lib/options.js';
import { useSave } from '../lib/save.js';
import { TONES } from '../lib/tones.js';

// It stays on top. Above it nothing shows through (unless there's a notice
// there), and below it the messages fade away.
const STICKY_HEADER = [
  'sticky top-[max(0.75rem,env(safe-area-inset-top))] z-5 -mx-4 mb-6 bg-paper px-4 md:top-3',
  'before:absolute before:inset-x-0 before:bottom-full before:h-[max(0.75rem,env(safe-area-inset-top))] before:bg-paper in-[main:has(>[role=status])]:before:hidden',
  'after:pointer-events-none after:absolute after:inset-x-0 after:top-full after:h-16 after:bg-linear-to-b after:from-paper after:to-transparent',
].join(' ');

// What it can do in the app, to fill in yourself
// Sent as they are: it plans with everything it knows
const PLANS = ['Plan my day', 'Plan my week', 'Help me get back on track this week'];
const EXAMPLES = ['Tomorrow between 13u and 16u I want to ', 'Remind me to ', 'I slept from 23:30 to 7:30'];
const STARTERS = ['I feel anxious', 'I feel restless', 'I can\'t sleep', 'I feel overwhelmed', 'I feel low'];

/** One thing to do now: described, or walked through. */
function Suggestion({ suggestion, inGuide, onOpen }) {
  const [described, setDescribed] = useState(false);
  const { title, why, steps, sourceUrl, guideId } = suggestion;
  return (
    <li className="rounded-2xl border border-line bg-card p-3">
      <p className="font-bold wrap-break-word">{title}</p>
      <p className="text-sm text-soft">{why}</p>
      {sourceUrl && (
        <a href={sourceUrl} target="_blank" rel="noopener noreferrer" className="mt-1 inline-flex min-h-8 items-center gap-1 text-sm underline">
          New, from {new URL(sourceUrl).hostname.replace(/^www\./, '')}
          <ExternalLink className="size-3.5" />
        </a>
      )}
      {described && steps.length > 0 && <ol className="my-2 list-decimal pl-5">{steps.map(({ text }, index) => <li key={index} className="wrap-break-word">{text}</li>)}</ol>}
      <div className="mt-2 flex flex-wrap gap-2">
        {steps.length > 0 && <Button small variant="soft" onClick={() => onOpen({ guided: suggestion })}><Play className="size-4" />Walk me through it</Button>}
        {steps.length > 0 && !described && <Button small variant="ghost" onClick={() => setDescribed(true)}><ListOrdered className="size-4" />Describe it</Button>}
        {guideId && inGuide && steps.length === 0 && <Link to={`/guide/${guideId}`} className="inline-flex min-h-10 items-center gap-2 rounded-full bg-shade px-4 text-sm font-bold"><BookHeart className="size-4" />Read it</Link>}
        {guideId && inGuide && (described || steps.length === 0) && <Button small variant="ghost" onClick={() => onOpen({ rate: guideId })}>I did this</Button>}
        {!guideId && !inGuide && <Button small variant="ghost" onClick={() => onOpen({ entry: { ...suggestion, type: 'method', body: why, source: 'website' } })}><BookPlus className="size-4" />Save</Button>}
      </div>
    </li>
  );
}

function Message({ message, guide, onOpen }) {
  const { role, content, data } = message;
  // Saved already when it's in the guide book under the same name
  const known = (title) => guide.some((entry) => entry.title.toLowerCase() === title.toLowerCase());

  if (role === 'user') {
    return (
      <li className="ml-10 flex flex-col items-end gap-1 self-end">
        {data.attachment && <span className="flex max-w-full items-center gap-1 text-xs text-soft"><Paperclip className="size-3 shrink-0" /><span className="truncate">{data.attachment}</span></span>}
        {content && <p className="max-w-full rounded-3xl rounded-br-lg bg-accent-soft px-4 py-2.5 whitespace-pre-wrap wrap-break-word">{content}</p>}
      </li>
    );
  }
  return (
    <li className="mr-6 flex flex-col gap-2">
      <p className="self-start rounded-3xl rounded-bl-lg border border-line bg-card px-4 py-2.5 whitespace-pre-wrap wrap-break-word">{content}</p>
      {data.crisis && <HelpNumbers />}
      {data.actions?.length > 0 && <ul className="flex flex-col gap-2">{data.actions.map((action, index) => <ActionCard key={index} action={action} messageId={message.id} index={index} />)}</ul>}
      {SCREENS[data.goTo] && <LinkButton small variant="soft" className="self-start" to={data.goTo}>Go to {SCREENS[data.goTo]}</LinkButton>}
      {data.suggestions?.length > 0 && (
        <ul className="flex flex-col gap-2">
          {data.suggestions.map((suggestion, index) => (
            <Suggestion key={index} suggestion={suggestion} inGuide={suggestion.guideId ? guide.some(({ id }) => id === suggestion.guideId) : known(suggestion.title)} onOpen={onOpen} />
          ))}
        </ul>
      )}
      {data.proposals?.map((proposal, index) => (
        <div key={index} className="rounded-2xl border border-line bg-card p-3">
          <p className="text-xs text-soft">For your guide book: {guideType(proposal.type).label.toLowerCase()}</p>
          <p className="font-bold wrap-break-word">{proposal.title}</p>
          {known(proposal.title)
            ? <p className="mt-1 flex items-center gap-1 text-sm text-soft"><Check className="size-4" />In your guide book</p>
            : <Button small variant="soft" className="mt-2" onClick={() => onOpen({ entry: proposal })}><BookPlus className="size-4" />Check and save</Button>}
        </div>
      ))}
    </li>
  );
}

export default function Assistant() {
  const { user } = useAuth();
  const confirm = useConfirm();
  const { mutate } = useSWRConfig();
  const { data, error } = useSWR('assistant/messages', { revalidateOnFocus: false });
  const { data: guide } = useSWR('guide');
  const { save, busy } = useSave();
  const [text, setText] = useState('');
  const [file, setFile] = useState(null);
  // What you just sent, shown while the answer is on its way
  const [pending, setPending] = useState(null);
  const [open, setOpen] = useState(null);
  const input = useRef(null);
  const count = data?.items.length;
  // It puts more under the answers, so the page gets longer
  const isComplete = Boolean(guide);

  useEffect(() => {
    // All the way down: the message box floats above the last bit of the page
    window.scrollTo(0, document.documentElement.scrollHeight);
  }, [count, pending, isComplete]);

  const send = async (words) => {
    const content = words.trim();
    if (busy || (!content && !file)) return;
    setPending({ id: 'pending', role: 'user', content, data: file ? { attachment: file.name } : {} });
    setText('');
    const answer = await save(async () => api.upload('assistant/messages', { text: content, file: file && (await prepareFile(file)) }), { refresh: false });
    if (answer) {
      setFile(null);
      await mutate('assistant/messages', (old) => ({ items: [...(old?.items ?? []), ...answer.items] }), { revalidate: false });
      // It may have changed anything
      if (answer.items.some(({ data: { actions } }) => actions?.length)) mutate((key) => key !== 'assistant/messages');
    } else {
      setText(content);
    }
    setPending(null);
  };

  const write = (words) => {
    setText(words);
    input.current.focus();
  };

  const clear = async () => {
    if (await confirm({ message: 'Delete the whole conversation? Your guide book stays.', confirmLabel: 'Delete' })) save(() => api.remove('assistant/messages'), { done: 'Deleted' });
  };

  if (!data) return <Waiting error={error} />;

  return (
    <div className={`${TONES.assistant} flex min-h-[calc(100dvh-7.5rem-env(safe-area-inset-bottom))] flex-col gap-4 md:min-h-[calc(100dvh-4rem)]`}>
      <header className={`${STICKY_HEADER} flex min-h-12 items-center gap-1`}>
        <h1 className="grow text-2xl font-bold">Assistant</h1>
        <HelpButton />
        {count > 0 && <IconButton label="Delete the conversation" icon={Trash2} onClick={clear} />}
      </header>

      {count === 0 && !pending && (
        <div className="flex flex-col gap-4">
          <p>Hi {user.name}. Tell me how you feel, and we'll see what helped before. You can also give me something for your guide book{user.aiReady ? ', and ask me to plan, log or change anything in the app' : ', or have me plan something: name a day and a time'}.</p>
          <div className="flex flex-wrap gap-2">{STARTERS.map((starter) => <Button key={starter} small variant="soft" onClick={() => send(starter)}>{starter}</Button>)}</div>
          {user.aiReady && <div className="flex flex-wrap gap-2">{PLANS.map((plan) => <Button key={plan} small variant="soft" onClick={() => send(plan)}>{plan}</Button>)}</div>}
          <div className="flex flex-wrap gap-2">{EXAMPLES.slice(0, user.aiReady ? 3 : 1).map((example) => <Button key={example} small variant="ghost" onClick={() => write(example)}>“{example.trim()}{example.endsWith(' ') ? '…' : ''}”</Button>)}</div>
          {!user.aiReady && <p className="text-sm text-soft">Without an AI key I only look things up in your guide book, by the feelings you name, and plan simple sentences like the one above.</p>}
          <p className="text-sm text-soft">I'm not a therapist. For what's bigger, there are people.</p>
        </div>
      )}

      <ul aria-live="polite" className="flex grow flex-col justify-end gap-4">
        {[...data.items, ...(pending ? [pending] : [])].map((message) => (
          <Message key={message.id} message={message} guide={guide?.items ?? []} onOpen={setOpen} />
        ))}
        {pending && <li className="animate-pulse text-sm text-soft">Thinking…</li>}
      </ul>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          send(text);
        }}
        className="sticky bottom-[calc(4.5rem+env(safe-area-inset-bottom))] rounded-3xl border border-line bg-card p-1.5 shadow-sm md:bottom-4"
      >
        {file && (
          <p className="flex items-center gap-1 pl-3 text-sm text-soft">
            <Paperclip className="size-4 shrink-0" />
            <span className="min-w-0 truncate">{file.name}</span>
            <IconButton label="Remove the file" icon={X} onClick={() => setFile(null)} />
          </p>
        )}
        <div className="flex items-end">
          {user.aiReady && (
            <label title="Add a photo or file" className="flex size-11 shrink-0 items-center justify-center rounded-full text-soft focus-within:outline-2 focus-within:outline-accent-ink hover:bg-shade hover:text-ink">
              <Paperclip className="size-5" />
              <span className="sr-only">Add a photo or file</span>
              <input
                type="file"
                accept="image/*,application/pdf,text/plain,.md"
                className="sr-only"
                onChange={(e) => {
                  setFile(e.target.files[0] ?? null);
                  // So the same file can be chosen again
                  e.target.value = '';
                }}
              />
            </label>
          )}
          <textarea
            ref={input}
            aria-label="Your message"
            placeholder="How can I help?"
            rows={1}
            maxLength={10000}
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => {
              // On a phone, Enter is a new line and the button sends
              if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing && window.matchMedia('(pointer: fine)').matches) {
                e.preventDefault();
                send(text);
              }
            }}
            className="field-sizing-content max-h-40 min-h-11 min-w-0 grow resize-none bg-transparent px-3 py-2.5 focus:outline-none"
          />
          <MicButton onText={(words) => setText((old) => `${old} ${words}`.trim())} />
          <button type="submit" aria-label="Send" disabled={busy || (!text.trim() && !file)} className="flex size-11 shrink-0 items-center justify-center rounded-full bg-accent text-on-accent transition disabled:opacity-40"><Send className="size-5" /></button>
        </div>
      </form>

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
