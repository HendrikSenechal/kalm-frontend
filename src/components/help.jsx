import { useState } from 'react';
import { LifeBuoy, Phone } from 'lucide-react';
import { useAuth } from '../contexts/auth.js';
import { Button, Sheet } from './ui.jsx';
import { CONTACT_KINDS } from '../lib/options.js';
import { TONES } from '../lib/tones.js';

// The heaviest first, so nobody has to look for it. Someone without a category
// is in the middle: who they are isn't known, but they're there to be called
const LEVELS = [
  {
    title: 'You think about ending your life, or you\'re in danger',
    urgent: true,
    kinds: [],
    numbers: [
      { name: 'Zelfmoordlijn', phone: '1813', hint: 'Day and night, free and anonymous' },
      { name: 'Emergency services', phone: '112', hint: 'In immediate danger' },
    ],
  },
  {
    title: 'It\'s too much, or it keeps coming back',
    kinds: ['therapist', 'helpline', null],
    numbers: [{ name: 'Tele-Onthaal', phone: '106', hint: 'To talk about anything, day and night, anonymous' }],
  },
  { title: 'A bad day, or you\'d like some company', kinds: ['friend', 'family'], numbers: [] },
];

function PhoneNumber({ name, phone, hint, urgent }) {
  return (
    <li>
      <a href={`tel:${phone.replace(/[^\d+]/g, '')}`} className={`flex min-h-14 items-center gap-3 rounded-2xl px-4 py-2 ${urgent ? 'bg-accent text-on-accent' : 'bg-accent-soft text-ink'}`}>
        <Phone className="size-5 shrink-0" />
        <span className="min-w-0 grow">
          <span className="block font-bold wrap-break-word">{name}</span>
          {hint && <span className="block text-sm">{hint}</span>}
        </span>
        <span className="shrink-0 font-bold">{phone}</span>
      </a>
    </li>
  );
}

/** Who to call, by how heavy it is: 1813, 112, 106 and your own people. */
export function HelpNumbers() {
  const { user } = useAuth();
  const people = (user?.settings.emergencyContacts ?? []).map((person) => ({ ...person, hint: CONTACT_KINDS.find(({ value }) => value && value === person.kind)?.label }));
  return (
    <div className={`${TONES.help} flex flex-col gap-4`}>
      {LEVELS.map(({ title, kinds, numbers, urgent }) => {
        const all = [...kinds.flatMap((kind) => people.filter((person) => (person.kind ?? null) === kind)), ...numbers];
        return all.length > 0 && (
          <section key={title}>
            <h3 className="mb-1.5 text-sm font-bold">{title}</h3>
            <ul className="flex flex-col gap-2">{all.map((one) => <PhoneNumber key={`${one.name}${one.phone}`} {...one} urgent={urgent} />)}</ul>
          </section>
        );
      })}
    </div>
  );
}

export function HelpButton() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant="ghost" small onClick={() => setOpen(true)}>
        <LifeBuoy className="size-4" />
        Need help now?
      </Button>
      {open && (
        <Sheet title="You don't have to do this alone" onClose={() => setOpen(false)}>
          <p className="mb-4">Talk to someone, now or whenever it gets too heavy.</p>
          <HelpNumbers />
        </Sheet>
      )}
    </>
  );
}
