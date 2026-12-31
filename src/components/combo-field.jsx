import { useId, useRef, useState } from 'react';
import { ChevronDown, Plus } from 'lucide-react';
import { useMenuPlace } from '../lib/menu-place.js';

// Of the menu, for a small field
const LEAST_WIDTH = 220;

const same = (a, b) => a.trim().toLowerCase() === b.trim().toLowerCase();

/**
 * A text field that also has a menu: type something new, or pick one of
 * `options` (texts). What you type narrows the menu down.
 */
export default function ComboField({ id: fieldId, label, options, value, onChange, placeholder, maxLength }) {
  const id = useId();
  const root = useRef(null);
  const menu = useRef(null);
  const input = useRef(null);
  const [open, setOpen] = useState(false);
  // The one the arrow keys are on; -1: what you typed
  const [active, setActive] = useState(-1);
  // Only once you type: opened with something in it, it shows them all
  const [typed, setTyped] = useState(false);

  const query = typed ? value.trim().toLowerCase() : '';
  const shown = options.filter((option) => option.toLowerCase().includes(query));
  const isNew = Boolean(value.trim()) && !options.some((option) => same(option, value));
  const isOpen = open && (shown.length > 0 || isNew);
  useMenuPlace({ open: isOpen, root, menu, fixedWidth: true, leastWidth: LEAST_WIDTH });

  const show = () => {
    setTyped(false);
    setActive(-1);
    setOpen(true);
  };
  const pick = (option) => {
    onChange(option);
    setOpen(false);
  };
  const onKeyDown = (e) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (!isOpen) show();
      else setActive(Math.min(Math.max(active + (e.key === 'ArrowDown' ? 1 : -1), -1), shown.length - 1));
    } else if (e.key === 'Enter' && isOpen && active >= 0) {
      e.preventDefault();
      pick(shown[active]);
    } else if (e.key === 'Escape' && isOpen) {
      e.preventDefault();
      setOpen(false);
    }
  };

  return (
    <div ref={root} className="relative" onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setOpen(false)}>
      <input
        ref={input}
        id={fieldId}
        role="combobox"
        aria-label={label}
        aria-expanded={isOpen}
        aria-controls={id}
        aria-autocomplete="list"
        aria-activedescendant={isOpen && active >= 0 ? `${id}-${active}` : undefined}
        autoComplete="off"
        className="input pr-11"
        placeholder={placeholder}
        maxLength={maxLength}
        value={value}
        onClick={() => !open && show()}
        onChange={(e) => {
          onChange(e.target.value);
          setTyped(true);
          setActive(-1);
          setOpen(true);
        }}
        onKeyDown={onKeyDown}
      />
      <button
        type="button"
        tabIndex={-1}
        aria-label={`Show the options for ${label ?? 'this field'}`}
        // The field keeps the focus
        onMouseDown={(e) => e.preventDefault()}
        onClick={() => {
          input.current.focus();
          if (isOpen) setOpen(false);
          else show();
        }}
        className="absolute inset-y-0 right-0 flex w-11 items-center justify-center text-soft"
      >
        <ChevronDown className={`size-4 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>
      {isOpen && (
        <ul ref={menu} id={id} popover="manual" role="listbox" aria-label={label} className="fixed inset-auto m-0 animate-rise overflow-y-auto overscroll-contain rounded-card border border-line bg-card p-1.5 text-ink shadow-xl">
          {shown.map((option, index) => (
            <li
              key={option}
              id={`${id}-${index}`}
              role="option"
              aria-selected={same(option, value)}
              onMouseDown={(e) => e.preventDefault()}
              onPointerEnter={() => setActive(index)}
              onClick={() => pick(option)}
              className={`flex min-h-11 cursor-pointer items-center rounded-xl px-3 py-2 font-bold wrap-break-word ${same(option, value) ? 'bg-accent text-on-accent' : index === active ? 'bg-shade' : ''}`}
            >
              {option}
            </li>
          ))}
          {isNew && (
            <li role="presentation" onMouseDown={(e) => e.preventDefault()} onClick={() => pick(value.trim())} className="flex min-h-11 cursor-pointer items-center gap-2 rounded-xl px-3 py-2 text-accent-ink hover:bg-shade">
              <Plus className="size-4 shrink-0" />
              <span className="min-w-0 wrap-break-word">New: <strong>{value.trim()}</strong></span>
            </li>
          )}
        </ul>
      )}
    </div>
  );
}
