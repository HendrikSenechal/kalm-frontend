import { useState } from 'react';
import { Link } from 'react-router-dom';
import useSWR from 'swr';
import { Bell, Cake, ChevronRight, Droplet, Dumbbell, HandHeart, MessageCircleHeart, PauseCircle, Settings, Star, Users, Utensils, Waves } from 'lucide-react';
import * as api from '../api/index.js';
import { DayPart, DayRows } from '../components/day-part.jsx';
import DueSoon from '../components/due-soon.jsx';
import LettingGoActions from '../components/letting-go-actions.jsx';
import LettingGoCheckIn from '../components/letting-go-check-in.jsx';
import QuickAdd from '../components/quick-add.jsx';
import RoutineFocus from '../components/routine-focus.jsx';
import { Badge, Button, Card, CardTitle, Progress, Waiting } from '../components/ui.jsx';
import { useAuth } from '../contexts/auth.js';
import GoalForm from '../forms/goal-form.jsx';
import PlannerForm from '../forms/planner-form.jsx';
import TodoForm from '../forms/todo-form.jsx';
import { longDay } from '../lib/dates.js';
import { dayRows } from '../lib/day-parts.js';
import { daysText } from '../lib/letting-go.js';
import { capital, TIMES_OF_DAY } from '../lib/options.js';
import { useNow } from '../lib/now.js';
import { useSave } from '../lib/save.js';
import { TONES } from '../lib/tones.js';

const GLASS_ML = 250;

const greeting = (time) => (time < '05:00' ? 'Still up' : time < '12:00' ? 'Good morning' : time < '18:00' ? 'Good afternoon' : 'Good evening');

const headerLink = 'relative flex size-11 shrink-0 items-center justify-center rounded-full text-soft hover:bg-shade hover:text-ink';

function Priorities({ day, plan }) {
  const { save, busy } = useSave();
  if (!plan.priorities.length) return null;
  const toggle = (index) => save(() => api.put(`day-plans/${day}`, {
    priorities: plan.priorities.map((item, n) => (n === index ? { ...item, done: !item.done } : item)),
  }));
  return (
    <Card className={TONES.plan}>
      <CardTitle icon={Star}>Today's priorities</CardTitle>
      {plan.priorities.map(({ text, done }, index) => (
        <label key={index} className="flex min-h-11 items-center gap-3">
          <input type="checkbox" disabled={busy} checked={done} onChange={() => toggle(index)} className="size-5 accent-accent" />
          <span className={`min-w-0 wrap-break-word ${done ? 'text-soft line-through' : 'font-bold'}`}>{text}</span>
        </label>
      ))}
    </Card>
  );
}

function LettingGoCard({ quits }) {
  if (!quits.length) return null;
  return (
    <Card className={TONES.lettingGo}>
      <CardTitle icon={Waves}>Letting go</CardTitle>
      <ul className="divide-y divide-line">
        {quits.map((quit) => (
          <li key={quit.id} className="py-3 first:pt-0 last:pb-0">
            <Link to={`/track/letting-go/${quit.id}`} className="mb-1 flex min-h-11 items-center justify-between gap-3">
              <span className="min-w-0 font-bold wrap-break-word">{quit.name}</span>
              <span className="shrink-0 text-sm text-soft">{quit.daysFree ? `${daysText(quit.daysFree)} free` : 'A new start'}</span>
            </Link>
            <LettingGoActions small quit={quit} />
          </li>
        ))}
      </ul>
    </Card>
  );
}

