// Steps the backend keeps in the morning and evening routine: they move, but can't be
// removed. The goal is only there when there's a text for it in the settings.
export const SLEEP_STEP = 'sleep';
export const AFFIRMATIONS_STEP = 'affirmations';
export const GOAL_STEP = 'goal';
export const JOURNAL_STEP = 'journal';

/** How long the steps with minutes take together: "45 min", "1 h 5 min". */
export function totalTime(steps) {
  const total = steps.reduce((sum, { minutes }) => sum + (Number(minutes) || 0), 0);
  const hours = Math.floor(total / 60);
  return [hours && `${hours} h`, (total % 60 || !hours) && `${total % 60} min`].filter(Boolean).join(' ');
}
