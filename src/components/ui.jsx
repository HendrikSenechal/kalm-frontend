import { useEffect, useId, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, LoaderCircle, Mic, Square, TriangleAlert, X } from 'lucide-react';
import { MOODS } from '../lib/options.js';
import { speechSupported, useSpeech } from '../lib/speech.js';
import { errorText } from '../lib/toast.js';

const VARIANTS = {
  primary: 'bg-accent text-on-accent hover:opacity-90',
  soft: 'bg-shade text-ink hover:opacity-80',
  ghost: 'text-soft hover:bg-shade hover:text-ink',
};
const buttonClass = (variant, small) =>
  `inline-flex shrink-0 items-center justify-center gap-2 rounded-full font-bold transition disabled:cursor-not-allowed disabled:opacity-50 ${small ? 'min-h-10 px-4 text-sm' : 'min-h-12 px-6'} ${VARIANTS[variant]}`;

export function Button({ variant = 'primary', small = false, busy = false, className = '', children, ...props }) {
  return (
    <button type="button" {...props} disabled={props.disabled || busy} className={`${buttonClass(variant, small)} ${className}`}>
      {busy && <LoaderCircle className="size-4 animate-spin" />}
      {children}
    </button>
  );
}

export function LinkButton({ variant = 'primary', small = false, className = '', ...props }) {
  return <Link {...props} className={`${buttonClass(variant, small)} ${className}`} />;
}

export function IconButton({ label, icon: Icon, className = '', ...props }) {
  return (
    <button type="button" aria-label={label} title={label} {...props} className={`flex size-11 shrink-0 items-center justify-center rounded-full text-soft transition hover:bg-shade hover:text-ink disabled:opacity-40 ${className}`}>
      <Icon className="size-5" />
    </button>
  );
}

export function Card({ as: Tag = 'section', className = '', ...props }) {
  return <Tag {...props} className={`rounded-card border border-line bg-card p-4 ${className}`} />;
}

export function CardTitle({ children, action, icon }) {
  return (
    <div className="mb-3 flex min-h-8 items-center justify-between gap-3">
      <h2 className="flex min-w-0 items-center gap-2.5 font-bold">
        {icon && <Badge icon={icon} className="size-8" />}
        {children}
      </h2>
      {action}
    </div>
  );
}

/** A round icon in the colour of what it belongs to. */
export function Badge({ icon: Icon, tone = '', quiet = false, className = 'size-10' }) {
  return (
    <span className={`${tone} flex shrink-0 items-center justify-center rounded-full ${quiet ? 'bg-accent-soft text-accent-ink' : 'bg-accent text-on-accent'} ${className}`}>
      <Icon className="size-1/2" />
    </span>
  );
}

/**
 * A screen: its title, a way back and what goes on the right. `fill`: as high
 * as the window. `backOnPhone`: only there, for what's in the navigation on a computer.
 */
export function Page({ title, back, backOnPhone = false, action, tone = '', fill = false, children }) {
  return (
    <div data-fill={fill || undefined} className={`${tone} flex animate-rise flex-col gap-4 ${fill ? 'grow' : ''}`}>
      <header className="flex min-h-12 items-center gap-1">
        {back && (
          <Link to={back} aria-label="Back" className={`-ml-3 flex size-11 shrink-0 items-center justify-center rounded-full text-soft hover:bg-shade hover:text-ink ${backOnPhone ? 'md:hidden' : ''}`}>
            <ArrowLeft className="size-5" />
          </Link>
        )}
        <h1 className="min-w-0 grow text-2xl font-bold wrap-break-word">{title}</h1>
        {action}
      </header>
      {children}
    </div>
  );
}

export function Loader() {
  return (
    <div className="flex justify-center p-10 text-accent-ink" role="status">
      <LoaderCircle className="size-7 animate-spin" />
      <span className="sr-only">Loading</span>
    </div>
  );
}

/** What went wrong, where something is missing because of it. For the rest: lib/toast.js. */
export function ErrorMessage({ error }) {
  if (!error) return null;
  return (
    <p role="alert" className="tone-salmon flex items-start gap-2 rounded-xl bg-accent-soft px-4 py-3 text-sm">
      <TriangleAlert className="mt-0.5 size-4 shrink-0" />
      <span className="min-w-0 wrap-break-word">{errorText(error)}</span>
    </p>
  );
}

/** What a screen shows while its data loads, or when that failed. */
export function Waiting({ error }) {
  return error ? <ErrorMessage error={error} /> : <Loader />;
}

export function Empty({ children }) {
  return <p className="px-2 py-6 text-center text-soft">{children}</p>;
}

