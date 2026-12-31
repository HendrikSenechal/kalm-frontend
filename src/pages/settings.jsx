import { useEffect, useState, useSyncExternalStore } from 'react';
import { useLocation, useSearchParams } from 'react-router-dom';
import useSWR from 'swr';
import { Check, Download, LogOut, PauseCircle, Plus, X } from 'lucide-react';
import * as api from '../api/index.js';
import AiStatusCard from '../components/ai-status.jsx';
import FeedLink from '../components/calendar-feed.jsx';
import Calendars from '../components/calendars.jsx';
import Dropdown from '../components/dropdown.jsx';
import FoldCard from '../components/fold-card.jsx';
import { HelpButton } from '../components/help.jsx';
import PushRow from '../components/push-row.jsx';
import { DateField } from '../components/day-picker.jsx';
import { Button, Choice, Field, Group, IconButton, NoteField, NumberField, Page, Switch, TextField } from '../components/ui.jsx';
import { useAuth } from '../contexts/auth.js';
import { useConfirm } from '../contexts/confirm.js';
import { today } from '../lib/dates.js';
import { CONTACT_KINDS } from '../lib/options.js';
import { canInstall, install, isInstalled, isIos, subscribeToInstall } from '../lib/pwa.js';
import { TONES as COLOURS } from '../lib/tones.js';
import { toNumber, useForm, useSave } from '../lib/save.js';

const MODES = [{ value: 'system', label: 'Like my device' }, { value: 'light', label: 'Light' }, { value: 'dark', label: 'Dark' }];
const TONES = [
  { value: 'gentle', label: 'Always gentle' },
  { value: 'balanced', label: 'Up to clear' },
  { value: 'direct', label: 'Up to direct' },
];

const GENDERS = [{ value: null, label: 'Not filled in' }, ...['Man', 'Woman', 'Non-binary', 'Other'].map((value) => ({ value, label: value }))];

/** One part of the settings, with its own Save button. */
function Section({ id, title, onSave, children }) {
  const { save, busy } = useSave();
  return (
    <FoldCard id={id} title={title}>
      <form
        className="flex flex-col gap-4"
        onSubmit={(e) => {
          e.preventDefault();
          save(onSave, { done: 'Saved' });
        }}
      >
        {children}
        <Button type="submit" small busy={busy} className="self-end">Save</Button>
      </form>
    </FoldCard>
  );
}

// Saves one part; the rest stays what the account has now
function useSaveSettings() {
  return async (change) => {
    const { settings } = await api.get('users/me');
    return api.put('users/me/settings', { ...settings, ...change });
  };
}

function AboutSection({ aboutMe }) {
  const saveSettings = useSaveSettings();
  const [values, set] = useForm(aboutMe);
  // In your own words, through the assistant
  const genders = GENDERS.some(({ value }) => value === values.gender) ? GENDERS : [...GENDERS, { value: values.gender, label: values.gender }];
  const save = () => saveSettings({
    aboutMe: {
      ...Object.fromEntries(Object.entries(values).map(([field, value]) => [field, String(value ?? '').trim() || null])),
      heightCm: toNumber(values.heightCm),
      weightKg: toNumber(values.weightKg),
    },
  });
  return (
    <Section id="about" title="About me" onSave={save}>
      <p className="text-sm text-soft">The assistant and your weekly report use this to fit you better. Fill in only what you want to share with them.</p>
      <div className="grid grid-cols-2 gap-3">
        <DateField label="Birthday" min="1900-01-01" max={today()} value={values.birthday} onChange={set('birthday')} />
        <Field label="Gender">{(id) => <Dropdown id={id} look="field" options={genders} value={values.gender} onChange={set('gender')} />}</Field>
        <NumberField label="Height (cm)" min={50} max={250} value={values.heightCm} onChange={set('heightCm')} />
        <NumberField label="Weight (kg)" min={20} max={400} step={0.1} value={values.weightKg} onChange={set('weightKg')} />
      </div>
      <Group label="Address" hint="The assistant only gets the town, never your street or postcode.">
        <div className="grid grid-cols-[2fr_3fr] gap-3">
          <input aria-label="Street and number" placeholder="Street and number" autoComplete="street-address" maxLength={200} className="input col-span-2" value={values.street ?? ''} onChange={(e) => set('street')(e.target.value)} />
          <input aria-label="Postcode" placeholder="Postcode" autoComplete="postal-code" maxLength={20} className="input" value={values.postcode ?? ''} onChange={(e) => set('postcode')(e.target.value)} />
          <input aria-label="Town" placeholder="Town" autoComplete="address-level2" maxLength={100} className="input" value={values.town ?? ''} onChange={(e) => set('town')(e.target.value)} />
        </div>
      </Group>
      <TextField label="Work or study" maxLength={200} value={values.work} onChange={set('work')} />
      <TextField label="Food" hint="Allergies, a diet, what you like or can't stand." maxLength={500} value={values.food} onChange={set('food')} />
      <NoteField label="Describe yourself" rows={6} maxLength={3000} placeholder="Who you are, what you enjoy, what's hard for you, how you like to be talked to…" value={values.description} onChange={set('description')} />
    </Section>
  );
}

