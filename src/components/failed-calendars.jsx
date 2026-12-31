/** Says which calendars are missing; `names` is empty when none are. */
export default function FailedCalendars({ names }) {
  if (!names.length) return null;
  return <p className="px-1 text-sm text-soft">{names.join(' and ')} didn't answer just now, so {names.length === 1 ? 'its' : 'their'} appointments are missing here.</p>;
}
