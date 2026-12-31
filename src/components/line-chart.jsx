import { useState } from 'react';
import { bubbleStyle, nearestTo, stepFrom, toPieces, useWidth } from '../lib/chart.js';
import { daysBetween, shortDay } from '../lib/dates.js';

const HEIGHT = 200;
const LEFT = 26;
const RIGHT = 12;
const TOP = 12;
const BOTTOM = 26;

const y = (value) => TOP + ((5 - value) / 4) * (HEIGHT - TOP - BOTTOM);

/**
 * One line of values from 1 to 5 over time. `points`: { day, value }, one a
 * day at most; days without one leave a gap. `markers`: rows below the line,
 * { label, color, days }. `detail(day)`: extra lines for a day's bubble.
 */
export default function LineChart({ from, to, points, markers = [], label, detail }) {
  const [active, setActive] = useState(null);
  const [box, width] = useWidth();
  const span = daysBetween(from, to);
  const x = (day) => LEFT + (daysBetween(from, day) / span) * (width - LEFT - RIGHT);
  const height = HEIGHT + markers.length * 18;

  const point = (e) => setActive(nearestTo(e, width, points, ({ day }) => x(day)));
  const step = (by) => setActive(stepFrom(points, active, by));

  return (
    <figure>
      <div ref={box} className="relative">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          role="img"
          tabIndex={0}
          aria-label={`${label}, ${shortDay(from)} to ${shortDay(to)}. The table below has the numbers.`}
          className="block w-full touch-pan-y"
          onPointerMove={point}
          onPointerDown={point}
          onPointerLeave={(e) => e.pointerType === 'mouse' && setActive(null)}
          onBlur={() => setActive(null)}
          onKeyDown={(e) => {
            if (e.key === 'ArrowLeft') step(-1);
            if (e.key === 'ArrowRight') step(1);
          }}
        >
          {[1, 2, 3, 4, 5].map((value) => (
            <g key={value}>
              <line x1={LEFT} x2={width - RIGHT} y1={y(value)} y2={y(value)} className="stroke-line" />
              <text x={LEFT - 10} y={y(value) + 4} textAnchor="end" className="fill-soft text-xs">{value}</text>
            </g>
          ))}
          {active && <line x1={x(active.day)} x2={x(active.day)} y1={TOP} y2={height - 6} className="stroke-soft" strokeDasharray="3 4" />}
          {toPieces(points).map((piece) => (piece.length > 1 ? (
            <polyline key={piece[0].day} points={piece.map((point) => `${x(point.day)},${y(point.value)}`).join(' ')} fill="none" strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" className="stroke-accent-ink" />
          ) : (
            <circle key={piece[0].day} cx={x(piece[0].day)} cy={y(piece[0].value)} r={4} className="fill-accent-ink" />
          )))}
          {active && <circle cx={x(active.day)} cy={y(active.value)} r={7} strokeWidth={3} className="fill-accent-ink stroke-card" />}
          <text x={LEFT} y={HEIGHT - 4} className="fill-soft text-xs">{shortDay(from)}</text>
          <text x={width - RIGHT} y={HEIGHT - 4} textAnchor="end" className="fill-soft text-xs">{shortDay(to)}</text>
          {markers.map(({ label: name, days, color }, row) => days.map((day) => (
            <circle key={`${name}${day}`} cx={x(day)} cy={HEIGHT + 10 + row * 18} r={4} className={color} />
          )))}
        </svg>
        {active && (
          <div className="pointer-events-none absolute top-0 z-1 w-max max-w-44 rounded-xl bg-ink px-3 py-2 text-xs text-paper shadow-lg" style={bubbleStyle(x(active.day), width)}>
            <p className="font-bold">{shortDay(active.day)}</p>
            {detail(active).map((line) => <p key={line}>{line}</p>)}
          </div>
        )}
      </div>
      {markers.length > 0 && (
        <figcaption className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-soft">
          {markers.map(({ label: name, color }) => (
            <span key={name} className="flex items-center gap-1.5">
              <svg viewBox="0 0 8 8" className="size-2"><circle cx={4} cy={4} r={4} className={color} /></svg>
              {name}
            </span>
          ))}
        </figcaption>
      )}
    </figure>
  );
}
