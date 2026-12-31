import { useState } from 'react';
import { Link } from 'react-router-dom';
import { BookHeart, BookPlus, ExternalLink, ListOrdered, Play } from 'lucide-react';
import { Button } from '../ui.jsx';

/** One thing to do now: described, or walked through. */
export default function Suggestion({ suggestion, inGuide, onOpen }) {
  const [described, setDescribed] = useState(false);
  const { title, why, steps, sourceUrl, guideId } = suggestion;
  return (
    <li className="rounded-2xl border border-line bg-card p-3">
      <p className="font-bold wrap-break-word">{title}</p>
      <p className="text-sm text-soft">{why}</p>
      {sourceUrl && (
        <a href={sourceUrl} target="_blank" rel="noopener noreferrer" className="mt-1 inline-flex min-h-8 items-center gap-1 text-sm underline">
          New, from {new URL(sourceUrl).hostname.replace(/^www\./, '')}
          <ExternalLink className="size-3.5" />
        </a>
      )}
      {described && steps.length > 0 && <ol className="my-2 list-decimal pl-5">{steps.map(({ text }, index) => <li key={index} className="wrap-break-word">{text}</li>)}</ol>}
      <div className="mt-2 flex flex-wrap gap-2">
        {steps.length > 0 && <Button small variant="soft" onClick={() => onOpen({ guided: suggestion })}><Play className="size-4" />Walk me through it</Button>}
        {steps.length > 0 && !described && <Button small variant="ghost" onClick={() => setDescribed(true)}><ListOrdered className="size-4" />Describe it</Button>}
        {guideId && inGuide && steps.length === 0 && <Link to={`/guide/${guideId}`} className="inline-flex min-h-10 items-center gap-2 rounded-full bg-shade px-4 text-sm font-bold"><BookHeart className="size-4" />Read it</Link>}
        {guideId && inGuide && (described || steps.length === 0) && <Button small variant="ghost" onClick={() => onOpen({ rate: guideId })}>I did this</Button>}
        {!guideId && !inGuide && <Button small variant="ghost" onClick={() => onOpen({ entry: { ...suggestion, type: 'method', body: why, source: 'website' } })}><BookPlus className="size-4" />Save</Button>}
      </div>
    </li>
  );
}
