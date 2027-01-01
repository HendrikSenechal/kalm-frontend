import * as api from '../../api/index.js';
import { TextField } from '../ui.jsx';
import { useAuth } from '../../contexts/auth.js';
import { useForm } from '../../lib/save.js';
import Section from './section.jsx';

const EMPTY = { current: '', next: '', repeat: '' };

export default function PasswordSection() {
  const { renew } = useAuth();
  const [{ current, next, repeat }, set, setValues] = useForm(EMPTY);
  return (
    <Section
      title="Password"
      onSave={async () => {
        // A typing mistake would lock you out
        if (next !== repeat) throw new Error('The new passwords are not the same');
        const { token } = await api.put('users/me/password', { current, next });
        renew(token);
        setValues(EMPTY);
      }}
    >
      <TextField label="Current password" type="password" autoComplete="current-password" required value={current} onChange={set('current')} />
      <TextField label="New password" type="password" autoComplete="new-password" required minLength={10} maxLength={200} hint="At least 10 characters. Your other devices are signed out." value={next} onChange={set('next')} />
      <TextField label="Repeat new password" type="password" autoComplete="new-password" required maxLength={200} value={repeat} onChange={set('repeat')} />
    </Section>
  );
}
