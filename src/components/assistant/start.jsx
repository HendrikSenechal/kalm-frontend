import { Button } from '../ui.jsx';

// Sent as they are: it plans with everything it knows
const PLANS = ['Plan my day', 'Plan my week', 'Help me get back on track this week'];
// What it can do in the app, to fill in yourself
const EXAMPLES = ['Tomorrow between 13u and 16u I want to ', 'Remind me to ', 'I slept from 23:30 to 7:30'];
const STARTERS = ['I feel anxious', 'I feel restless', 'I can\'t sleep', 'I feel overwhelmed', 'I feel low'];

/** What to say first, in an empty conversation. */
export default function Start({ user, onSend, onWrite }) {
  return (
    <div className="flex flex-col gap-4">
      <p>Hi {user.name}. Tell me how you feel, and we'll see what helped before. You can also give me something for your guide book{user.aiReady ? ', and ask me to plan, log or change anything in the app' : ', or have me plan something: name a day and a time'}.</p>
      <div className="flex flex-wrap gap-2">{STARTERS.map((starter) => <Button key={starter} small variant="soft" onClick={() => onSend(starter)}>{starter}</Button>)}</div>
      {user.aiReady && <div className="flex flex-wrap gap-2">{PLANS.map((plan) => <Button key={plan} small variant="soft" onClick={() => onSend(plan)}>{plan}</Button>)}</div>}
      <div className="flex flex-wrap gap-2">{EXAMPLES.slice(0, user.aiReady ? 3 : 1).map((example) => <Button key={example} small variant="ghost" onClick={() => onWrite(example)}>“{example.trim()}{example.endsWith(' ') ? '…' : ''}”</Button>)}</div>
      {!user.aiReady && <p className="text-sm text-soft">Without an AI key I only look things up in your guide book, by the feelings you name, and plan simple sentences like the one above.</p>}
      <p className="text-sm text-soft">I'm not a therapist. For what's bigger, there are people.</p>
    </div>
  );
}