function GoalSection({ goalText }) {
  const saveSettings = useSaveSettings();
  const [text, setText] = useState(goalText ?? '');
  return (
    <Section id="goal" title="My goal" onSave={() => saveSettings({ goalText: text.trim() || null })}>
      <p className="text-sm text-soft">You read this out loud every morning, as a step of your morning routine. Leave it empty for no such step.</p>
      <NoteField label="What do you want to work towards?" rows={4} maxLength={1000} value={text} onChange={setText} />
    </Section>
  );
}

function RhythmSection({ rhythm }) {
  const saveSettings = useSaveSettings();
  const [values, set] = useForm(rhythm);
  const setTime = (part, field) => (value) => set(part)({ ...values[part], [field]: value || null });
  return (
    <Section
      id="rhythm"
      title="Daily rhythm"
      onSave={() => saveSettings({ rhythm: { ...values, windDown: toNumber(values.windDown) ?? 0, anchors: values.anchors.filter(({ name, time }) => name.trim() && time) } })}
    >
      {[['workday', 'Workdays'], ['weekend', 'Weekends']].map(([part, label]) => (
        <Group key={part} label={label}>
          <div className="grid grid-cols-2 gap-3">
            <TextField label="Bedtime" type="time" value={values[part].bed} onChange={setTime(part, 'bed')} />
            <TextField label="Wake up" type="time" value={values[part].wake} onChange={setTime(part, 'wake')} />
          </div>
        </Group>
      ))}
      <p className="-mt-2 text-xs text-soft">Friday night is a weekend night, Sunday night isn't.</p>
      <NumberField label="Wind-down reminder, minutes before bedtime" hint="Shows in the app, not on your phone. 0 for none." max={180} value={values.windDown} onChange={set('windDown')} />
      <Group label="Fixed moments, like lunch">
        <ul className="flex flex-col gap-2">
          {values.anchors.map((anchor, index) => {
            const change = (part) => set('anchors')(values.anchors.map((other, n) => (n === index ? { ...other, ...part } : other)));
            return (
              <li key={index} className="flex items-center gap-2">
                <input aria-label={`Name of moment ${index + 1}`} maxLength={50} className="input" value={anchor.name} onChange={(e) => change({ name: e.target.value })} />
                <input aria-label={`Time of moment ${index + 1}`} type="time" className="input max-w-32" value={anchor.time} onChange={(e) => change({ time: e.target.value })} />
                <IconButton label={`Remove moment ${index + 1}`} icon={X} className="-mx-2" onClick={() => set('anchors')(values.anchors.filter((_ANCHOR, n) => n !== index))} />
              </li>
            );
          })}
        </ul>
        {values.anchors.length < 10 && <Button small variant="soft" className="mt-2" onClick={() => set('anchors')([...values.anchors, { name: '', time: '' }])}><Plus className="size-4" />Add a moment</Button>}
      </Group>
    </Section>
  );
}

