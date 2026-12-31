import { useState } from 'react';

const initials = (name) => name.trim().split(/\s+/).slice(0, 2).map((word) => word[0]).join('').toUpperCase();

/** Someone's photo (`src`) or, without one or offline, their initials. */
export default function Avatar({ name, src, className = 'size-11', look = 'bg-accent-soft' }) {
  // The one that couldn't be loaded
  const [failed, setFailed] = useState(null);
  return (
    <span aria-hidden="true" className={`flex shrink-0 items-center justify-center overflow-hidden rounded-full font-bold ${look} ${className}`}>
      {src && src !== failed ? <img src={src} alt="" className="size-full object-cover" onError={() => setFailed(src)} /> : initials(name)}
    </span>
  );
}
