import { photoUrl } from '../lib/photo.js';
import Avatar from './avatar.jsx';

/** Friends to choose, any number of them; `value`: their ids. An inactive one only shows when it's chosen. */
export default function FriendPicker({ friends, value, onChange }) {
  const toggle = (id) => onChange(value.includes(id) ? value.filter((other) => other !== id) : [...value, id]);
  return (
    <div className="flex flex-wrap gap-2">
      {friends.filter(({ id, inactive }) => !inactive || value.includes(id)).map(({ id, name, photo }) => (
        <button key={id} type="button" aria-pressed={value.includes(id)} onClick={() => toggle(id)} className={`flex min-h-10 items-center gap-2 rounded-full border ${photo ? 'pr-4 pl-1.5' : 'px-4'} text-sm font-bold transition ${value.includes(id) ? 'border-accent bg-accent-soft' : 'border-line bg-card text-soft'}`}>
          {photo && <Avatar name={name} src={photoUrl(photo)} className="size-7 text-xs" />}
          {name}
        </button>
      ))}
    </div>
  );
}