// What's in a week besides the sports
const AMOUNTS = [
  { key: 'work', label: 'Work or study', hint: 'Filled with your goals and to-dos for work or school.' },
  { key: 'todos', label: 'Other to-dos' },
  { key: 'friends', label: 'Seeing friends' },
];
const AMOUNT_ROW = 'grid grid-cols-[minmax(0,1fr)_4.25rem_4.75rem_1.75rem] items-center gap-2';

function AmountInputs({ name, value, onChange }) {
  return (
    <>
      <input aria-label={`${name}: times a week`} type="number" inputMode="numeric" required min={0} max={14} className="input px-2! text-center" value={value.times} onChange={(e) => onChange({ times: e.target.value })} />
      <input aria-label={`${name}: minutes each time`} type="number" inputMode="numeric" required min={5} max={720} className="input px-2! text-center" value={value.minutes} onChange={(e) => onChange({ minutes: e.target.value })} />
    </>
  );
}

function WeekSection({ week }) {
  const saveSettings = useSaveSettings();
  const [values, set] = useForm(week);
  const numbers = (row) => ({ ...row, times: toNumber(row.times), minutes: toNumber(row.minutes) });
  const save = () => saveSettings({
    week: {
      sports: values.sports.filter(({ name }) => name.trim()).map(numbers),
      ...Object.fromEntries(AMOUNTS.map(({ key }) => [key, numbers(values[key])])),
      free: numbers(values.free),
      unwind: values.unwind.filter(({ name }) => name.trim()).map(({ name, minutes }) => ({ name, minutes: toNumber(minutes) })),
    },
  });
  const heads = (label) => (
    <div className={`${AMOUNT_ROW} text-xs text-soft`}>
      <span className="text-sm font-bold text-ink">{label}</span>
      <span className="text-center">A week</span>
      <span className="text-center">Minutes</span>
    </div>
  );
  return (
    <Section id="week" title="A good week" onSave={save}>
      <p className="text-sm text-soft">How much of everything you want in a week, and how long each time. The planner suggests what's still missing. 0 for no suggestions. Your habits already have their own rhythm.</p>
      <div className="flex flex-col gap-2">
        {heads('Sports and moving')}
        {values.sports.map((sport, index) => {
          const change = (part) => set('sports')(values.sports.map((other, n) => (n === index ? { ...other, ...part } : other)));
          const name = sport.name || `Sport ${index + 1}`;
          return (
            <div key={index} className={AMOUNT_ROW}>
              <input aria-label={`Name of sport ${index + 1}`} placeholder="Padel, swimming…" maxLength={50} className="input" value={sport.name} onChange={(e) => change({ name: e.target.value })} />
              <AmountInputs name={name} value={sport} onChange={change} />
              <IconButton label={`Remove ${name}`} icon={X} className="-mx-2" onClick={() => set('sports')(values.sports.filter((_SPORT, n) => n !== index))} />
            </div>
          );
        })}
        {values.sports.length < 15 && <Button small variant="soft" className="self-start" onClick={() => set('sports')([...values.sports, { name: '', times: 1, minutes: 60 }])}><Plus className="size-4" />Add a sport</Button>}
      </div>
      <div className="flex flex-col gap-2">
        {heads('Time to unwind')}
        <p className="text-xs text-soft">The planner suggests something else from this list each time, what you did longest ago first.</p>
        <div className={AMOUNT_ROW}>
          <span>All together</span>
          <input aria-label="Time to unwind: times a week" type="number" inputMode="numeric" required min={0} max={14} className="input px-2! text-center" value={values.free.times} onChange={(e) => set('free')({ ...values.free, times: e.target.value })} />
        </div>
        {values.unwind.map((activity, index) => {
          const change = (part) => set('unwind')(values.unwind.map((other, n) => (n === index ? { ...other, ...part } : other)));
          const name = activity.name || `Activity ${index + 1}`;
          return (
            <div key={index} className={AMOUNT_ROW}>
              <input aria-label={`Name of activity ${index + 1}`} placeholder="Reading, a puzzle…" maxLength={50} className="input col-span-2" value={activity.name} onChange={(e) => change({ name: e.target.value })} />
              <input aria-label={`${name}: minutes`} type="number" inputMode="numeric" required min={5} max={720} className="input px-2! text-center" value={activity.minutes} onChange={(e) => change({ minutes: e.target.value })} />
              <IconButton label={`Remove ${name}`} icon={X} className="-mx-2" onClick={() => set('unwind')(values.unwind.filter((_ACTIVITY, n) => n !== index))} />
            </div>
          );
        })}
        {values.unwind.length < 20 && <Button small variant="soft" className="self-start" onClick={() => set('unwind')([...values.unwind, { name: '', minutes: 60 }])}><Plus className="size-4" />Add an activity</Button>}
      </div>
      <div className="flex flex-col gap-2">
        {heads('And the rest')}
        {AMOUNTS.map(({ key, label, hint }) => (
          <div key={key} className={AMOUNT_ROW}>
            <span className="min-w-0">
              <span className="block">{label}</span>
              {hint && <span className="block text-xs text-soft">{hint}</span>}
            </span>
            <AmountInputs name={label} value={values[key]} onChange={(part) => set(key)({ ...values[key], ...part })} />
          </div>
        ))}
      </div>
    </Section>
  );
}

