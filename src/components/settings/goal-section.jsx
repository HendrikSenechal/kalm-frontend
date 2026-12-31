import { useState } from 'react';
import { NoteField } from '../ui.jsx';
import { saveSettings } from '../../lib/settings.js';
import Section from './section.jsx';

export default function GoalSection({ goalText }) {
  const [text, setText] = useState(goalText ?? '');
  return (
    <Section id="goal" title="My goal" onSave={() => saveSettings({ goalText: text.trim() || null })}>
      <p className="text-sm text-soft">You read this out loud every morning, as a step of your morning routine. Leave it empty for no such step.</p>
      <NoteField label="What do you want to work towards?" rows={4} maxLength={1000} value={text} onChange={setText} />
    </Section>
  );
}
