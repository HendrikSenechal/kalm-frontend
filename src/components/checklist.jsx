import { useId, useState } from 'react';
import useSWR from 'swr';
import { ChevronDown, Pencil, Plus, X } from 'lucide-react';
import * as api from '../api/index.js';
import Dropdown from './dropdown.jsx';
import SearchField from './search-field.jsx';
import { Button, Card, Empty, IconButton, Waiting } from './ui.jsx';
import { useConfirm } from '../contexts/confirm.js';
import ListAddForm from '../forms/list-add-form.jsx';
import ListItemForm from '../forms/list-item-form.jsx';
import { readFolds, saveFolds } from '../lib/folds.js';
import { useSave } from '../lib/save.js';

const byName = (a, b) => a.title.localeCompare(b.title, 'nl', { sensitivity: 'base' });
const SORTS = [
  { value: 'newest', label: 'Newest first', short: 'Newest', compare: (a, b) => b.id - a.id },
  { value: 'oldest', label: 'Oldest first', short: 'Oldest', compare: (a, b) => a.id - b.id },
  { value: 'az', label: 'A to Z', short: 'A–Z', compare: byName },
  { value: 'za', label: 'Z to A', short: 'Z–A', compare: (a, b) => byName(b, a) },
];

// Of the filter: everything, and what has no category
const ALL = 'all';
const NONE = 'none';
const START = { search: '', sort: 'newest', category: ALL };

function Row({ item, onToggle, onRemove, onChange }) {
  const { title, done } = item;
  return (
    <li className="flex items-center">
      <label className="flex min-h-12 min-w-0 grow cursor-pointer items-center gap-3 py-1">
        <input type="checkbox" checked={done} onChange={() => onToggle(item)} className="size-5 shrink-0 accent-accent" />
        <span className={`min-w-0 wrap-break-word ${done ? 'text-soft line-through' : ''}`}>{title}</span>
      </label>
      <IconButton label={`Change: ${title}`} icon={Pencil} onClick={() => onChange(item)} className="shrink-0" />
      <IconButton label={`Delete: ${title}`} icon={X} onClick={() => onRemove(item)} className="-mr-2 shrink-0" />
    </li>
  );
}

// Which categories are folded, per list
const CLOSED_KEY = 'kalmListsClosed';
const keyOf = (name) => (name ?? '').toLowerCase();

/** The items of one category; without `onFold` it's always open. */
function Group({ name, count, closed, onFold, children }) {
  const id = useId();
  const heading = (
    <>
      <span className={`min-w-0 wrap-break-word ${name ? 'text-accent-ink' : 'text-soft'}`}>{name ?? 'No category'}</span>
      <span className="ml-auto shrink-0 text-sm font-normal text-soft">{count}</span>
    </>
  );
  return (
    <Card as="section" aria-label={name ?? 'No category'} className="py-2">
      <h2 className="font-bold">
        {onFold ? (
          <button type="button" aria-expanded={!closed} aria-controls={id} onClick={onFold} className="flex min-h-11 w-full items-center gap-3 text-left transition hover:opacity-80">
            {heading}
            <ChevronDown aria-hidden="true" className={`size-5 shrink-0 text-soft transition-transform ${closed ? '-rotate-90' : ''}`} />
          </button>
        ) : <span className="flex min-h-11 items-center gap-3">{heading}</span>}
      </h2>
      <div id={id} hidden={closed}>{!closed && children}</div>
    </Card>
  );
}

/**
 * One list of Notes, to tick off. What's done is in the archive: the same
 * list, on a screen of its own. `words`: from lib/notes.js. `adding`: the form
 * for something new is open.
 */
