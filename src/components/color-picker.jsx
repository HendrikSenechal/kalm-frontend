import { Check } from 'lucide-react';
import { CALENDAR_COLORS, colorStyle } from '../lib/calendar-colors.js';

/** Google Calendar's colours, to pick one of. */
export default function ColorPicker({ label, value, onChange, disabled = false }) {
  return (
    <div role="radiogroup" aria-label={label} className="grid w-max grid-cols-6 gap-0.5">
      {CALENDAR_COLORS.map((color) => (
        <button key={color.value} type="button" role="radio" aria-checked={color.value === value} aria-label={color.label} title={color.label} disabled={disabled} onClick={() => onChange(color.value)} style={colorStyle(color.value)} className="flex size-11 items-center justify-center rounded-full transition hover:bg-shade">
          <span className="flex size-7 items-center justify-center rounded-full bg-accent text-on-accent">{color.value === value && <Check className="size-4.5" strokeWidth={3} />}</span>
        </button>
      ))}
    </div>
  );
}
