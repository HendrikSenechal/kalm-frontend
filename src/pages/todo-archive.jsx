import { useState } from 'react';
import useSWR from 'swr';
import SearchField from '../components/search-field.jsx';
import TodoRow from '../components/todo-row.jsx';
import { Card, Empty, Page, Waiting } from '../components/ui.jsx';
import TodoForm from '../forms/todo-form.jsx';
import { shortDay } from '../lib/dates.js';
import { TONES } from '../lib/tones.js';

/** Every to-do that's done, the latest on top; unticking one puts it back. */
export default function TodoArchive() {
  const { data, error } = useSWR('todos/archive');
  const [search, setSearch] = useState('');
  const [open, setOpen] = useState(null);

  const query = search.trim().toLowerCase();
  const shown = (data?.items ?? []).filter(({ title, goal }) => `${title} ${goal ?? ''}`.toLowerCase().includes(query));

  return (
    <Page tone={TONES.todo} title="To-do archive" back="/todo">
      {!data ? <Waiting error={error} /> : !data.items.length ? <Empty>What you tick off on your list comes here.</Empty> : (
        <>
          <SearchField label="Search what's done" value={search} onChange={setSearch} />
          <p className="px-1 text-sm text-soft">Untick something to put it back on your list.</p>
          {shown.length ? (
            <Card className="py-3">
              <ul>{shown.map((todo) => <TodoRow key={todo.id} todo={todo} meta={[`Done ${shortDay(todo.doneDay)}`, todo.goal].filter(Boolean).join(' · ')} onOpen={() => setOpen(todo)} />)}</ul>
            </Card>
          ) : <Empty>Nothing found.</Empty>}
        </>
      )}
      {open && <TodoForm todo={open} onClose={() => setOpen(null)} />}
    </Page>
  );
}