function FoodCard({ day, food }) {
  const { save, busy } = useSave();
  const { targets } = food;
  const drink = (ml) => save(() => api.put(`water/${day}`, { ml: Math.max(0, food.waterMl + ml) }));
  return (
    <Card className={TONES.meals}>
      <CardTitle icon={Utensils} action={<Link to="/track/meals" className="flex min-h-11 items-center text-sm text-soft hover:text-ink">All meals</Link>}>Food and water</CardTitle>
      <p className="mb-1 text-sm">
        <strong>{food.kcal}</strong> {targets.kcal ? `of ${targets.kcal} kcal` : 'kcal'}
        <span className="text-soft"> · {food.protein}{targets.protein ? ` of ${targets.protein}` : ''} g protein</span>
      </p>
      {targets.kcal && <Progress label="Calories" value={food.kcal} max={targets.kcal} />}
      <div className={`${TONES.water} mt-3 flex items-center gap-3`}>
        <Badge icon={Droplet} quiet className="size-8" />
        <div className="min-w-0 grow">
          <p className="mb-1 text-sm"><strong>{(food.waterMl / 1000).toFixed(2).replace(/0$/, '')}</strong> {targets.waterMl ? `of ${targets.waterMl / 1000} l` : 'l'}</p>
          {targets.waterMl && <Progress label="Water" value={food.waterMl} max={targets.waterMl} />}
        </div>
        {food.waterMl > 0 && <Button small variant="ghost" disabled={busy} onClick={() => drink(-GLASS_ML)}>Undo</Button>}
        <Button small variant="soft" disabled={busy} onClick={() => drink(GLASS_ML)}>+ glass</Button>
      </div>
    </Card>
  );
}

