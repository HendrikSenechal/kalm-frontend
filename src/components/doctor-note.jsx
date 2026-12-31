import { Stethoscope } from 'lucide-react';

/** For what can be dangerous to stop at once. */
export default function DoctorNote() {
  return (
    <div className="tone-amber flex items-start gap-3 rounded-2xl bg-accent-soft px-4 py-3 text-sm">
      <Stethoscope className="mt-0.5 size-5 shrink-0 text-accent-ink" />
      <div className="min-w-0">
        <p><strong>Every day, or a lot?</strong> Then talk to your doctor before you stop: stopping at once can be dangerous. Strong shaking, confusion or a seizure: call <a className="font-bold underline" href="tel:112">112</a>.</p>
        <p className="mt-1">Questions, anonymous: De DrugLijn, <a className="font-bold whitespace-nowrap underline" href="tel:078151020">078 15 10 20</a>, weekdays 10:00 to 20:00.</p>
      </div>
    </div>
  );
}
