import { TONES } from './tones.js';

// The list you had open, to open Notes with again
export const LAST_LIST = 'kalmNotesList';

export const NOTE_TONES = [
  { value: 'yellow', label: 'Yellow' }, { value: 'amber', label: 'Amber' }, { value: 'orange', label: 'Orange' }, { value: 'red', label: 'Red' },
  { value: 'salmon', label: 'Pink' }, { value: 'lilac', label: 'Lilac' }, { value: 'purple', label: 'Purple' }, { value: 'blue', label: 'Blue' },
  { value: 'peacock', label: 'Peacock' }, { value: 'teal', label: 'Teal' }, { value: 'green', label: 'Green' }, { value: 'mint', label: 'Mint' },
];

/** The colour of a list: `{ key, tone }` as the backend gives it. */
export const listTone = ({ key, tone }) => (tone ? `tone-${tone}` : TONES[key]);

const WORDS = {
  ideas: {
    archive: 'Idea archive',
    add: 'A new idea',
    search: 'Search your ideas',
    empty: 'Write down what you\'d still like in this app.',
    many: (count) => (count === 1 ? 'the idea that is done' : `all ${count} ideas that are done`),
    back: 'Untick an idea to put it back on your list.',
  },
  reading: {
    archive: 'What you\'ve read',
    add: 'Title',
    search: 'Search your reading list',
    empty: 'Write down what you\'d like to read.',
    many: (count) => (count === 1 ? 'the one you\'ve read' : `all ${count} you've read`),
    back: 'Untick something to put it back on your list.',
  },
};

/** What a list says; your own ones all say the same. */
export const wordsOf = ({ key, name }) => WORDS[key] ?? {
  archive: `${name}: archive`,
  add: 'Something new',
  search: `Search ${name}`,
  empty: `Nothing on ${name} yet.`,
  many: (count) => (count === 1 ? 'the one that is done' : `all ${count} that are done`),
  back: 'Untick something to put it back on your list.',
};