export default function Today() {
  const { user } = useAuth();
  const { data, error } = useSWR('today', { refreshInterval: 5 * 60 * 1000 });
  const { data: notifications } = useSWR('notifications', { refreshInterval: 5 * 60 * 1000 });
  const { save, busy } = useSave();
  const time = useNow();
  const [focus, setFocus] = useState(null);
  const [item, setItem] = useState(null);
  const [todo, setTodo] = useState(null);
  const [goal, setGoal] = useState(null);
  const [checkIn, setCheckIn] = useState(false);

  if (!data) return <Waiting error={error} />;

  const { day, habits, routines, agenda, message, next } = data;
  const { workday } = user.settings.rhythm;
  const rows = dayRows(data, time, user.settings.pushes.lettingGo);
  const left = rows.filter(({ done }) => !done);
  const finished = rows.filter(({ done }) => done);
  const parts = TIMES_OF_DAY.filter(({ value }) => value !== 'anytime')
    .map((part) => ({ ...part, own: left.filter((row) => row.part === part.value) }))
    .filter(({ own }) => own.length);
  const actions = { day, onFocus: setFocus, onItem: setItem, onTodo: setTodo, onCheckIn: () => setCheckIn(true) };

  return (
    <div className={`${TONES.today} flex animate-rise flex-col gap-4`}>
      <header>
        <div className="flex items-start justify-between gap-2">
          <h1 className="min-w-0 pt-1 text-2xl font-bold wrap-break-word">{user.settings.aboutMe.birthday?.slice(5) === day.slice(5) ? 'Happy birthday' : greeting(time)}, {data.name}</h1>
          <div className="-mr-2 flex">
            <Link to="/notifications" className={headerLink} aria-label={`Notifications${notifications?.unread ? `, ${notifications.unread} new` : ''}`}>
              <Bell className="size-5" />
              {notifications?.unread > 0 && <span className="absolute top-2.5 right-2.5 size-2.5 rounded-full border-2 border-paper bg-accent" />}
            </Link>
            {/* On a computer it's in the navigation */}
            <Link to="/settings" className={`${headerLink} md:hidden`} aria-label="Settings"><Settings className="size-5" /></Link>
          </div>
        </div>
        <p className="-mt-1.5 text-soft">{longDay(day)}{next && <> · {next.name} at {next.time}</>}</p>
      </header>

      {data.paused && (
        <Card className="flex items-center gap-3 bg-shade">
          <PauseCircle className="size-6 shrink-0 text-soft" />
          <p className="min-w-0 grow">You're on a pause. Nothing is asked and nothing counts as missed.</p>
          <Button small busy={busy} onClick={() => save(() => api.remove('users/me/pause'))}>Resume</Button>
        </Card>
      )}

      {message && (
        <Card as={Link} to={message.path} onClick={() => message.id && save(() => api.post(`notifications/${message.id}/read`))} className={`${TONES.assistant} flex items-center gap-3 border-transparent! bg-accent-soft!`}>
          <Badge icon={MessageCircleHeart} />
          <span className="min-w-0 grow">
            <span className="block font-bold">{message.title}</span>
            <span className="block text-sm">{message.body}</span>
          </span>
          <ChevronRight className="size-5 shrink-0" />
        </Card>
      )}

      {!workday.bed && !workday.wake && (
        <Card as={Link} to="/settings#rhythm" className="flex items-center gap-3">
          <span className="min-w-0 grow">
            <span className="block font-bold">Make it yours</span>
            <span className="block text-sm text-soft">Set your bedtime, wake time and meal targets.</span>
          </span>
          <ChevronRight className="size-5 shrink-0 text-soft" />
        </Card>
      )}

      <DueSoon todos={left.filter(({ part }) => part === 'near').map(({ todo: own }) => own)} goals={data.goals} onTodo={setTodo} onGoal={setGoal} />
      <Priorities day={day} plan={data.plan} />

      {/* A part is gone once everything in it is done, and then the next one opens */}
      {parts.map(({ value, label, own }, index) => <DayPart key={value} name={value} label={label} day={day} count={own.length} open={index === 0}><DayRows rows={own} {...actions} /></DayPart>)}
      {habits.length === 0 && routines.length === 0 && (
        <Card as={Link} to="/track/habits" className="flex items-center gap-3">
          <span className="min-w-0 grow">
            <span className="block font-bold">Start with one small habit</span>
            <span className="block text-sm text-soft">You can always add more later.</span>
          </span>
          <ChevronRight className="size-5 shrink-0 text-soft" />
        </Card>
      )}

      <DayPart name="anytime" label="Any time today" day={day} open count={left.filter(({ part }) => part === 'anytime').length}>
        <DayRows rows={left.filter(({ part }) => part === 'anytime')} {...actions} />
        <FoodCard day={day} food={data.food} />
        <LettingGoCard quits={data.quits} />
        {(data.friends.length > 0 || data.birthdays.length > 0) && (
          <Card className={TONES.friends}>
            <CardTitle icon={Users}>Friends</CardTitle>
            <ul>
              {data.birthdays.map(({ id, name, birthdayIn }) => (
                <li key={`birthday-${id}`}>
                  <Link to={`/track/friends/${id}`} className="flex min-h-11 items-center gap-3">
                    <Cake className="size-5 shrink-0 text-accent-ink" />
                    <span className="min-w-0 wrap-break-word">{birthdayIn === 0 ? `It's ${name}'s birthday!` : `${name}'s birthday ${birthdayIn === 1 ? 'is tomorrow' : `in ${birthdayIn} days`}`}</span>
                  </Link>
                </li>
              ))}
              {data.friends.map(({ id, name, daysAgo, path }) => (
                <li key={id}>
                  <Link to={path} className="flex min-h-11 items-center gap-3">
                    <HandHeart className="size-5 shrink-0 text-accent-ink" />
                    <span className="min-w-0 wrap-break-word">Catch up with {name}?{daysAgo !== null && <span className="text-soft"> {daysAgo} days ago</span>}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </Card>
        )}
      </DayPart>
      {agenda.failedCalendars.length > 0 && <p className="px-1 text-sm text-soft">{agenda.failedCalendars.join(' and ')} didn't answer just now, so {agenda.failedCalendars.length === 1 ? 'its' : 'their'} appointments are missing here.</p>}

      {(finished.length > 0 || data.workouts.length > 0) && (
        <DayPart name="done" label="Done today" day={day} count={finished.length}>
          <DayRows rows={finished} {...actions} />
          {data.workouts.length > 0 && (
            <Card as={Link} to="/track/sports" className={`${TONES.sports} block`}>
              <CardTitle icon={Dumbbell}>You moved</CardTitle>
              {data.workouts.map(({ id, type, minutes, distanceKm }) => <p key={id}>{capital(type)}, {minutes} min{distanceKm ? `, ${distanceKm} km` : ''}</p>)}
            </Card>
          )}
        </DayPart>
      )}

      <QuickAdd />
      {focus && <RoutineFocus routine={focus} day={day} checkins={data.checkins} onClose={() => setFocus(null)} />}
      {checkIn && <LettingGoCheckIn onClose={() => setCheckIn(false)} />}
      {goal && <GoalForm goal={goal} onClose={() => setGoal(null)} />}
      {todo && <TodoForm todo={todo} onClose={() => setTodo(null)} />}
      {item && <PlannerForm item={{ id: item.id, title: item.title, day: item.day, startTime: item.startTime, endTime: item.endTime, notes: item.notes, done: item.done, topic: item.topic, friendIds: item.friendIds, withIds: item.about.friendIds }} onClose={() => setItem(null)} />}
    </div>
  );
}