export default function Checklist({ list, words, tone, archive = false, adding, onAdding }) {
  const { data, error, mutate } = useSWR(`lists/${list}`);
  const confirm = useConfirm();
  const { save, busy } = useSave();
  const [filters, setFilters] = useState(START);
  const [changing, setChanging] = useState(null);
  const [closed, setClosed] = useState(() => readFolds(CLOSED_KEY));
  const place = archive ? `${list}-archive` : list;
  const isClosed = (name) => Boolean(closed[place]?.includes(keyOf(name)));
  // It stays the way you left it
  const fold = (name, close) => {
    const others = (closed[place] ?? []).filter((key) => key !== keyOf(name));
    const next = { ...closed, [place]: close ? [...others, keyOf(name)] : others };
    saveFolds(CLOSED_KEY, next);
    setClosed(next);
  };
  const set = (field) => (value) => setFilters((old) => ({ ...old, [field]: value }));

  const items = data?.items ?? [];
  const query = filters.search.trim().toLowerCase();
  const { compare } = SORTS.find(({ value }) => value === filters.sort);
  const own = items.filter(({ done }) => done === archive);
  const categoriesOf = (rows) => [...new Set(rows.flatMap(({ category }) => category ?? []))].sort((a, b) => a.localeCompare(b, 'nl', { sensitivity: 'base' }));
  // To pick from: also those of what's in the archive
  const categories = categoriesOf(items);
  const here = categoriesOf(own);
  const choices = [
    { value: ALL, label: 'All categories', short: 'All' },
    ...here.map((name) => ({ value: `in:${name}`, label: name })),
    ...(own.some(({ category }) => !category) ? [{ value: NONE, label: 'No category' }] : []),
  ];
  // The last of a category can be gone
  const chosen = choices.some(({ value }) => value === filters.category) ? filters.category : ALL;
  const isIn = ({ category }) => chosen === ALL || (chosen === NONE ? !category : `in:${category}` === chosen);
  const shown = own.filter((item) => isIn(item) && `${item.title} ${item.category ?? ''}`.toLowerCase().includes(query)).sort(compare);
  // What you look for is never folded away
  const isLooking = query !== '' || chosen !== ALL;
  // By category, and what has none at the end
  const groups = [...categoriesOf(shown), null]
    .map((name) => ({ name, rows: shown.filter(({ category }) => (category || null) === name) }))
    .filter(({ rows }) => rows.length);

  // On screen right away; when it fails, back to what's really saved
  const change = async (next, run) => {
    mutate({ items: next }, { revalidate: false });
    if (!await save(run)) mutate();
  };
  const toggle = ({ id, title, category, done: was }) => change(
    items.map((item) => (item.id === id ? { ...item, done: !was } : item)),
    () => api.put(`lists/${list}/${id}`, { title, category, done: !was }),
  );
  const remove = ({ id }) => change(items.filter((item) => item.id !== id), () => api.remove(`lists/${list}/${id}`));
  const clearDone = async () => {
    const message = `Delete ${words.many(own.length)}? This can't be undone.`;
    if (await confirm({ message, confirmLabel: 'Delete' })) change(items.filter((item) => !item.done), () => api.remove(`lists/${list}/done`));
  };
  const nothing = archive ? 'What you tick off on your list comes here.' : words.empty;

  return (
    <>
      {!data ? <Waiting error={error} /> : (
        <>

          {own.length > 0 && (
            <>
              <div className="flex items-center gap-1.5 sm:gap-2">
                <SearchField compact={!archive} className="min-w-0 grow" label={words.search} value={filters.search} onChange={set('search')} />
                {here.length > 0 && <Dropdown label="Category" className="max-w-24 shrink-0 sm:max-w-56" options={choices} value={chosen} onChange={set('category')} />}
                <Dropdown label="Order" className="shrink-0" options={SORTS} value={filters.sort} onChange={set('sort')} />
                {!archive && <Button small className="shrink-0 gap-1! px-3!" onClick={() => onAdding(true)}><Plus className="size-4" />New</Button>}
              </div>
              {archive && (
                <div className="flex min-h-10 items-center justify-between gap-3">
                  <p className="px-1 text-sm text-soft">{words.back}</p>
                  {/* It deletes the whole archive, so not while you see only a part */}
                  {shown.length === own.length && <Button small variant="ghost" className="shrink-0" disabled={busy} onClick={clearDone}>Delete all</Button>}
                </div>
              )}
            </>
          )}

          {shown.length ? (
            groups.map(({ name, rows }) => {
              const content = <ul className="divide-y divide-line">{rows.map((item) => <Row key={item.id} item={item} onToggle={toggle} onRemove={remove} onChange={setChanging} />)}</ul>;
              // Without any categories there's nothing to tell apart
              if (!here.length) return <Card key="" className="py-2">{content}</Card>;
              return (
                <Group key={name ?? ''} name={name} count={rows.length} closed={!isLooking && isClosed(name)} onFold={isLooking ? undefined : () => fold(name, !isClosed(name))}>
                  {content}
                </Group>
              );
            })
          ) : <Empty>{own.length ? 'Nothing found.' : nothing}</Empty>}
          {!own.length && !archive && <Button className="self-center" onClick={() => onAdding(true)}><Plus className="size-5" />New</Button>}
        </>
      )}
      {adding && (
        <ListAddForm
          list={list}
          label={words.add}
          category={chosen === ALL || chosen === NONE ? '' : chosen.slice('in:'.length)}
          categories={categories}
          tone={tone}
          onAdded={(name) => {
            fold(name, false);
            onAdding(false);
          }}
          onClose={() => onAdding(false)}
        />
      )}
      {changing && <ListItemForm list={list} item={changing} categories={categories} tone={tone} onClose={() => setChanging(null)} />}
    </>
  );
}
