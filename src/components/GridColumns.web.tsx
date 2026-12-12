import { useImperativeHandle, useLayoutEffect, useRef } from 'react';
import type { ColumnsProps } from './GridColumns';

// Let the browser pan sideways without competing with the vertical RN responder.
export default function GridColumns({ ref, children, onOffset, onWidth }: ColumnsProps) {
  const panel = useRef<HTMLDivElement>(null);
  useImperativeHandle(ref, () => ({
    scrollTo: ({ x }) => { if (panel.current) panel.current.scrollLeft = x; },
  }), []);
  useLayoutEffect(() => {
    const node = panel.current;
    if (!node || !onWidth) return;
    const observer = new ResizeObserver(() => onWidth(node.clientWidth));
    observer.observe(node);
    return () => observer.disconnect();
  }, [onWidth]);
  return <div ref={panel} style={{ flex: 1, minWidth: 0, overflowX: 'auto', overflowY: 'hidden', scrollbarWidth: 'none' }}
    onScroll={event => onOffset(event.currentTarget.scrollLeft)}>{children}</div>;
}
