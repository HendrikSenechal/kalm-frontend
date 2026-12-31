// What the morning routine has you say. In plain, believable words on purpose:
// big claims you don't believe can make a low day worse (Wood e.a., 2009).
export const AFFIRMATIONS = [
  // Worth
  'I matter, also on days when I get little done.',
  'I don\'t have to earn my place here.',
  'I am allowed to take up space.',
  'My worth doesn\'t depend on what others think of me.',
  'I am more than my mistakes.',
  'I can be a work in progress and still be good enough.',
  'I bring something to the people around me.',
  'I am allowed to be proud of small things.',
  'I don\'t have to be perfect to be loved.',
  'My feelings count.',
  'I have good qualities, even when I forget them.',
  'I am allowed to be myself today.',
  'I deserve the kindness I give to others.',
  // Kindness to myself
  'I can talk to myself like I would to a good friend.',
  'I am allowed to go gently today.',
  'I am learning to be on my own side.',
  'Being hard on myself is a habit, and habits can change.',
  'I did what I could with what I knew then.',
  'I can forgive myself and still learn from it.',
  'I am allowed to rest before I am exhausted.',
  'I can be patient with myself.',
  'I don\'t have to figure everything out today.',
  'I may ask for what I need.',
  'I am allowed to say no.',
  'I can be sad and still take care of myself.',
  'Taking care of myself comes first, and that isn\'t selfish.',
  // Calm
  'I can take this day one moment at a time.',
  'A feeling is a visitor, and it will move on.',
  'I have got through hard days before.',
  'I can breathe slowly, and start again from there.',
  'Not every thought I have is true.',
  'I can feel nervous and do it anyway.',
  'I don\'t have to react right away.',
  'I can let go of what isn\'t mine to carry.',
  'I can handle more than my worries tell me.',
  'Right here, right now, I am okay enough.',
  'I can come back to my breath whenever I want.',
  'I don\'t need to solve tomorrow this morning.',
  'I can make room for this feeling without following it.',
  'My pace is a good pace.',
  // Small steps
  'One small step today is enough.',
  'I can start before I feel ready.',
  'Done is better than perfect.',
  'I can always begin again, also in the middle of the day.',
  'I choose what gets my attention first.',
  'Showing up counts.',
  'I am building something, a little every day.',
  'A slow day is still a day forward.',
  'I can do hard things in small pieces.',
  'I keep the promises I make to myself, one at a time.',
  'Five minutes of something is more than nothing.',
  'I don\'t have to do it all, only the next thing.',
  'What I do today helps the me of tomorrow.',
  'I can finish what I start, step by step.',
  // Work, school and learning
  'I am able to learn things that are hard for me now.',
  'Asking for help is a way of moving forward.',
  'I can do focused work, and then really stop.',
  'My work doesn\'t have to be perfect to be good.',
  'I am allowed to not know something yet.',
  'Mistakes show me where to look next.',
  'I have finished difficult things before.',
  'I can be ambitious and kind to myself at the same time.',
  'I bring my own way of looking at things.',
  'My effort counts, also when nobody sees it.',
  'I am allowed to take breaks.',
  'I get a little better at this every time I try.',
  // Letting go and new habits
  'An urge is a wave, and I can let it pass.',
  'I decide what I do next.',
  'One slip doesn\'t undo what I have built.',
  'I am stronger than an urge that lasts a few minutes.',
  'I am making room for things that are good for me.',
  'I can choose what I want most over what I want now.',
  'Every time I wait, I practise being free.',
  'I am not my habits. I can change them.',
  'I can be honest with myself without shame.',
  'I know why I started, and that still counts.',
  // Body
  'My body works hard for me, and I can be kind to it.',
  'I eat to take care of myself.',
  'I am allowed to enjoy my food.',
  'Moving my body can be a gift, not a punishment.',
  'I can listen when my body asks for rest.',
  'A good night starts with being kind to myself in the evening.',
  'My body doesn\'t have to look a certain way to be good to me.',
  'I can give my body water, air and a little movement today.',
  // Others
  'There are people who are glad I exist.',
  'I can reach out, also when it feels a bit awkward.',
  'I am allowed to need other people.',
  'I can be a good friend and still have limits.',
  'I don\'t have to carry this alone.',
  'I can let people see how I really am.',
  'I choose people who are good for me.',
  'A short message to someone can be enough today.',
  'I can listen without having to fix it.',
  'I am good company, also when I am quiet.',
  // Hope and joy
  'Something good can happen today.',
  'I can look for one nice thing today, however small.',
  'I am allowed to enjoy this day.',
  'My story isn\'t finished.',
  'Things can get lighter, a little at a time.',
  'I am allowed to want good things for myself.',
  'I can be grateful and still want more.',
  'I have come further than I sometimes see.',
  'There is room in my day for something that makes me smile.',
  'I can change my mind, and my direction.',
  'Today doesn\'t have to look like yesterday.',
  'I look forward to who I am becoming.',
  // Courage and trust
  'I trust myself to handle today.',
  'I can be scared and brave at the same time.',
  'I may take my own side in a conversation.',
  'I can make a decision with what I know now.',
  'I am allowed to try something new and be bad at it.',
  'I have survived all my worst days so far.',
  'I can stand still for a moment before I choose.',
  'What I think is worth saying.',
  'I can trust the small voice that wants good things for me.',
  'I am allowed to grow at my own speed.',
];

export const A_DAY = 5;
// Not again within this many: over a week and a half
const REST = 60;
const KEY = 'kalmAffirmations';

function read() {
  try {
    const kept = JSON.parse(localStorage.getItem(KEY));
    return { day: kept.day, texts: kept.texts ?? [], said: kept.said ?? [], recent: kept.recent ?? [] };
  } catch {
    return { day: null, texts: [], said: [], recent: [] };
  }
}

const write = (values) => localStorage.setItem(KEY, JSON.stringify(values));

/** `count` out of `all` at random, without those in `not`. */
export function pickRandom(all, count, not = []) {
  const left = all.filter((item) => !not.includes(item));
  return Array.from({ length: Math.min(count, left.length) }, () => left.splice(Math.floor(Math.random() * left.length), 1)[0]);
}

/** Five to try the routine with; the ones of the day stay as they are. */
export const trialAffirmations = () => pickRandom(AFFIRMATIONS, A_DAY);

/**
 * The five of this day that still have to be said; the same all day. All of
 * them when they were said, but the step still isn't done.
 */
export function affirmationsFor(day) {
  let kept = read();
  if (kept.day !== day) {
    const texts = pickRandom(AFFIRMATIONS, A_DAY, kept.recent);
    kept = { day, texts, said: [], recent: [...kept.recent, ...texts].slice(-REST) };
    write(kept);
  }
  const left = kept.texts.filter((text) => !kept.said.includes(text));
  return left.length ? left : kept.texts;
}

export function markSaid(text) {
  const kept = read();
  write({ ...kept, said: [...kept.said, text] });
}
