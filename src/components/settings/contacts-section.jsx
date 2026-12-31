import { useState } from 'react';
import { Plus, X } from 'lucide-react';
import Dropdown from '../dropdown.jsx';
import { HelpButton } from '../help.jsx';
import { Button, IconButton } from '../ui.jsx';
import { changeAt, removeAt } from '../../lib/lists.js';
import { CONTACT_KINDS } from '../../lib/options.js';
import { saveSettings } from '../../lib/settings.js';
import Section from './section.jsx';

export default function ContactsSection({ emergencyContacts }) {
  const [contacts, setContacts] = useState(emergencyContacts.length ? emergencyContacts : [{ name: '', phone: '' }]);
  const change = (index, part) => setContacts(changeAt(contacts, index, part));
  return (
    <Section title="People to call" onSave={() => saveSettings({ emergencyContacts: contacts.filter(({ name, phone }) => name.trim() || phone.trim()) })}>
      <p className="text-sm text-soft">Shown next to 1813, 112 and 106, by how heavy it is: friends and family for a bad day, your therapist or a helpline when it's too much. The assistant knows who they are too.</p>
      <ul className="flex flex-col gap-4">
        {contacts.map(({ name, phone, kind = null }, index) => (
          <li key={index} className="flex items-center gap-2">
            <div className="grid min-w-0 grow gap-2 sm:grid-cols-[1fr_1fr_9rem]">
              <input aria-label={`Name ${index + 1}`} placeholder="Name" maxLength={100} className="input" value={name} onChange={(e) => change(index, { name: e.target.value })} />
              <input aria-label={`Phone number ${index + 1}`} placeholder="Phone" type="tel" maxLength={30} className="input" value={phone} onChange={(e) => change(index, { phone: e.target.value })} />
              <Dropdown look="field" label={`Category ${index + 1}`} options={CONTACT_KINDS} value={kind} onChange={(value) => change(index, { kind: value })} />
            </div>
            <IconButton label={`Remove person ${index + 1}`} icon={X} className="-mx-2" onClick={() => setContacts(removeAt(contacts, index))} />
          </li>
        ))}
      </ul>
      <div className="flex flex-wrap gap-2">
        {contacts.length < 5 && <Button small variant="soft" onClick={() => setContacts([...contacts, { name: '', phone: '' }])}><Plus className="size-4" />Add someone</Button>}
        <HelpButton />
      </div>
    </Section>
  );
}
