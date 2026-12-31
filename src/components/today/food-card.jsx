import { Link } from 'react-router-dom';
import { Droplet, Utensils } from 'lucide-react';
import * as api from '../../api/index.js';
import { Badge, Button, Card, CardTitle, Progress } from '../ui.jsx';
import { useSave } from '../../lib/save.js';
import { TONES } from '../../lib/tones.js';

const GLASS_ML = 250;

export default function FoodCard({ day, food }) {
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
