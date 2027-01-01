import { useState } from 'react';
import { Link } from 'react-router-dom';
import useSWR from 'swr';
import { ChevronRight, Dumbbell, MessageCircleHeart, PauseCircle, TriangleAlert } from 'lucide-react';
import * as api from '../api/index.js';
import { DayPart, DayRows } from '../components/day-part.jsx';
import DueSoon from '../components/due-soon.jsx';
import FailedCalendars from '../components/failed-calendars.jsx';
import LettingGoCheckIn from '../components/letting-go-check-in.jsx';
import QuickAdd from '../components/quick-add.jsx';
import RoutineFocus from '../components/routine-focus.jsx';
import FoodCard from '../components/today/food-card.jsx';
import FriendsCard from '../components/today/friends-card.jsx';
import LettingGoCard from '../components/today/letting-go-card.jsx';
import Priorities from '../components/today/priorities.jsx';
import TodayHeader from '../components/today/today-header.jsx';
import { Badge, Button, Card, CardTitle, Waiting } from '../components/ui.jsx';
import { useAuth } from '../contexts/auth.js';
import GoalForm from '../forms/goal-form.jsx';
import PlannerForm from '../forms/planner-form.jsx';
import TodoForm from '../forms/todo-form.jsx';
import { dayRows } from '../lib/day-parts.js';
import { keyState } from '../lib/garmin-key.js';
import { capital, TIMES_OF_DAY } from '../lib/options.js';
import { useNow } from '../lib/now.js';
import { toFormItem } from '../lib/planner.js';
import { useSave } from '../lib/save.js';
import { TONES } from '../lib/tones.js';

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

  const { day, habits, routines, agenda, message } = data;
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
      <TodayHeader name={data.name} day={day} time={time} next={data.next} birthday={user.settings.aboutMe.birthday} unread={notifications?.unread} />

      {data.paused && (
        <Card className="flex items-center gap-3 bg-shade">
          <PauseCircle className="size-6 shrink-0 text-soft" />
          <p className="min-w-0 grow">You're on a pause. Nothing is asked and nothing counts as missed.</p>
          <Button small busy={busy} onClick={() => save(() => api.remove('users/me/pause'))}>Resume</Button>
        </Card>
      )}

      {keyState(user.settings.garminKeyExpires, day)?.expired && (
        <Card as={Link} to="/settings#garmin" className="tone-red flex items-center gap-3 border-transparent! bg-accent-soft!">
          <Badge icon={TriangleAlert} />
          <span className="min-w-0 grow">
            <span className="block font-bold">Your Garmin key has expired</span>
            <span className="block text-sm">New workouts and nights don't come in until you make a new one.</span>
          </span>
          <ChevronRight className="size-5 shrink-0" />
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
        <FriendsCard friends={data.friends} birthdays={data.birthdays} />
      </DayPart>
      <FailedCalendars names={agenda.failedCalendars} />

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
      {item && <PlannerForm item={toFormItem(item)} onClose={() => setItem(null)} />}
    </div>
  );
}
