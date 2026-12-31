import * as api from '../../api/index.js';
import { TextField } from '../ui.jsx';
import { useAuth } from '../../contexts/auth.js';
import { useForm } from '../../lib/save.js';
import Section from './section.jsx';

export default function PasswordSection() {
  const { renew } = useAuth();
  const [values, set, setValues] = useForm({ current: '', next: '' });
  return (
    <Section
      title="Password"
      onSave={async () => {
        const { token } = await api.put('users/me/password', values);
        renew(token);
        setValues({ current: '', next: '' });
      }}
    >
      <TextField label="Current password" type="password" autoComplete="current-password" required value={values.current} onChange={set('current')} />
      <TextField label="New password" type="password" autoComplete="new-password" required minLength={10} maxLength={200} hint="At least 10 characters. Your other devices are signed out." value={values.next} onChange={set('next')} />
    </Section>
  );
}
