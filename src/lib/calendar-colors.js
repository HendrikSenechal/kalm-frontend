// Google Calendar's own colours, in the order of its menu: six in a row
export const CALENDAR_COLORS = [
  ['radicchio', '#ad1457'], ['tangerine', '#f4511e'], ['citron', '#e4c441'], ['basil', '#0b8043'], ['blueberry', '#3f51b5'], ['grape', '#8e24aa'],
  ['cherry', '#d81b60', 'Cherry blossom'], ['pumpkin', '#ef6c00'], ['avocado', '#c0ca33'], ['eucalyptus', '#009688'], ['lavender', '#7986cb'], ['cocoa', '#795548'],
  ['tomato', '#d50000'], ['mango', '#f09300'], ['pistachio', '#7cb342'], ['peacock', '#039be5'], ['wisteria', '#b39ddb'], ['graphite', '#616161'],
  ['flamingo', '#e67c73'], ['banana', '#f6bf26'], ['sage', '#33b679'], ['cobalt', '#4285f4'], ['amethyst', '#9e69af'], ['birch', '#a79b8e'],
].map(([value, hex, label = value.charAt(0).toUpperCase() + value.slice(1)]) => ({ value, hex, label }));

export const DEFAULT_COLOR = 'peacock';

const DARK = '#1c1815';
const LIGHT = '#ffffff';
const luminance = (hex) => {
  const [r, g, b] = [1, 3, 5].map((at) => {
    const part = parseInt(hex.slice(at, at + 2), 16) / 255;
    return part <= 0.04045 ? part / 12.92 : ((part + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a, b) => {
  const [low, high] = [luminance(a), luminance(b)].sort((x, y) => x - y);
  return (high + 0.05) / (low + 0.05);
};

/** As a tone of the app (src/index.css), but for one of these: a `style`. */
export function colorStyle(value) {
  const { hex } = CALENDAR_COLORS.find((color) => color.value === value) ?? CALENDAR_COLORS.find((color) => color.value === DEFAULT_COLOR);
  return {
    '--accent': hex,
    '--on-accent': contrast(hex, LIGHT) >= contrast(hex, DARK) ? LIGHT : DARK,
    '--accent-soft': `color-mix(in srgb, ${hex} 25%, var(--card))`,
    '--accent-ink': `color-mix(in srgb, ${hex} 60%, var(--ink))`,
  };
}
