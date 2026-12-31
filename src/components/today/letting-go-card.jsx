import { Link } from 'react-router-dom';
import { Waves } from 'lucide-react';
import LettingGoActions from '../letting-go-actions.jsx';
import { Card, CardTitle } from '../ui.jsx';
import { daysText } from '../../lib/letting-go.js';
import { TONES } from '../../lib/tones.js';

export default function LettingGoCard({ quits }) {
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
