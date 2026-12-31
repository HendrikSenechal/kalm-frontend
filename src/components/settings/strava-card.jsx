import { useSearchParams } from 'react-router-dom';
import useSWR from 'swr';
import * as api from '../../api/index.js';
import FoldCard from '../fold-card.jsx';
import { Button } from '../ui.jsx';
import { useConfirm } from '../../contexts/confirm.js';
import { useSave } from '../../lib/save.js';

const STRAVA_RESULT = { connected: 'Strava is connected.', declined: 'Strava wasn\'t connected.', failed: 'Connecting to Strava didn\'t work. Try again.' };

export default function StravaCard() {
  const { data } = useSWR('strava');
  const [params] = useSearchParams();
  const confirm = useConfirm();
  const { save, busy } = useSave();
  if (!data) return null;
  const connect = () => save(async () => {
    const { url } = await api.get('strava/connect-url');
    window.location.assign(url);
  }, { refresh: false });
  return (
    <FoldCard title="Strava" open={params.has('strava')}>
      {params.get('strava') && <p role="status" className="mb-2 font-bold">{STRAVA_RESULT[params.get('strava')]}</p>}
      <p className="mb-3 text-sm text-soft">
        {data.connected
          ? `Your workouts come in every hour.${data.syncedAt ? ` Last time: ${new Date(data.syncedAt).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' })}.` : ''} They stay between you and the app: the assistant doesn't see them.`
          : data.available ? 'Brings in your workouts, also the ones Garmin sends to Strava.' : 'Not set up on the server yet (see the README of the backend).'}
      </p>
      {data.connected
        ? <Button small variant="ghost" busy={busy} onClick={async () => (await confirm({ message: 'Disconnect Strava? The workouts already here stay.', confirmLabel: 'Disconnect' })) && save(() => api.remove('strava'))}>Disconnect</Button>
        : data.available && <Button small busy={busy} onClick={connect}>Connect Strava</Button>}
    </FoldCard>
  );
}