function TargetsSection({ targets }) {
  const saveSettings = useSaveSettings();
  const [values, set] = useForm(targets);
  return (
    <Section title="Daily targets" onSave={() => saveSettings({ targets: Object.fromEntries(Object.entries(values).map(([field, value]) => [field, toNumber(value)])) })}>
      <div className="grid grid-cols-2 gap-3">
        <NumberField label="Calories (kcal)" min={500} max={10000} value={values.kcal} onChange={set('kcal')} />
        <NumberField label="Water (ml)" min={250} max={10000} value={values.waterMl} onChange={set('waterMl')} />
        <NumberField label="Moving (minutes)" min={1} max={1440} value={values.sportMinutes} onChange={set('sportMinutes')} />
        <NumberField label="Protein (g)" max={1000} value={values.protein} onChange={set('protein')} />
        <NumberField label="Carbs (g)" max={2000} value={values.carbs} onChange={set('carbs')} />
        <NumberField label="Fat (g)" max={1000} value={values.fat} onChange={set('fat')} />
      </div>
      <p className="text-xs text-soft">Leave empty what you don't want to follow.</p>
    </Section>
  );
}

function NotificationsSection({ settings }) {
  const saveSettings = useSaveSettings();
  const [values, set] = useForm({ ...settings.pushes, maxTone: settings.maxTone });
  return (
    <Section
      id="notifications"
      title="Notifications"
      onSave={() => {
        const { maxTone, checkup, ...times } = values;
        return saveSettings({
          pushes: { checkup, ...Object.fromEntries(Object.entries(times).map(([name, time]) => [name, time || null])) },
          maxTone,
        });
      }}
    >
      <PushRow />
      <p className="text-sm text-soft">Your phone only gets these, once a day each, and not when it's already done, and your weekly report on Monday. Clear a time to turn it off. Everything else waits quietly in the app.</p>
      <div className="grid grid-cols-2 gap-3">
        <TextField label="Morning routine" type="time" value={values.morning} onChange={set('morning')} />
        <TextField label="Midday food" type="time" value={values.food} onChange={set('food')} />
        <TextField label="Letting go" type="time" value={values.lettingGo} onChange={set('lettingGo')} />
        <TextField label="Evening routine" type="time" value={values.evening} onChange={set('evening')} />
      </div>
      <Switch label="A check-up at a random moment" checked={values.checkup} onChange={set('checkup')} />
      <Group label="How firm may I get?" hint="It always starts gentle, gets firmer when you keep skipping something, and is gentle on a bad day.">
        <Choice options={TONES} value={values.maxTone} onChange={set('maxTone')} />
      </Group>
    </Section>
  );
}

const PLACES = [{ value: 'before', label: 'before' }, { value: 'after', label: 'after' }];

