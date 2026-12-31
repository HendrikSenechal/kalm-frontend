import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';
import { Bell, Check, CircleAlert, TriangleAlert, X } from 'lucide-react';
import { closeToast, getToasts, subscribeToToasts } from '../lib/toast.js';
import { TONES } from '../lib/tones.js';

const LOOKS = {
  done: { icon: Check, tone: 'tone-green' },
  warning: { icon: CircleAlert, tone: 'tone-yellow' },
  error: { icon: TriangleAlert, tone: 'tone-salmon' },
  notice: { icon: Bell, tone: TONES.assistant },
};

// Only what's inside an open form or question can be clicked, so the cards go in
// there as long as it's open
const subscribeToDialogs = (listener) => {
  const observer = new MutationObserver(listener);
  observer.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['open'] });
  return () => observer.disconnect();
};
const getPlace = () => [...document.querySelectorAll('dialog[open]')].at(-1) ?? document.body;

function Toast({ toast, onOpen }) {
  const { id, kind, title, text, path, ms } = toast;
  const { icon: Icon, tone } = LOOKS[kind];
  // Not gone while you're reading it with the mouse on it
  const [held, setHeld] = useState(false);
  useEffect(() => {
    if (held) return undefined;
    const timer = setTimeout(() => closeToast(id), ms);
    return () => clearTimeout(timer);
  }, [held, id, ms]);

  const words = (
    <>
      <span className="block font-bold wrap-break-word">{title}</span>
      {text && <span className="line-clamp-3 text-soft wrap-break-word">{text}</span>}
    </>
  );
  return (
    <li
      role={['warning', 'error'].includes(kind) ? 'alert' : 'status'}
      onPointerEnter={() => setHeld(true)}
      onPointerLeave={() => setHeld(false)}
      className={`${tone} pointer-events-auto flex max-w-full animate-rise items-center gap-2.5 rounded-2xl border border-line bg-card py-1.5 pr-1 pl-2.5 text-sm text-ink shadow-xl`}
    >
      <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-accent text-white"><Icon className="size-4" strokeWidth={2.5} /></span>
      {path ? (
        <button
          type="button"
          onClick={() => {
            closeToast(id);
            onOpen(path);
          }}
          className="min-w-0 grow text-left"
        >
          {words}
        </button>
      ) : <span className="min-w-0 grow">{words}</span>}
      <button type="button" aria-label="Close" onClick={() => closeToast(id)} className="flex size-8 shrink-0 items-center justify-center rounded-full text-soft transition hover:bg-shade hover:text-ink"><X className="size-4" /></button>
    </li>
  );
}

function ToastList({ toasts, onOpen }) {
  const place = useSyncExternalStore(subscribeToDialogs, getPlace);
  const ref = useRef(null);
  const newest = toasts.at(-1).id;

  // A popover, opened again for each new one: only so it's above an open form
  useEffect(() => {
    const list = ref.current;
    if (list.matches(':popover-open')) list.hidePopover();
    list.showPopover();
  }, [newest, place]);

  return createPortal(
    <ul
      ref={ref}
      popover="manual"
      aria-label="Messages"
      className="pointer-events-none fixed inset-auto right-3 bottom-[calc(4.75rem+env(safe-area-inset-bottom))] m-0 w-72 max-w-[calc(100vw-1.5rem)] flex-col items-end gap-2 overflow-visible border-0 bg-transparent p-0 open:flex md:right-4 md:bottom-4"
    >
      {toasts.map((toast) => <Toast key={toast.id} toast={toast} onOpen={onOpen} />)}
    </ul>,
    place,
  );
}

/** The cards of lib/toast.js, stacked in the bottom right with the newest below. */
export default function Toasts({ onOpen }) {
  const toasts = useSyncExternalStore(subscribeToToasts, getToasts);
  return toasts.length > 0 && <ToastList toasts={toasts} onOpen={onOpen} />;
}
