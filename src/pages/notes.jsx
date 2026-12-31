import { useEffect, useRef, useState } from 'react';
import { Link, Navigate, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import useSWR, { useSWRConfig } from 'swr';
import { Archive, Pencil, Plus } from 'lucide-react';
import Checklist from '../components/checklist.jsx';
import ScrollRow from '../components/scroll-row.jsx';
import { IconButton, Page, Waiting } from '../components/ui.jsx';
import NoteListForm from '../forms/note-list-form.jsx';
import { LAST_LIST, listTone, NOTE_TONES, wordsOf } from '../lib/notes.js';
import { TONES } from '../lib/tones.js';

// Two taps within this time are a double tap
const DOUBLE_MS = 400;

/**
 * The lists next to each other, and a button for a new one. A double tap on a
 * list is `onDouble`.
 */
function Tabs({ lists, current, onAdd, onDouble }) {
  const active = useRef(null);
  const last = useRef({ key: null, at: -Infinity });
  useEffect(() => {
    const show = () => active.current?.scrollIntoView({ block: 'nearest', inline: 'center' });
    // Just tapped: not yet, or a second tap would land on the list next to it
    const wait = last.current.at + DOUBLE_MS - performance.now();
    if (wait <= 0) {
      show();
      return undefined;
    }
    const timer = setTimeout(show, wait);
    return () => clearTimeout(timer);
  }, [current, lists.length]);
  // Counted here: not every phone tells a page about a double tap
  const onTap = (e, key) => {
    // The Enter key, or in a new browser tab
    if (!e.detail || e.ctrlKey || e.metaKey || e.shiftKey) return;
    const at = performance.now();
    const isDouble = last.current.key === key && at - last.current.at < DOUBLE_MS;
    last.current = isDouble ? { key: null, at: -Infinity } : { key, at };
    if (isDouble) onDouble(key);
  };
  return (
    <div className="flex items-center gap-1">
      <ScrollRow as="nav" aria-label="Your lists" className="-ml-4 min-w-0" inner="pl-4">
        {lists.map((list) => {
          const on = list.key === current;
          return (
            <Link key={list.key} ref={on ? active : undefined} to={`/track/notes/${list.key}`} replace onClick={(e) => onTap(e, list.key)} aria-current={on ? 'page' : undefined} className={`${listTone(list)} flex touch-manipulation select-none min-h-11 max-w-60 shrink-0 items-center gap-2 rounded-full border px-4 text-sm font-bold transition ${on ? 'border-accent bg-accent-soft text-ink' : 'border-line bg-card text-soft hover:text-ink'}`}>
              <span aria-hidden="true" className="size-2.5 shrink-0 rounded-full bg-accent" />
              <span className="truncate">{list.name}</span>
            </Link>
          );
        })}
      </ScrollRow>
      <IconButton label="New list" icon={Plus} onClick={onAdd} className="shrink-0" />
    </div>
  );
}

/** Notes: the reading list, the app ideas and the lists you make yourself. */
export default function Notes({ archive = false }) {
  const { list: key } = useParams();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { mutate } = useSWRConfig();
  const { data, error } = useSWR('lists');
  // The open form: 'new', or the list to change
  const [form, setForm] = useState(null);
  // The key of the list you're adding something to
  const [adding, setAdding] = useState(null);
  const lists = (data?.items ?? []).toSorted((a, b) => a.name.localeCompare(b.name, 'nl', { sensitivity: 'base', numeric: true }));
  const list = lists.find((one) => one.key === key);

  useEffect(() => {
    if (list) localStorage.setItem(LAST_LIST, list.key);
  }, [list]);

  if (!data) return <Page tone={TONES.notes} title="Notes" back="/track"><Waiting error={error} /></Page>;
  if (!list) {
    // From the assistant: /track/notes?list=Films
    const named = lists.find(({ name }) => name.toLowerCase() === params.get('list')?.toLowerCase());
    const last = lists.find((one) => one.key === localStorage.getItem(LAST_LIST));
    return <Navigate replace to={`/track/notes/${(named ?? last ?? lists[0]).key}`} />;
  }

  const words = wordsOf(list);
  const tone = listTone(list);
  const url = `/track/notes/${list.key}`;
  const checklist = <Checklist key={list.key} list={list.key} words={words} tone={tone} archive={archive} adding={adding === list.key} onAdding={(open) => setAdding(open ? list.key : null)} />;
  if (archive) return <Page tone={tone} title={words.archive} back={url}>{checklist}</Page>;

  // A colour you don't have yet
  const free = NOTE_TONES.map(({ value }) => value).filter((value) => !lists.some((one) => listTone(one) === `tone-${value}`));
  const close = () => setForm(null);
  const onSaved = (saved) => {
    close();
    navigate(`/track/notes/${saved}`, { replace: true });
  };
  const onDeleted = () => {
    close();
    navigate(`/track/notes/${lists.find((one) => one.key !== list.key).key}`, { replace: true });
    mutate('lists');
  };
  return (
    <Page
      tone={tone}
      title="Notes"
      back="/track"
      action={(
        <span className="flex">
          {list.own && <IconButton label={`Change the list ${list.name}`} icon={Pencil} onClick={() => setForm(list)} />}
          <Link to={`${url}/archive`} aria-label={words.archive} title={words.archive} className="flex size-11 shrink-0 items-center justify-center rounded-full text-soft hover:bg-shade hover:text-ink"><Archive className="size-5" /></Link>
        </span>
      )}
    >
      <Tabs lists={lists} current={list.key} onAdd={() => setForm('new')} onDouble={setAdding} />
      {checklist}
      {form && <NoteListForm list={form === 'new' ? undefined : form} tone={free[0]} onSaved={onSaved} onDeleted={onDeleted} onClose={close} />}
    </Page>
  );
}
