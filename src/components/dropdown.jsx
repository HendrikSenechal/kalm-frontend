import { Fragment, useEffect, useId, useRef, useState } from 'react';
import { Check, ChevronDown } from 'lucide-react';
import { useMenuPlace } from '../lib/menu-place.js';

const LOOKS = {
  pill: 'min-h-10 rounded-full border border-accent/25 bg-accent-soft pr-2.5 pl-3 text-sm sm:pr-3 sm:pl-4 font-bold text-ink transition hover:border-accent/50 in-data-[mode=dark]:text-white',
  field: 'input min-h-11 justify-between text-left',
};

const Dot = ({ tone }) => tone && <span aria-hidden="true" className={`${tone} size-3.5 shrink-0 rounded-full border border-card bg-accent`} />;

/**
 * One choice out of a few, in a menu. `options`: { value, label }, with a
 * `group` for a heading above the first of each and a
 * `tone` for a dot in that colour, and a `short` label for the button on a phone. As a field in a form it takes
 * the `id` of its label; elsewhere it's a pill with a `label` of its own.
 */
export default function Dropdown({ id: fieldId, label, options, value, onChange, look = 'pill', className = '' }) {
  const id = useId();
  const root = useRef(null);
  const menu = useRef(null);
  const [open, setOpen] = useState(false);
  // The option the arrow keys are on
  const [active, setActive] = useState(0);
  const chosen = options.findIndex((option) => option.value === value);

  useEffect(() => {
    if (!open) return undefined;
    const close = (e) => !root.current.contains(e.target) && setOpen(false);
    document.addEventListener('pointerdown', close);
    return () => document.removeEventListener('pointerdown', close);
  }, [open]);

  useMenuPlace({ open, root, menu, fixedWidth: look === 'field' });

  useEffect(() => {
    if (open) menu.current.querySelector(`[data-index="${active}"]`)?.scrollIntoView({ block: 'nearest' });
  }, [open, active]);

  const show = () => {
    // Safari doesn't give it the focus on a tap, and the keys need it
    root.current.querySelector('button').focus({ preventScroll: true });
    setActive(Math.max(chosen, 0));
    setOpen(true);
  };
  const pick = (index) => {
    setOpen(false);
    if (index !== chosen) onChange(options[index].value);
  };

  const onKeyDown = (e) => {
    const last = options.length - 1;
    const to = { ArrowDown: Math.min(active + 1, last), ArrowUp: Math.max(active - 1, 0), Home: 0, End: last }[e.key];
    if (!open) {
      if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
      e.preventDefault();
      show();
    } else if (to !== undefined) {
      e.preventDefault();
      setActive(to);
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      pick(active);
    } else if (e.key === 'Escape') {
      e.preventDefault();
      setOpen(false);
    }
  };

  return (
    <div ref={root} className={`relative ${className}`} onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setOpen(false)}>
      <button
        id={fieldId}
        type="button"
        role="combobox"
        aria-label={label}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={id}
        aria-activedescendant={open ? `${id}-${active}` : undefined}
        onClick={() => (open ? setOpen(false) : show())}
        onKeyDown={onKeyDown}
        className={`flex max-w-full items-center gap-1.5 sm:gap-2 ${LOOKS[look]}`}
      >
        <span className="flex min-w-0 items-center gap-2.5"><Dot tone={options[chosen]?.tone} />{options[chosen]?.short && <span className="truncate sm:hidden">{options[chosen].short}</span>}<span className={`truncate ${options[chosen]?.short ? 'max-sm:hidden' : ''}`}>{options[chosen]?.label}</span></span>
        <ChevronDown aria-hidden="true" className={`size-4 shrink-0 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <ul ref={menu} id={id} popover="manual" role="listbox" aria-label={label} className="fixed inset-auto m-0 w-max min-w-44 animate-rise overflow-y-auto overscroll-contain rounded-card border border-line bg-card p-1.5 text-ink shadow-xl">
          {options.map((option, index) => (
            <Fragment key={option.value ?? ''}>
              {option.group && option.group !== options[index - 1]?.group && <li role="presentation" className="px-3 pt-3 pb-1 text-xs font-bold text-soft">{option.group}</li>}
              <li
                id={`${id}-${index}`}
                data-index={index}
                role="option"
                aria-selected={index === chosen}
                // The button keeps the focus
                onMouseDown={(e) => e.preventDefault()}
                onPointerEnter={() => setActive(index)}
                onClick={() => pick(index)}
                className={`flex min-h-11 cursor-pointer items-center justify-between gap-4 rounded-xl px-3 py-2 font-bold ${index === chosen ? 'bg-accent text-on-accent' : index === active ? 'bg-shade' : ''}`}
              >
                <span className="flex min-w-0 items-center gap-2.5"><Dot tone={option.tone} /><span className="min-w-0 wrap-break-word">{option.label}</span></span>
                {index === chosen && <Check aria-hidden="true" className="size-4 shrink-0" strokeWidth={3} />}
              </li>
            </Fragment>
          ))}
        </ul>
      )}
    </div>
  );
}
