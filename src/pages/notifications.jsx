import { useNavigate } from 'react-router-dom';
import useSWR from 'swr';
import * as api from '../api/index.js';
import { Button, Card, Empty, LinkButton, Page, Waiting } from '../components/ui.jsx';
import { useSave } from '../lib/save.js';
import { TONES } from '../lib/tones.js';

const when = (moment) => new Date(moment).toLocaleString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Brussels' });

export default function Notifications() {
  const navigate = useNavigate();
  const { data, error } = useSWR('notifications');
  const { save, busy } = useSave();

  return (
    <Page tone={TONES.assistant} title="Notifications" back="/" action={data?.unread > 0 && <Button small variant="ghost" busy={busy} onClick={() => save(() => api.post('notifications/read'))}>All read</Button>}>
      {!data ? <Waiting error={error} /> : data.items.length ? (
        <ul className="flex flex-col gap-3">
          {data.items.map(({ id, title, body, path, read, createdAt }) => (
            <li key={id}>
              <Card
                as="button"
                type="button"
                onClick={() => {
                  if (!read) save(() => api.post(`notifications/${id}/read`));
                  navigate(path);
                }}
                className={`block w-full text-left transition hover:bg-shade ${read ? '' : 'border-accent!'}`}
              >
                <span className="block text-xs text-soft">{when(createdAt)}{!read && ' · new'}</span>
                <span className="block font-bold">{title}</span>
                <span className="block">{body}</span>
              </Card>
            </li>
          ))}
        </ul>
      ) : <Empty>Nothing yet.</Empty>}
      <LinkButton variant="soft" to="/settings#notifications">Choose what and when</LinkButton>
    </Page>
  );
}