/** A label with its input; `children` gets the id. */
export function Field({ label, hint, children }) {
  const id = useId();
  return (
    <div className="min-w-0">
      <label htmlFor={id} className="mb-1.5 block text-sm font-bold">{label}</label>
      {children(id)}
      {hint && <p className="mt-1 text-xs text-soft">{hint}</p>}
    </div>
  );
}

/** A group of buttons with a name above it. */
export function Group({ label, hint, children }) {
  const id = useId();
  return (
    <div role="group" aria-labelledby={id} className="min-w-0">
      <p id={id} className="mb-1.5 text-sm font-bold">{label}</p>
      {children}
      {hint && <p className="mt-1 text-xs text-soft">{hint}</p>}
    </div>
  );
}

export function TextField({ label, hint, value, onChange, ...props }) {
  return (
    <Field label={label} hint={hint}>
      {(id) => <input id={id} className="input" value={value ?? ''} onChange={(e) => onChange(e.target.value)} {...props} />}
    </Field>
  );
}

export function NumberField({ step = 1, ...props }) {
  return <TextField type="number" inputMode={step < 1 ? 'decimal' : 'numeric'} min={0} step={step} {...props} />;
}

/** A longer text, typed or spoken. */
export function NoteField({ label, value, onChange, rows = 3, ...props }) {
  // A low one has the microphone beside the text, not on a line of its own
  const low = rows < 3;
  return (
    <Field label={label}>
      {(id) => (
        // The box is around both, so the text never runs behind the microphone
        <div className={`input overflow-hidden p-0! ${low ? 'flex items-end' : ''} focus-within:outline-2 focus-within:-outline-offset-1 focus-within:outline-accent-ink`}>
          <textarea id={id} className={`block w-full min-w-0 resize-y bg-transparent px-3 pt-2.5 outline-none placeholder:text-soft ${low ? 'pb-2.5' : 'pb-1'}`} rows={rows} value={value ?? ''} onChange={(e) => onChange(e.target.value)} {...props} />
          <div className="flex shrink-0 flex-wrap items-center justify-end px-1.5">
            <MicButton onText={(text) => onChange(value ? `${value.trimEnd()} ${text}` : capitalised(text))} withLabel={!low} />
          </div>
        </div>
      )}
    </Field>
  );
}
const capitalised = (text) => text.charAt(0).toUpperCase() + text.slice(1);

/** To speak instead of type, in English or Dutch. */
export function MicButton({ onText, withLabel = false }) {
  const { listening, error, toggle, language, switchLanguage } = useSpeech(onText);
  if (!speechSupported) return null;
  const Icon = listening ? Square : Mic;
  return (
    <>
      <div className="flex shrink-0 items-center">
        <button
          type="button"
          onClick={toggle}
          aria-pressed={listening}
          aria-label={listening ? 'Stop listening' : 'Speak'}
          className={`flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-full text-sm font-bold transition ${listening ? 'bg-accent-soft px-3 text-accent-ink' : 'text-soft hover:text-ink'}`}
        >
          <Icon className="size-5" />
          {withLabel && (listening ? 'Listening, tap to stop' : 'Speak')}
        </button>
        <button
          type="button"
          onClick={switchLanguage}
          aria-label={`You speak ${language.name}. Change language`}
          title={`You speak ${language.name}`}
          className="flex min-h-11 min-w-9 items-center justify-center rounded-full text-xs font-bold text-soft transition hover:text-ink"
        >
          {language.short}
        </button>
      </div>
      {error && <p role="alert" className="text-xs text-soft">{error}</p>}
    </>
  );
}

const chipClass = (on) =>
  `min-h-10 rounded-full border px-4 text-sm font-bold transition ${on ? 'border-accent bg-accent-soft text-ink' : 'border-line bg-card text-soft hover:text-ink'}`;

/** One out of a few; tapping the chosen one again clears it with `clearable`. */
export function Choice({ options, value, onChange, clearable = false }) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((option) => (
        <button key={option.value} type="button" aria-pressed={value === option.value} onClick={() => onChange(clearable && value === option.value ? null : option.value)} className={chipClass(value === option.value)}>
          {option.label}
        </button>
      ))}
    </div>
  );
}

/** Any number out of a list; `addable`: also your own words. */
export function Tags({ options, value, onChange, addable }) {
  const [own, setOwn] = useState('');
  const all = [...new Set([...options, ...value])];
  const toggle = (tag) => onChange(value.includes(tag) ? value.filter((other) => other !== tag) : [...value, tag]);
  const add = () => {
    const tag = own.trim().toLowerCase();
    if (tag && !value.includes(tag)) onChange([...value, tag]);
    setOwn('');
  };
  return (
    <div className="flex flex-wrap gap-2">
      {all.map((tag) => (
        <button key={tag} type="button" aria-pressed={value.includes(tag)} onClick={() => toggle(tag)} className={chipClass(value.includes(tag))}>
          {tag}
        </button>
      ))}
      {addable && (
        <input
          aria-label={addable}
          placeholder={addable}
          maxLength={40}
          value={own}
          onChange={(e) => setOwn(e.target.value)}
          onBlur={add}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              add();
            }
          }}
          className="min-h-10 w-36 rounded-full border border-dashed border-line bg-transparent px-4 text-sm placeholder:text-soft"
        />
      )}
    </div>
  );
}

