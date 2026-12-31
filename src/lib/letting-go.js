// What goes with "letting go" (the backend calls it a quit)

export const TRIGGERS = ['bored', 'stressed', 'lonely', 'tired', 'sad', 'anxious', 'on my phone', 'in bed', 'with friends', 'celebrating'];

// Stopping these at once can be dangerous for who uses them a lot
const WITHDRAWAL = /\b(alcohol\w*|drinking|booze|beers?|wine|liquor|spirits|drank|drinken|bier|wijn|benzo\w*|xanax|valium|sleeping pills?|slaappillen)\b/i;
export const needsDoctor = (name) => WITHDRAWAL.test(name);

export const daysText = (days) => (days === 1 ? '1 day' : `${days} days`);

const STEPS = [
  { id: 'notice', text: 'You noticed it. You don\'t have to do anything with it.', seconds: null },
  { id: 'breathe', text: 'Breathe in, and out more slowly. Just this minute.', seconds: 60 },
  { id: 'wave', text: 'Where do you feel it in your body? Watch it like a wave: it rises, and it passes.', seconds: 120 },
];

/** What to walk through when an urge comes up, with your own why and plan. */
export const urgeSteps = ({ reason, plan }) => [
  ...STEPS,
  ...(reason ? [{ id: 'reason', text: `Your why: ${reason}`, seconds: null }] : []),
  { id: 'plan', text: plan ? `Now do this: ${plan}` : 'Now go somewhere else: another room, outside, or call someone.', seconds: null },
];
