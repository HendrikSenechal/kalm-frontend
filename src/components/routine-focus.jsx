import { useRef, useState } from 'react';
import { Leaf } from 'lucide-react';
import * as api from '../api/index.js';
import { useAuth } from '../contexts/auth.js';
import { A_DAY, affirmationsFor, markSaid, trialAffirmations } from '../lib/affirmations.js';
import { AFFIRMATIONS_STEP, GOAL_STEP, JOURNAL_STEP, SLEEP_STEP } from '../lib/routine.js';
import { useSave } from '../lib/save.js';
import FocusMode from './focus-mode.jsx';
import JournalStep from './journal-step.jsx';
import MoodCheck from './mood-check.jsx';
import SleepScore from './sleep-score.jsx';
import { Button, LinkButton, MoodPicker } from './ui.jsx';
import { TONES } from '../lib/tones.js';

// What the rest of the check-in is about, for after the routine
const CHECK_INS = { morning: 'Add your night and priorities', evening: 'Look back on your day' };

/**
 * Walks through what's left of a routine; every step counts straight away. A
 * morning or evening one starts with how you feel, once a day. The
 * affirmations in it are five screens, but one step; the goal shows the text
 * of the settings. The sleep score and the journal can't be skipped.
 * `trial` shows all of it from the start, and saves nothing.
 */
export default function RoutineFocus({ routine, day, checkins, trial = false, onClose }) {
  const { save } = useSave();
  const { user } = useAuth();
  const moment = routine.timeOfDay;
  const checkIn = CHECK_INS[moment];
  const [asksMood] = useState(() => Boolean(checkIn) && (trial || !checkins.some((row) => row.moment === moment)));
  const [trialMood, setTrialMood] = useState(null);
  // What's left when it opens: the list doesn't change while going through it
  const steps = useRef(routine.steps.filter(({ id }) => trial || !routine.done.includes(id)));
  const done = useRef(routine.done);
  const [toSay] = useState(() => {
    if (!steps.current.some(({ id }) => id === AFFIRMATIONS_STEP)) return [];
    return trial ? trialAffirmations() : affirmationsFor(day);
  });

  // Fewer than five left: some were said before
  const said = useRef(toSay.length < A_DAY);

  const finish = (id) => {
    done.current = [...done.current, id];
    save(() => api.put(`routines/${routine.id}/log`, { day, done: done.current }));
  };
  // Skipping some is fine, skipping all of them leaves the step open
  const leave = (text) => {
    if (said.current && text === toSay.at(-1)) finish(AFFIRMATIONS_STEP);
  };
  const onStep = (id) => {
    if (trial) return;
    if (!toSay.includes(id)) {
      finish(id);
      return;
    }
    markSaid(id);
    said.current = true;
    leave(id);
  };
  const onSkip = (id) => !trial && leave(id);

  const screensOf = ({ id, name, minutes }) => {
    if (id === AFFIRMATIONS_STEP) return toSay.map((text, index) => ({ id: text, text: `“${text}”`, hint: `Say it until you believe it, ${index + 1} of ${toSay.length}`, button: 'I said it', group: id }));
    if (id === SLEEP_STEP) return { id, required: true, content: (next) => <SleepScore day={day} trial={trial} onDone={next} /> };
    if (id === JOURNAL_STEP) return { id, required: true, content: (next) => <JournalStep day={day} moment={moment} trial={trial} onDone={next} /> };
    if (id === GOAL_STEP) return { id, text: user.settings.goalText, hint: 'Read your goal out loud', button: 'I read it' };
    return { id, text: name, seconds: minutes ? minutes * 60 : null };
  };

  return (
    <FocusMode
      tone={TONES.routines}
      title={trial ? `Test: ${routine.name}` : routine.name}
      steps={steps.current.flatMap(screensOf)}
      onStep={onStep}
      onSkip={onSkip}
      onClose={onClose}
      before={asksMood && (
        <>
          <p className="text-2xl font-bold">How do you feel?</p>
          {trial ? <div className={`${TONES.mood} w-full`}><MoodPicker value={trialMood} onChange={setTrialMood} /></div> : <MoodCheck day={day} moment={moment} checkins={checkins} />}
        </>
      )}
    >
      <span className="flex size-20 items-center justify-center rounded-full bg-accent-soft text-accent-ink"><Leaf className="size-9" /></span>
      <p className="text-2xl font-bold">That was your {routine.name.toLowerCase()}.</p>
      {trial && <p className="text-soft">This was a test, nothing was saved.</p>}
      {checkIn && !trial && <LinkButton variant="soft" to={`/check-in/${moment}`}>{checkIn}</LinkButton>}
      <Button onClick={onClose}>Close</Button>
    </FocusMode>
  );
}
