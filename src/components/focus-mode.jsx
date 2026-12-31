import { useCallback, useEffect, useRef, useState } from 'react';
import { Check, Pause, Play, SkipForward, X } from 'lucide-react';
import { Button, IconButton } from './ui.jsx';

const clock = (seconds) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;

// Counts down on the real clock, so it stays right with the screen off
function useCountdown(seconds, autoStart, onDone) {
  const [left, setLeft] = useState(seconds);
  const [running, setRunning] = useState(autoStart && seconds > 0);
  const done = useRef(onDone);

  useEffect(() => {
    done.current = onDone;
  }, [onDone]);

  useEffect(() => {
    if (!running) return;
    const endsAt = Date.now() + left * 1000;
    const timer = setInterval(() => {
      const next = Math.max(0, Math.round((endsAt - Date.now()) / 1000));
      setLeft(next);
      if (next === 0) {
        clearInterval(timer);
        setRunning(false);
        navigator.vibrate?.(200);
        done.current?.();
      }
    }, 250);
    return () => clearInterval(timer);
    // `left` is where it starts again from, not a reason to restart
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running]);

  return { left, running, toggle: () => setRunning(!running) };
}

// From here a text gets smaller letters
const LONG = 160;

function Step({ step, autoStart, onNext, last }) {
  const { left, running, toggle } = useCountdown(step.seconds ?? 0, autoStart, autoStart ? onNext : undefined);
  if (step.content) return <div className="flex grow animate-rise flex-col items-center justify-center py-6">{step.content(onNext)}</div>;
  return (
    <div className="flex grow animate-rise flex-col items-center justify-center gap-8 py-6 text-center">
      {step.seconds ? (
        <button type="button" onClick={toggle} aria-label={running ? 'Pause the timer' : 'Start the timer'} className={`flex size-44 flex-col items-center justify-center gap-2 rounded-full bg-accent-soft text-ink ${running ? 'animate-breathe' : ''}`}>
          <span className="text-4xl font-bold tabular-nums">{clock(left)}</span>
          {running ? <Pause className="size-5" /> : <Play className="size-5" />}
        </button>
      ) : null}
      <p aria-live="polite" className={`max-w-md font-bold wrap-break-word whitespace-pre-line ${step.text.length > LONG ? 'text-lg' : 'text-2xl'}`}>
        {step.hint && <span className="mb-4 block text-base font-normal text-soft">{step.hint}</span>}
        {step.text}
      </p>
      <Button onClick={onNext} className="min-w-40">
        <Check className="size-5" />
        {step.button ?? (last ? 'Done' : 'Next')}
      </Button>
    </div>
  );
}

/** A bar for every step; steps after each other with the same `group` share one. */
function barsOf(steps) {
  const bars = [];
  steps.forEach(({ group }, from) => {
    const last = bars.at(-1);
    if (group && last?.group === group) last.count += 1;
    else bars.push({ group, from, count: 1 });
  });
  return bars;
}

/**
 * One step at a time over the whole screen. `steps`: { id, text, seconds },
 * and if it needs them a `hint` above the text and its own `button`,
 * or a `group` to share one bar at the top; with `content(next)` it shows that
 * instead, and `required` can't be skipped;
 * `onStep(id)` when one is done, `onSkip(id)` when it's skipped; `autoStart`: timers run
 * by themselves and go on to the next step (an exercise to follow).
 * `before` is something to answer before the first step, `children` what comes
 * after the last.
 */
export default function FocusMode({ tone = '', title, steps, autoStart = false, onStep, onSkip, onClose, before, children }) {
  const ref = useRef(null);
  const [index, setIndex] = useState(0);
  // Stays until you go on, also once it's answered
  const [begun, setBegun] = useState(!before);

  useEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    // Keeps the screen on, where the browser can
    let lock;
    navigator.wakeLock?.request('screen').then((sentinel) => {
      lock = sentinel;
    }).catch(() => {});
    return () => {
      lock?.release();
      dialog.close();
    };
  }, []);

  const step = steps[index];
  const next = useCallback(() => {
    onStep?.(step?.id);
    setIndex((old) => old + 1);
  }, [onStep, step]);
  const skip = () => {
    onSkip?.(step.id);
    setIndex(index + 1);
  };

  return (
    <dialog
      ref={ref}
      aria-label={title}
      onCancel={(e) => {
        if (e.target !== ref.current) return;
        e.preventDefault();
        onClose();
      }}
      className={`${tone} m-0 h-dvh max-h-none w-screen max-w-none flex-col bg-paper p-4 pt-[max(1rem,env(safe-area-inset-top))] pb-[max(1.5rem,env(safe-area-inset-bottom))] text-ink open:flex`}
    >
      <div className="flex items-center gap-3">
        <IconButton label="Stop" icon={X} onClick={onClose} />
        <p className="min-w-0 grow truncate text-center font-bold">{title}</p>
        {begun && step && !autoStart && !step.required ? <IconButton label="Skip this step" icon={SkipForward} onClick={skip} /> : <span className="size-11" />}
      </div>
      <div aria-hidden="true" className="mx-auto mt-3 flex w-full max-w-md gap-1.5">
        {barsOf(steps).map(({ from, count }) => (
          <span key={from} className="h-1.5 grow basis-0 overflow-hidden rounded-full bg-line">
            <span className={`block h-full rounded-full transition-[width] ${index >= from + count ? 'bg-accent' : 'bg-accent-ink'}`} style={{ width: `${Math.min(Math.max((index - from + 1) / count, 0), 1) * 100}%` }} />
          </span>
        ))}
      </div>
      {!begun ? (
        <div className="mx-auto flex w-full max-w-md grow animate-rise flex-col items-center justify-center gap-8 text-center">
          {before}
          <Button onClick={() => setBegun(true)} className="min-w-40">Next</Button>
        </div>
      ) : step ? (
        <Step key={index} step={step} autoStart={autoStart} last={index === steps.length - 1} onNext={next} />
      ) : (
        <div className="flex grow animate-rise flex-col items-center justify-center gap-6 text-center">{children}</div>
      )}
    </dialog>
  );
}