/** The five faces, from very low to great. */
export function MoodPicker({ value, onChange, disabled }) {
  return (
    <div className="grid grid-cols-5 gap-1.5">
      {MOODS.map(({ value: mood, label, icon: Icon }) => (
        <button key={mood} type="button" disabled={disabled} aria-pressed={value === mood} onClick={() => onChange(mood)} className={`flex min-h-16 flex-col items-center justify-center gap-1 rounded-2xl text-xs font-bold transition ${value === mood ? 'bg-accent text-on-accent' : 'text-soft hover:bg-shade hover:text-ink'}`}>
          <Icon className="size-7" strokeWidth={1.75} />
          {label}
        </button>
      ))}
    </div>
  );
}

/** 1 to 5, with what the ends mean; tapping again clears it. */
export function ScalePicker({ value, onChange, low, high }) {
  return (
    <>
      <div className="grid grid-cols-5 gap-2">
        {[1, 2, 3, 4, 5].map((number) => (
          <button key={number} type="button" aria-pressed={value === number} onClick={() => onChange(value === number ? null : number)} className={`min-h-11 rounded-xl border font-bold transition ${value === number ? 'border-accent bg-accent-soft text-ink' : 'border-line bg-card text-soft hover:text-ink'}`}>
            {number}
          </button>
        ))}
      </div>
      <div aria-hidden="true" className="mt-1 flex justify-between text-xs text-soft">
        <span>{low}</span>
        <span>{high}</span>
      </div>
    </>
  );
}

export function Switch({ label, checked, onChange }) {
  return (
    <label className="relative flex min-h-11 items-center justify-between gap-4">
      <span className="font-bold">{label}</span>
      <input type="checkbox" role="switch" checked={checked} onChange={(e) => onChange(e.target.checked)} className="peer sr-only" />
      <span aria-hidden="true" className="relative h-7 w-12 shrink-0 rounded-full bg-line transition peer-checked:bg-accent peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent-ink after:absolute after:top-1 after:left-1 after:size-5 after:rounded-full after:bg-card after:transition peer-checked:after:translate-x-5" />
    </label>
  );
}

/** How far along; over the target is just full, never a warning. */
export function Progress({ value, max, label }) {
  const share = max ? Math.min(1, value / max) : 0;
  return (
    <div role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={max ?? 0} aria-valuenow={Math.min(value, max ?? 0)} className="h-2 overflow-hidden rounded-full bg-shade">
      <div className="h-full rounded-full bg-accent transition-[width] duration-500" style={{ width: `${share * 100}%` }} />
    </div>
  );
}

/** A panel from the bottom (in the middle on a computer). */
/** `away`: out of sight, but still there: what you drag out of it has to stay in the page. */
export function Sheet({ title, onClose, children, footer, tone = '', away = false }) {
  const ref = useRef(null);
  const id = useId();

  useEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    // The screen behind it stays where it is
    document.documentElement.style.overflow = 'hidden';
    return () => {
      document.documentElement.style.overflow = '';
      dialog.close();
    };
  }, []);
  useEffect(() => {
    if (away) ref.current.close();
  }, [away]);

  return (
    <dialog
      ref={ref}
      aria-labelledby={id}
      onCancel={(e) => {
        // Not the confirm dialog on top of it, nor closing a file picker
        if (e.target !== ref.current) return;
        e.preventDefault();
        onClose();
      }}
      className={`${tone} mx-auto mt-auto mb-0 max-h-[92dvh] w-full max-w-lg flex-col overflow-hidden rounded-t-3xl bg-paper p-0 text-ink shadow-xl backdrop:bg-black/40 open:flex open:animate-rise sm:mb-auto sm:rounded-3xl`}
    >
      <header className="flex shrink-0 items-center justify-between gap-3 py-2 pr-2 pl-5">
        <h2 id={id} className="text-lg font-bold">{title}</h2>
        <IconButton label="Close" icon={X} onClick={onClose} />
      </header>
      {/* Relative: a hidden checkbox scrolls along, else a click on it shifts the whole sheet */}
      <div className="relative min-h-0 overflow-y-auto overscroll-contain px-5 pt-1 pb-5">{children}</div>
      {footer && <footer className="shrink-0 border-t border-line px-5 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">{footer}</footer>}
    </dialog>
  );
}
