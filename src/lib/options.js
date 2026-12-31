import {
  Annoyed, Apple, Bike, Book, Brush, CircleDot, Coffee, Droplet, Dumbbell, Flower2, Footprints, Frown, Heart, House,
  Laugh, Leaf, Meh, Moon, Music, Pen, Phone, Pill, Salad, Smile, Sparkles, Star, Sunrise, Trophy, Volleyball,
} from 'lucide-react';

// The fixed lists, mirroring the backend's src/common/enums.ts

export const MOODS = [
  { value: 1, label: 'Very low', icon: Frown },
  { value: 2, label: 'Low', icon: Annoyed },
  { value: 3, label: 'Okay', icon: Meh },
  { value: 4, label: 'Good', icon: Smile },
  { value: 5, label: 'Great', icon: Laugh },
];
export const moodLabel = (value) => MOODS[Math.round(value) - 1]?.label ?? '';

export const FEELINGS = ['calm', 'content', 'grateful', 'focused', 'proud', 'tired', 'anxious', 'restless', 'overwhelmed', 'sad', 'lonely', 'angry'];
export const EVENING_FACTORS = ['late caffeine', 'screen time', 'stress', 'alcohol', 'late meal'];

export const TIMES_OF_DAY = [
  { value: 'morning', label: 'Morning' },
  { value: 'afternoon', label: 'Afternoon' },
  { value: 'evening', label: 'Evening' },
  { value: 'anytime', label: 'Any time' },
];

export const FREQUENCIES = [
  { value: 'daily', label: 'Every day' },
  { value: 'weekdays', label: 'On set days' },
  { value: 'weekly', label: 'Times a week' },
  { value: 'interval', label: 'Every few days' },
];
export const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((label, index) => ({ value: index + 1, label }));

export function describeFrequency({ frequency, weekdays, every }) {
  switch (frequency) {
    case 'weekdays': return [...weekdays].sort().map((day) => WEEKDAYS[day - 1].label).join(', ');
    case 'weekly': return every === 1 ? 'Once a week' : `${every} times a week`;
    case 'interval': return every === 1 ? 'Every day' : `Every ${every} days`;
    default: return 'Every day';
  }
}

// The screens the assistant can send you to
export const SCREENS = {
  '/': 'Today', '/plan': 'your plan', '/todo': 'your to-dos and goals', '/todo/archive': 'your archive', '/journal': 'your journal', '/track': 'Track', '/track/report': 'your weekly report', '/track/habits': 'your habits', '/track/routines': 'your routines', '/track/mood': 'your mood',
  '/track/sleep': 'your sleep', '/track/meals': 'your meals', '/track/sports': 'your sports', '/track/friends': 'your friends',
  '/track/letting-go': 'letting go', '/track/notes': 'your notes', '/track/notes/ideas': 'your app ideas', '/track/notes/reading': 'your reading list', '/track/ideas': 'your app ideas', '/track/reading': 'your reading list', '/guide': 'your guide book', '/notifications': 'your notifications', '/settings': 'the settings',
};

export const HABIT_ICONS = {
  star: Star, sunrise: Sunrise, moon: Moon, droplet: Droplet, flower: Flower2, leaf: Leaf, footprints: Footprints, dumbbell: Dumbbell,
  bike: Bike, pen: Pen, book: Book, music: Music, heart: Heart, home: House, brush: Brush, apple: Apple, salad: Salad, coffee: Coffee, pill: Pill, phone: Phone,
};
export const habitIcon = (name) => HABIT_ICONS[name] ?? Star;

export const MEAL_KINDS = [
  { value: 'breakfast', label: 'Breakfast' },
  { value: 'lunch', label: 'Lunch' },
  { value: 'dinner', label: 'Dinner' },
  { value: 'snack', label: 'Snack' },
];
export const MEAL_CONTEXTS = [
  { value: 'home', label: 'Home cooked' },
  { value: 'takeaway', label: 'Takeaway' },
  { value: 'out', label: 'Eating out' },
];

export const INTENSITIES = [
  { value: 'easy', label: 'Easy' },
  { value: 'moderate', label: 'Moderate' },
  { value: 'hard', label: 'Hard' },
];
const SPORT_ICONS = { running: Footprints, cycling: Bike, walking: Leaf, football: Volleyball };
export const sportIcon = (type) => SPORT_ICONS[type] ?? Dumbbell;
export const capital = (text) => text.charAt(0).toUpperCase() + text.slice(1);

export const GUIDE_TYPES = [
  { value: 'method', label: 'Method', plural: 'Methods', icon: Heart },
  { value: 'exercise', label: 'Exercise', plural: 'Exercises', icon: Flower2 },
  { value: 'insight', label: 'Insight', plural: 'Insights', icon: Sparkles },
  { value: 'trigger', label: 'Trigger', plural: 'Triggers', icon: CircleDot },
];
export const guideType = (value) => GUIDE_TYPES.find((type) => type.value === value) ?? GUIDE_TYPES[0];
export const GUIDE_SOURCES = [
  { value: 'me', label: 'Myself' },
  { value: 'therapist', label: 'My therapist' },
  { value: 'file', label: 'A file' },
  { value: 'photo', label: 'A photo' },
  { value: 'voice', label: 'Spoken' },
  { value: 'website', label: 'A website' },
];

export const FOOTBALL_KINDS = [
  { value: 'training', label: 'Training' },
  { value: 'match', label: 'Match', icon: Trophy },
];

// What you can choose for something in the planner, for its colour
export const PLAN_GROUPS = [
  { value: 'work', label: 'Work and study' },
  { value: 'sport', label: 'Sports' },
  { value: 'friends', label: 'Friends and family' },
  { value: 'journal', label: 'Journal' },
  { value: 'personal', label: 'Personal' },
];

// The shortest first, as in the backend
export const GOAL_TERMS = [
  { value: 'short', name: 'Short', label: 'Short-term', time: 'days', hint: 'Within days.', empty: 'What needs doing in the next few days?' },
  { value: 'medium', name: 'Medium', label: 'Medium-term', time: 'weeks', hint: 'Within weeks.', empty: 'What would you like to reach in the next weeks?' },
  { value: 'long', name: 'Long', label: 'Long-term', time: 'months', hint: 'Within months, or longer.', empty: 'Where would you like to be in a few months, or in a year?' },
];

/** Goals to pick from in a dropdown, under their terms. */
export const goalsByTerm = (goals) => GOAL_TERMS.flatMap(({ value, label }) => goals.filter(({ term }) => term === value).map(({ id, title }) => ({ value: id, label: title, group: label })));

// Someone to call: who they are says for what they're the right one
export const CONTACT_KINDS = [
  { value: null, label: 'Category' },
  { value: 'friend', label: 'Friend' },
  { value: 'family', label: 'Family' },
  { value: 'therapist', label: 'Therapist' },
  { value: 'helpline', label: 'Helpline' },
];
