import { Check } from 'lucide-react';

/** The round button that ticks off a row. */
export default function TickButton({ label, done, disabled, onClick }) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={done}
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className={`flex size-11 shrink-0 items-center justify-center rounded-full border-2 transition ${done ? 'border-accent bg-accent text-on-accent' : 'border-line hover:border-accent'}`}
    >
      {done && <Check className="size-5" strokeWidth={3} />}
    </button>
  );
}
