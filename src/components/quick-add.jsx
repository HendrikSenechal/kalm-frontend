import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BookHeart, CalendarPlus, Dumbbell, ListTodo, NotebookPen, Plus, Smile, Target, Users, Utensils } from 'lucide-react';
import GuideForm from '../forms/guide-form.jsx';
import HangoutForm from '../forms/hangout-form.jsx';
import JournalForm from '../forms/journal-form.jsx';
import MealForm from '../forms/meal-form.jsx';
import PlannerForm from '../forms/planner-form.jsx';
import GoalForm from '../forms/goal-form.jsx';
import TodoForm from '../forms/todo-form.jsx';
import WorkoutForm from '../forms/workout-form.jsx';
import { Badge, Sheet } from './ui.jsx';
import { TONES } from '../lib/tones.js';

const FORMS = {
  journal: { label: 'Journal', tone: TONES.journal, icon: NotebookPen, form: JournalForm },
  meal: { label: 'Meal', tone: TONES.meals, icon: Utensils, form: MealForm },
  workout: { label: 'Workout', tone: TONES.sports, icon: Dumbbell, form: WorkoutForm },
  hangout: { label: 'Hangout', tone: TONES.friends, icon: Users, form: HangoutForm },
  plan: { label: 'Plan', tone: TONES.plan, icon: CalendarPlus, form: PlannerForm },
  todo: { label: 'To do', tone: TONES.todo, icon: ListTodo, form: TodoForm },
  goal: { label: 'Goal', tone: TONES.goals, icon: Target, form: GoalForm },
  guide: { label: 'Guide entry', tone: TONES.guide, icon: BookHeart, form: GuideForm },
};

const tile = 'flex min-h-24 flex-col items-center justify-center gap-2 rounded-card border border-line bg-card p-2 text-center text-sm font-bold transition hover:bg-shade';

/** The + button: everything you can add, in two taps. */
export default function QuickAdd() {
  const navigate = useNavigate();
  const [open, setOpen] = useState(null);
  const close = () => setOpen(null);
  const Form = FORMS[open]?.form;

  return (
    <>
      <button type="button" aria-label="Add" onClick={() => setOpen('menu')} className="fixed right-4 bottom-[calc(5rem+env(safe-area-inset-bottom))] z-10 flex size-14 items-center justify-center rounded-full bg-accent text-on-accent shadow-lg transition hover:opacity-90 md:right-8 md:bottom-8">
        <Plus className="size-7" />
      </button>
      {open === 'menu' && (
        <Sheet title="Add" onClose={close}>
          <div className="grid grid-cols-3 gap-3 pb-3">
            <button type="button" className={tile} onClick={() => navigate('/check-in/other')}>
              <Badge icon={Smile} tone={TONES.mood} />
              Mood or note
            </button>
            {Object.entries(FORMS).map(([key, { label, tone, icon }]) => (
              <button key={key} type="button" className={tile} onClick={() => setOpen(key)}>
                <Badge icon={icon} tone={tone} />
                {label}
              </button>
            ))}
          </div>
        </Sheet>
      )}
      {Form && <Form onClose={close} />}
    </>
  );
}
