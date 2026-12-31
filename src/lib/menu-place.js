import { useLayoutEffect } from 'react';

const GAP = 8;
const LOWEST = 180;

/**
 * Shows a `menu` (a manual popover) at its `root`: above everything, so a sheet
 * doesn't cut it off, and over it when there's more room there. `fixedWidth`: as
 * wide as its root, but at least `leastWidth`.
 */
export function useMenuPlace({ open, root, menu, fixedWidth, leastWidth = 0 }) {
  useLayoutEffect(() => {
    if (!open) return undefined;
    const place = () => {
      const { top, bottom, left: rootLeft, width: rootWidth } = root.current.getBoundingClientRect();
      const width = Math.max(rootWidth, leastWidth);
      const left = leastWidth ? Math.max(GAP, Math.min(rootLeft, window.innerWidth - width - GAP)) : rootLeft;
      const below = window.innerHeight - bottom - 2 * GAP;
      const up = below < Math.min(menu.current.scrollHeight, LOWEST) && top > below;
      Object.assign(menu.current.style, {
        left: `${left}px`,
        minWidth: `${width}px`,
        maxWidth: `${fixedWidth ? width : window.innerWidth - left - GAP}px`,
        maxHeight: `${up ? top - 2 * GAP : below}px`,
        top: up ? 'auto' : `${bottom + GAP}px`,
        bottom: up ? `${window.innerHeight - top + GAP}px` : 'auto',
      });
    };
    menu.current.showPopover?.();
    place();
    // It moves along with its button
    const onScroll = (e) => e.target !== menu.current && place();
    document.addEventListener('scroll', onScroll, true);
    window.addEventListener('resize', onScroll);
    return () => {
      document.removeEventListener('scroll', onScroll, true);
      window.removeEventListener('resize', onScroll);
    };
  }, [open, root, menu, fixedWidth, leastWidth]);
}
