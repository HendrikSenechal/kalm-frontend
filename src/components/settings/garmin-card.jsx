import useSWR from 'swr';
import { useAuth } from '../../contexts/auth.js';
import { today } from '../../lib/dates.js';
import { keyState } from '../../lib/garmin-key.js';
import { useSave } from '../../lib/save.js';
import { saveSettings } from '../../lib/settings.js';
import { DateField } from '../day-picker.jsx';
import FoldCard from '../fold-card.jsx';

const KEY_PAGE = 'https://connect.garmin.com/app/settings/personalApiToken';

export default function GarminCard() {
  const { data } = useSWR('garmin');
  const { garminKeyExpires } = useAuth().user.settings;
  const { save } = useSave();
  if (!data) return null;
  const { connected, syncedAt, problem } = data;
  const renew = !connected || problem || keyState(garminKeyExpires, today())?.soon;
  const last = syncedAt && new Date(syncedAt).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' });
  return (
    <FoldCard id="garmin" title="Garmin">
      {problem && <p role="status" className="mb-2 font-bold">{problem}.</p>}
      <p className="text-sm text-soft">
        {connected ? `Your workouts and nights come in every hour.${last ? ` Last time: ${last}.` : ''} The assistant sees your nights, not your workouts.` : 'Brings in your workouts and nights. Put your key in the env file of the server as GARMIN_API_KEY.'}
      </p>
      {connected && renew && <p className="mt-3 text-sm">Make a new key, put it in the env file of the server as GARMIN_API_KEY, restart the server, and change the date here.</p>}
      {renew && <a href={KEY_PAGE} target="_blank" rel="noreferrer" className="mt-3 inline-block text-sm font-bold underline">Make a key at Garmin</a>}
      {connected && <div className="mt-4"><DateField label="Key expires on" value={garminKeyExpires} onChange={(day) => save(() => saveSettings({ garminKeyExpires: day || null }), { done: 'Saved' })} /></div>}
    </FoldCard>
  );
}
