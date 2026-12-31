import * as api from '../api/index.js';
import { currentTime } from '../lib/dates.js';
import { useSave } from '../lib/save.js';
import { TONES } from '../lib/tones.js';
import { MoodPicker } from './ui.jsx';

/** How you feel in the morning or the evening: one tap saves, another one changes it. */
export default function MoodCheck({ day, moment, checkins }) {
  const { save, busy } = useSave();
  const own = checkins.find((row) => row.moment === moment);
  const tap = (mood) => save(() => {
    if (!own) return api.post('checkins', { day, time: currentTime(), moment, mood, tags: [] });
    const { id, time, energy, tags, note } = own;
    return api.put(`checkins/${id}`, { day, time, moment, mood, energy, tags, note });
  });

  return (
    <div className={`${TONES.mood} w-full`}>
      <MoodPicker value={own?.mood} disabled={busy} onChange={tap} />
    </div>
  );
}