/** What comes by itself before or after an appointment, like getting ready for work. */
function CalendarBlocks({ blocks }) {
  const saveSettings = useSaveSettings();
  const { save, busy } = useSave();
  const [rows, setRows] = useState(blocks);
  const submit = (e) => {
    e.preventDefault();
    save(() => saveSettings({ calendarBlocks: rows.map((row) => ({ ...row, minutes: toNumber(row.minutes) })) }), { done: 'Saved' });
  };
  return (
    <form onSubmit={submit} className="flex flex-col gap-3">
      <p className="text-sm text-soft">Like 30 minutes to get ready before every "Bistro" in your calendars.</p>
      {rows.map((row, index) => {
        const change = (part) => setRows(rows.map((other, n) => (n === index ? { ...other, ...part } : other)));
        return (
          <div key={index} className="grid grid-cols-[minmax(0,1fr)_4.75rem_1.75rem] items-center gap-2 rounded-xl border border-line p-3 sm:grid-cols-[minmax(0,1fr)_4.75rem_6.5rem_minmax(0,1fr)_1.75rem] sm:border-0 sm:p-0">
            <input aria-label={`Block ${index + 1}: what`} placeholder="Get ready" required maxLength={100} className="input" value={row.title} onChange={(e) => change({ title: e.target.value })} />
            <input aria-label={`Block ${index + 1}: minutes`} title="Minutes" type="number" inputMode="numeric" required min={5} max={480} className="input px-2! text-center" value={row.minutes} onChange={(e) => change({ minutes: e.target.value })} />
            <IconButton label={`Remove block ${index + 1}`} icon={X} className="-mx-2 sm:order-last" onClick={() => setRows(rows.filter((_ROW, n) => n !== index))} />
            <div className="col-span-3 grid grid-cols-[6.5rem_minmax(0,1fr)] gap-2 sm:contents">
              <Dropdown look="field" label={`Block ${index + 1}: before or after`} options={PLACES} value={row.place} onChange={(place) => change({ place })} />
              <input aria-label={`Block ${index + 1}: around which appointments`} placeholder="Bistro" required maxLength={100} className="input" value={row.match} onChange={(e) => change({ match: e.target.value })} />
            </div>
          </div>
        );
      })}
      <div className="flex items-center justify-between gap-3">
        {rows.length < 20 && <Button small variant="soft" onClick={() => setRows([...rows, { title: '', minutes: 30, place: 'before', match: '' }])}><Plus className="size-4" />Add a block</Button>}
        {(rows.length > 0 || blocks.length > 0) && <Button type="submit" small busy={busy} className="ml-auto">Save</Button>}
      </div>
    </form>
  );
}

function CalendarCard({ settings }) {
  return (
    <FoldCard id="calendars" title="Calendars">
      <p className="mb-3 text-sm text-soft">Your work schedule or Google Calendar, shown in your plan. The assistant plans around them.</p>
      <Calendars />
      {settings.calendars.length > 0 && (
        <div className="mt-5 border-t border-line pt-4">
          <Group label="Before and after"><CalendarBlocks blocks={settings.calendarBlocks} /></Group>
        </div>
      )}
      <div className="mt-5 flex flex-col gap-3 border-t border-line pt-4">
        <Group label="Your plan in Google Calendar" hint={'In Google Calendar: "Other calendars", "From URL". Google looks for changes a few times a day.'}>
          <div className="flex flex-col gap-3"><p className="text-sm text-soft">Everything you plan, your routines with a fixed time, and birthdays.</p><FeedLink /></div>
        </Group>
      </div>
    </FoldCard>
  );
}

const STRAVA_RESULT = { connected: 'Strava is connected.', declined: 'Strava wasn\'t connected.', failed: 'Connecting to Strava didn\'t work. Try again.' };

