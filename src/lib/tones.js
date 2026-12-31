// Which colour of the wheel belongs to what (src/index.css has the colours).
// Put the class on an element, and everything in it follows.

export const TONES = {
  today: 'tone-orange',
  plan: 'tone-teal',
  todo: 'tone-blue',
  goals: 'tone-lilac',
  journal: 'tone-purple',
  habits: 'tone-green',
  routines: 'tone-mint',
  mood: 'tone-lilac',
  sleep: 'tone-blue',
  meals: 'tone-yellow',
  water: 'tone-teal',
  sports: 'tone-coral',
  friends: 'tone-salmon',
  lettingGo: 'tone-teal',
  assistant: 'tone-purple',
  guide: 'tone-amber',
  notes: 'tone-peacock',
  ideas: 'tone-amber',
  reading: 'tone-peacock',
  settings: 'tone-coral',
  // Only for people to call
  help: 'tone-red',
};

// A habit has the colour of its icon, so you pick both at once
const HABIT_TONES = {
  star: 'yellow', sunrise: 'orange', moon: 'blue', droplet: 'teal', flower: 'lilac', leaf: 'green', footprints: 'coral', dumbbell: 'red',
  bike: 'orange', pen: 'purple', book: 'blue', music: 'purple', heart: 'salmon', home: 'amber', brush: 'mint', apple: 'green', salad: 'mint', coffee: 'amber', pill: 'teal', phone: 'salmon',
};
export const habitTone = (icon) => `tone-${HABIT_TONES[icon] ?? 'green'}`;

// The planner's colours: `about` comes with every item from the backend
export const PLAN_TONES = { work: 'tone-green', sport: 'tone-orange', friends: TONES.friends, journal: TONES.journal, personal: 'tone-peacock' };
export const planTone = (about) => PLAN_TONES[about?.group] ?? PLAN_TONES.personal;
