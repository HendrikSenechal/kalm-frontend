import { useState } from 'react';
import * as api from '../../api/index.js';
import { Choice, Group, TextField } from '../ui.jsx';
import { useSave } from '../../lib/save.js';
import Section from './section.jsx';

const MODES = [{ value: 'system', label: 'Like my device' }, { value: 'light', label: 'Light' }, { value: 'dark', label: 'Dark' }];

export default function ProfileSection({ user }) {
  const [name, setName] = useState(user.name);
  const { save } = useSave();
  return (
    <Section title="You" onSave={() => api.patch('users/me', { name })}>
      <TextField label="What should I call you?" required maxLength={100} value={name} onChange={setName} />
      <Group label="Appearance"><Choice options={MODES} value={user.colorMode} onChange={(colorMode) => save(() => api.patch('users/me', { colorMode }))} /></Group>
    </Section>
  );
}
