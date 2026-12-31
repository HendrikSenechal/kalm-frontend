import { BookPlus, Check, Paperclip } from 'lucide-react';
import ActionCard from '../action-card.jsx';
import { HelpNumbers } from '../help.jsx';
import { Button, LinkButton } from '../ui.jsx';
import { guideType, SCREENS } from '../../lib/options.js';
import Suggestion from './suggestion.jsx';

/** What you said, or the answer with everything that comes with it. */
export default function Message({ message, guide, onOpen }) {
  const { role, content, data } = message;
  // Saved already when it's in the guide book under the same name
  const known = (title) => guide.some((entry) => entry.title.toLowerCase() === title.toLowerCase());

  if (role === 'user') {
    return (
      <li className="ml-10 flex flex-col items-end gap-1 self-end">
        {data.attachment && <span className="flex max-w-full items-center gap-1 text-xs text-soft"><Paperclip className="size-3 shrink-0" /><span className="truncate">{data.attachment}</span></span>}
        {content && <p className="max-w-full rounded-3xl rounded-br-lg bg-accent-soft px-4 py-2.5 whitespace-pre-wrap wrap-break-word">{content}</p>}
      </li>
    );
  }
  return (
    <li className="mr-6 flex flex-col gap-2">
      <p className="self-start rounded-3xl rounded-bl-lg border border-line bg-card px-4 py-2.5 whitespace-pre-wrap wrap-break-word">{content}</p>
      {data.crisis && <HelpNumbers />}
      {data.actions?.length > 0 && <ul className="flex flex-col gap-2">{data.actions.map((action, index) => <ActionCard key={index} action={action} messageId={message.id} index={index} />)}</ul>}
      {SCREENS[data.goTo] && <LinkButton small variant="soft" className="self-start" to={data.goTo}>Go to {SCREENS[data.goTo]}</LinkButton>}
      {data.suggestions?.length > 0 && (
        <ul className="flex flex-col gap-2">
          {data.suggestions.map((suggestion, index) => (
            <Suggestion key={index} suggestion={suggestion} inGuide={suggestion.guideId ? guide.some(({ id }) => id === suggestion.guideId) : known(suggestion.title)} onOpen={onOpen} />
          ))}
        </ul>
      )}
      {data.proposals?.map((proposal, index) => (
        <div key={index} className="rounded-2xl border border-line bg-card p-3">
          <p className="text-xs text-soft">For your guide book: {guideType(proposal.type).label.toLowerCase()}</p>
          <p className="font-bold wrap-break-word">{proposal.title}</p>
          {known(proposal.title)
            ? <p className="mt-1 flex items-center gap-1 text-sm text-soft"><Check className="size-4" />In your guide book</p>
            : <Button small variant="soft" className="mt-2" onClick={() => onOpen({ entry: proposal })}><BookPlus className="size-4" />Check and save</Button>}
        </div>
      ))}
    </li>
  );
}
