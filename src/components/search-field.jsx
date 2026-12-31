import { Search } from 'lucide-react';

/** `compact`: on a phone only the icon, where the word doesn't fit. */
export default function SearchField({ label, value, onChange, compact = false, className = '' }) {
  return (
    <div className={`relative ${className}`}>
      <Search aria-hidden="true" className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-soft sm:left-3.5" />
      <input type="search" className={`input pr-2! pl-9! sm:pl-10! ${compact ? 'max-sm:placeholder:text-transparent' : ''}`} value={value} onChange={(e) => onChange(e.target.value)} placeholder="Search" aria-label={label} />
    </div>
  );
}
