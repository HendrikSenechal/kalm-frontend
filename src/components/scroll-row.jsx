import { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

const FADE = '3.5rem';
// Less than this isn't worth an arrow
const LEAST_PX = 4;
const PAGE = 0.7;

/**
 * Buttons on one row; more than fit scroll sideways, without a scroll bar.
 * Where there's more it fades out, with an arrow to go there. `className` is
 * for around it, `inner` for the row itself.
 */
export default function ScrollRow({ as: Tag = 'div', className = '', inner = '', children, ...props }) {
  const row = useRef(null);
  const [more, setMore] = useState({ left: false, right: false });

  const look = useCallback(() => {
    const { scrollLeft, scrollWidth, clientWidth } = row.current;
    const left = scrollLeft > LEAST_PX;
    const right = scrollWidth - clientWidth - scrollLeft > LEAST_PX;
    setMore((old) => (old.left === left && old.right === right ? old : { left, right }));
  }, []);
  // Other buttons in it, or a longer name
  useEffect(look, [look, children]);
  useEffect(() => {
    const element = row.current;
    const sizes = new ResizeObserver(look);
    sizes.observe(element);
    // A mouse wheel only goes up and down, and there's no bar to drag
    const onWheel = (e) => {
      if (e.deltaX || e.ctrlKey) return;
      const before = element.scrollLeft;
      element.scrollLeft += e.deltaY;
      // At its end the page goes on
      if (element.scrollLeft !== before) e.preventDefault();
    };
    element.addEventListener('wheel', onWheel, { passive: false });
    return () => {
      sizes.disconnect();
      element.removeEventListener('wheel', onWheel);
    };
  }, [look]);

  const mask = `linear-gradient(to right, transparent, black ${more.left ? FADE : '0px'}, black calc(100% - ${more.right ? FADE : '0px'}), transparent)`;
  const go = (way) => row.current.scrollBy({ left: way * row.current.clientWidth * PAGE, behavior: 'smooth' });
  return (
    <div className={`relative ${className}`}>
      <Tag ref={row} {...props} onScroll={look} style={more.left || more.right ? { maskImage: mask } : undefined} className={`flex gap-2 overflow-x-auto py-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden ${inner}`}>{children}</Tag>
      {more.left && <Arrow icon={ChevronLeft} className="left-1" onClick={() => go(-1)} />}
      {more.right && <Arrow icon={ChevronRight} className="right-1" onClick={() => go(1)} />}
    </div>
  );
}

// Not for the keyboard or a screen reader: those go through the buttons themselves
function Arrow({ icon: Icon, className, onClick }) {
  return (
    <button type="button" tabIndex={-1} aria-hidden="true" onClick={onClick} className={`absolute inset-y-0 my-auto flex size-8 items-center justify-center rounded-full text-ink transition hover:bg-shade ${className}`}>
      <Icon className="size-5" />
    </button>
  );
}