function StravaSection() {
  const { data } = useSWR('strava');
  const [params] = useSearchParams();
  const confirm = useConfirm();
  const { save, busy } = useSave();
  if (!data) return null;
  const connect = () => save(async () => {
    const { url } = await api.get('strava/connect-url');
    window.location.assign(url);
  }, { refresh: false });
  return (
    <FoldCard title="Strava" open={params.has('strava')}>
      {params.get('strava') && <p role="status" className="mb-2 font-bold">{STRAVA_RESULT[params.get('strava')]}</p>}
      <p className="mb-3 text-sm text-soft">
        {data.connected
          ? `Your workouts come in every hour.${data.syncedAt ? ` Last time: ${new Date(data.syncedAt).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' })}.` : ''} They stay between you and the app: the assistant doesn't see them.`
          : data.available ? 'Brings in your workouts, also the ones Garmin sends to Strava.' : 'Not set up on the server yet (see the README of the backend).'}
      </p>
      {data.connected
        ? <Button small variant="ghost" busy={busy} onClick={async () => (await confirm({ message: 'Disconnect Strava? The workouts already here stay.', confirmLabel: 'Disconnect' })) && save(() => api.remove('strava'))}>Disconnect</Button>
        : data.available && <Button small busy={busy} onClick={connect}>Connect Strava</Button>}
    </FoldCard>
  );
}

function ContactsSection({ emergencyContacts }) {
  const saveSettings = useSaveSettings();
  const [contacts, setContacts] = useState(emergencyContacts.length ? emergencyContacts : [{ name: '', phone: '' }]);
  const change = (index, part) => setContacts(contacts.map((contact, n) => (n === index ? { ...contact, ...part } : contact)));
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
            <IconButton label={`Remove person ${index + 1}`} icon={X} className="-mx-2" onClick={() => setContacts(contacts.filter((_CONTACT, n) => n !== index))} />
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

function PauseCard({ pauses }) {
  const { save, busy } = useSave();
  const day = today();
  const paused = pauses.some(({ from, to }) => day >= from && (!to || day <= to));
  return (
    <FoldCard title="Pause">
      <p className="mb-3 text-sm text-soft">For holidays or rough days: no notifications, and nothing counts as missed.</p>
      <Button small variant={paused ? 'primary' : 'soft'} busy={busy} onClick={() => save(() => (paused ? api.remove('users/me/pause') : api.post('users/me/pause')))}>
        {!paused && <PauseCircle className="size-4" />}
        {paused ? 'End the pause' : 'Take a pause'}
      </Button>
    </FoldCard>
  );
}

function InstallCard() {
  const offered = useSyncExternalStore(subscribeToInstall, canInstall);
  if (isInstalled() || (!offered && !isIos())) return null;
  return (
    <FoldCard title="Put it on your home screen">
      {offered ? <Button small onClick={install}><Download className="size-4" />Install</Button> : <p>In Safari: tap Share, then "Add to Home Screen".</p>}
    </FoldCard>
  );
}

function PasswordSection() {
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

function ProfileSection({ user }) {
  const [name, setName] = useState(user.name);
  const { save } = useSave();
  return (
    <Section title="You" onSave={() => api.patch('users/me', { name })}>
      <TextField label="What should I call you?" required maxLength={100} value={name} onChange={setName} />
      <Group label="Appearance"><Choice options={MODES} value={user.colorMode} onChange={(colorMode) => save(() => api.patch('users/me', { colorMode }))} /></Group>
    </Section>
  );
}

export default function Settings() {
  const { user, logout } = useAuth();
  const { hash } = useLocation();
  const { settings } = user;

  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView();
  }, [hash]);

  return (
    <Page tone={COLOURS.settings} title="Settings" back="/" backOnPhone>
      <ProfileSection user={user} />
      <AboutSection aboutMe={settings.aboutMe} />
      <GoalSection goalText={settings.goalText} />
      <InstallCard />
      <AiStatusCard />
      <RhythmSection rhythm={settings.rhythm} />
      <WeekSection week={settings.week} />
      <TargetsSection targets={settings.targets} />
      <NotificationsSection settings={settings} />
      <ContactsSection emergencyContacts={settings.emergencyContacts} />
      <CalendarCard settings={user.settings} />
      <StravaSection />
      <PauseCard pauses={settings.pauses} />
      <PasswordSection />
      <Button variant="soft" onClick={logout}><LogOut className="size-5" />Sign out</Button>
    </Page>
  );
}
