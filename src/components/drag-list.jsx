import { useEffect, useRef, useState } from 'react';
import { GripVertical } from 'lucide-react';

// This close to the top or bottom, the list scrolls along
const EDGE = 70;
const SPEED = 7;

function scrollerOf(element) {
  let parent = element.parentElement;
  while (parent && !(parent.scrollHeight > parent.clientHeight && getComputedStyle(parent).overflowY === 'auto')) parent = parent.parentElement;
  return parent;
}

/**
 * A list to put in order by dragging the handle of a row, with a mouse or a
 * finger; the arrow keys work on the handle too. `children(item, index)` is the
 * rest of the row, `nameOf(item)` what a screen reader calls it. The rows only
 * shift on the screen while dragging: `onChange(items)` comes when it's let go.
 */
export default function DragList({ items, nameOf, onChange, children }) {
  const list = useRef(null);
  const start = useRef(null);
  const [drag, setDrag] = useState(null);

  useEffect(() => () => cancelAnimationFrame(start.current?.frame), []);

  const move = (from, to) => {
    if (to < 0 || to >= items.length || to === from) return;
    const next = [...items];
    next.splice(to, 0, ...next.splice(from, 1));
    onChange(next);
  };

  // Where the row is now, and between which others that is
  const follow = () => {
    const { from, rows, scroller, scrolled, y, pointer } = start.current;
    const top = Math.min(Math.max(rows[from].top + pointer - y + (scroller?.scrollTop ?? 0) - scrolled, rows[0].top), rows.at(-1).bottom - rows[from].height);
    const bottom = top + rows[from].height;
    // Past the middle of another row, that one makes way
    const to = rows.filter((row, index) => index !== from && row.top + row.height / 2 < (index < from ? top : bottom)).length;
    start.current.to = to;
    setDrag({ from, to, by: top - rows[from].top, space: start.current.space });
  };

  const scrollAlong = () => {
    const { scroller, pointer } = start.current;
    if (scroller) {
      const { top, bottom } = scroller.getBoundingClientRect();
      const before = scroller.scrollTop;
      if (pointer < top + EDGE) scroller.scrollTop -= SPEED;
      else if (pointer > bottom - EDGE) scroller.scrollTop += SPEED;
      if (scroller.scrollTop !== before) follow();
    }
    start.current.frame = requestAnimationFrame(scrollAlong);
  };

  const onPointerDown = (e, from) => {
    if (e.button !== 0 || start.current) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const rows = [...list.current.children].map((row) => row.getBoundingClientRect());
    const scroller = scrollerOf(list.current);
    start.current = {
      from,
      to: from,
      rows,
      scroller,
      scrolled: scroller?.scrollTop ?? 0,
      y: e.clientY,
      pointer: e.clientY,
      space: rows[from].height + (rows.length > 1 ? rows[1].top - rows[0].bottom : 0),
    };
    setDrag({ from, to: from, by: 0, space: start.current.space });
    start.current.frame = requestAnimationFrame(scrollAlong);
  };

  const stop = (keep) => {
    if (!start.current) return;
    const { from, to, frame } = start.current;
    cancelAnimationFrame(frame);
    start.current = null;
    setDrag(null);
    if (keep) move(from, to);
  };

  const onKeyDown = (e, from) => {
    const by = { ArrowUp: -1, ArrowDown: 1 }[e.key];
    if (!by || start.current) return;
    e.preventDefault();
    move(from, from + by);
    // The row moved in the page, which can take the focus away
    const handle = e.currentTarget;
    requestAnimationFrame(() => handle.focus());
  };

  const styleOf = (index) => {
    if (!drag) return undefined;
    const { from, to, by, space } = drag;
    if (index === from) return { transform: `translateY(${by}px)` };
    if (index > from && index <= to) return { transform: `translateY(${-space}px)` };
    if (index < from && index >= to) return { transform: `translateY(${space}px)` };
    return { transform: 'none' };
  };

  return (
    <ol ref={list} className={`flex flex-col gap-2 ${drag ? 'select-none' : ''}`}>
      {items.map((item, index) => (
        <li
          key={item.id}
          style={styleOf(index)}
          className={`flex items-center ${drag?.from === index ? 'relative z-10 rounded-xl bg-paper shadow-lg' : drag ? 'transition-transform' : ''}`}
        >
          <button
            type="button"
            aria-label={`Move ${nameOf(item) || 'step'}, ${index + 1} of ${items.length}`}
            title="Drag to move"
            onPointerDown={(e) => onPointerDown(e, index)}
            onPointerMove={(e) => {
              if (!start.current) return;
              start.current.pointer = e.clientY;
              follow();
            }}
            onPointerUp={() => stop(true)}
            onPointerCancel={() => stop(false)}
            onContextMenu={(e) => e.preventDefault()}
            onKeyDown={(e) => onKeyDown(e, index)}
            className={`-ml-3 flex h-11 w-10 shrink-0 touch-none items-center justify-center text-soft hover:text-ink ${drag?.from === index ? 'cursor-grabbing' : 'cursor-grab'}`}
          >
            <GripVertical className="size-5" />
          </button>
          {children(item, index)}
        </li>
      ))}
    </ol>
  );
}
