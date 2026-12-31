import { useState } from 'react';
import useSWR from 'swr';
import { ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import { Button, Card, CardTitle, Empty, IconButton, Page, Progress, Waiting } from '../components/ui.jsx';
import { useAuth } from '../contexts/auth.js';
import MealForm from '../forms/meal-form.jsx';
import { addDays, daysFrom, relativeDay, shortDay, today, weekStart } from '../lib/dates.js';
import { MEAL_KINDS } from '../lib/options.js';
import { TONES } from '../lib/tones.js';

const NUTRITION = [['kcal', 'Calories', 'kcal'], ['protein', 'Protein', 'g'], ['carbs', 'Carbs', 'g'], ['fat', 'Fat', 'g']];
const total = (meals, field) => meals.reduce((sum, meal) => sum + (meal[field] ?? 0), 0);

export default function Meals() {
  const { user } = useAuth();
  const [day, setDay] = useState(today);
  const [form, setForm] = useState(null);
  const from = weekStart(day);
  const { data, error } = useSWR(`meals?from=${from}&to=${addDays(from, 6)}`, { keepPreviousData: true });
  const { targets } = user.settings;

  if (!data) return <Waiting error={error} />;

  const on = (date) => data.items.filter((meal) => meal.day === date);
  const meals = on(day);
  const logged = daysFrom(from, 7).filter((date) => on(date).length);
  const weekMeals = data.items.filter((meal) => logged.includes(meal.day));
  const highest = Math.max(targets.kcal ?? 0, ...logged.map((date) => total(on(date), 'kcal')), 1);

  return (
    <Page tone={TONES.meals} title="Meals" back="/track" action={<Button small onClick={() => setForm({ day })}><Plus className="size-4" />Add</Button>}>
      <div className="flex items-center justify-between">
        <IconButton label="The day before" icon={ChevronLeft} onClick={() => setDay(addDays(day, -1))} />
        <button type="button" onClick={() => setDay(today())} className="min-h-11 px-3 font-bold">{relativeDay(day)}</button>
        <IconButton label="The day after" icon={ChevronRight} disabled={day >= today()} onClick={() => setDay(addDays(day, 1))} />
      </div>
      <Card className="grid grid-cols-2 gap-x-6 gap-y-4">
        {NUTRITION.map(([field, label, unit]) => (
          <div key={field}>
            <p className="text-sm text-soft">{label}</p>
            <p className="mb-1.5"><strong className="text-lg">{total(meals, field)}</strong> <span className="text-sm text-soft">{targets[field] ? `of ${targets[field]} ` : ''}{unit}</span></p>
            {targets[field] && <Progress label={label} value={total(meals, field)} max={targets[field]} />}
          </div>
        ))}
      </Card>
      {meals.length ? (
        <Card className="py-1">
          <ul className="divide-y divide-line">
            {meals.map((meal) => (
              <li key={meal.id}>
                <button type="button" onClick={() => setForm({ meal })} className="flex min-h-16 w-full items-center justify-between gap-3 py-2 text-left">
                  <span className="min-w-0">
                    <span className="block text-xs text-soft">{MEAL_KINDS.find(({ value }) => value === meal.kind).label}, {meal.time}</span>
                    <span className="block font-bold wrap-break-word">{meal.description}</span>
                  </span>
                  {meal.kcal !== null && <span className="shrink-0 text-sm text-soft">{meal.kcal} kcal</span>}
                </button>
              </li>
            ))}
          </ul>
        </Card>
      ) : <Empty>Nothing logged {relativeDay(day).toLowerCase() === 'today' ? 'yet' : 'this day'}.</Empty>}
      <Card>
        <CardTitle>This week</CardTitle>
        <ol className="flex h-32 items-end gap-2" aria-label="Calories a day">
          {daysFrom(from, 7).map((date) => {
            const kcal = total(on(date), 'kcal');
            return (
              <li key={date} className="h-full min-w-0 grow basis-0">
                <button type="button" title={`${shortDay(date)}: ${kcal} kcal`} disabled={date > today()} onClick={() => setDay(date)} className="flex h-full w-full flex-col items-center justify-end gap-1">
                  <span className="text-xs text-soft tabular-nums">{kcal || ''}</span>
                  <span className={`w-full max-w-10 rounded-t-sm ${date === day ? 'bg-accent' : 'bg-accent/45'}`} style={{ height: `${(kcal / highest) * 65}%` }} />
                  <span className={`text-xs ${date === day ? 'font-bold' : 'text-soft'}`}>{shortDay(date).slice(0, 3)}</span>
                </button>
              </li>
            );
          })}
        </ol>
        {logged.length > 0 && <p className="mt-3 text-sm text-soft">On average {Math.round(total(weekMeals, 'kcal') / logged.length)} kcal and {Math.round(total(weekMeals, 'protein') / logged.length)} g protein on the {logged.length} {logged.length === 1 ? 'day' : 'days'} you logged.</p>}
      </Card>
      {form && <MealForm {...form} onClose={() => setForm(null)} />}
    </Page>
  );
}
