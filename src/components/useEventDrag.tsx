import { DragPreview, SetDropSlot } from './DragBubble';
import type { Slot } from '../domain/tasks';
import { displayDate } from '../utils/format';
import { useUI } from './ui';
import { useContext, useImperativeHandle, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Platform } from 'react-native';
import type { GestureResponderEvent } from 'react-native';
import { addDays } from '../domain/calendar';
import type { CalendarEvent } from '../domain/calendar';
import { reschedule } from '../domain/reschedule';
import type { useGridZoom } from './CalendarGestures';

export type Drop = (items: CalendarEvent[]) => void;
type Point = { pageX: number; pageY: number };
export type TaskTarget = (x: number, y: number, report: (slot?: Slot) => void) => void;
type Options = { target?: React.Ref<TaskTarget>; onDrop: Drop; grid?: {
  zoom: ReturnType<typeof useGridZoom>; dates: (string | null)[]; column: number;
  row?: number; perMinute?: number; onEdge: (step: number) => void };
};

export function useEventDrag(options: Options) {
  const { preferences } = useUI();
  const latest = useRef(options);
  useLayoutEffect(() => { latest.current = options; });
  // The drawer and the grid share window coordinates, including current zoom and scroll offsets.
  useImperativeHandle(options.target, () => (x, y, report) => {
    const grid = latest.current.grid;
    if (!grid) return report();
    const { zoom, column, row, dates, perMinute } = grid;
    zoom.frameProps.ref.current?.measureInWindow((left, top, width, height) => {
      const gutter = row ? 0 : 44;
      if (x < left + gutter || x >= left + width || y < top || y >= top + height) return report();
      const col = Math.floor((x - left - gutter + zoom.offset.current.x) / column);
      const vertical = y - top + zoom.offset.current.y;
      const date = dates[(row ? Math.floor(vertical / row) * 7 : 0) + col];
      report(date ? { date, minutes: perMinute ? Math.round(vertical / perMinute / 5) * 5 : undefined } : undefined);
    });
  }, []);
  const setSlot = useContext(SetDropSlot);
  const showPreview = useContext(DragPreview);
  const [dragging, setDragging] = useState(false);
  const stop = useRef<() => void>(() => {});
  const move = useRef<(p: Point) => void>(() => {});
  const release = useRef<() => void>(() => {});
  const blocked = useRef(0);
  useEffect(() => () => stop.current(), []);

  function begin(e: GestureResponderEvent, items: CalendarEvent[]) {
    stop.current();
    if (!items.length || e.nativeEvent.touches.length !== 1) return;
    const touch = e.nativeEvent.touches[0];
    const start = { pageX: touch.pageX, pageY: touch.pageY };
    let point = start;
    let live = false;
    let moved = false;
    let edge = 0;
    let since = 0;
    let timer: ReturnType<typeof setInterval> | undefined;
    let bounds: { left: number; top: number; width: number; height: number } | undefined;
    const zoom = latest.current.grid?.zoom;
    const startScroll = zoom?.offset.current.y ?? 0;
    zoom?.frameProps.ref.current?.measureInWindow((left, top, width, height) => {
      bounds = { left, top, width, height };
    });

    function target() {
      if (!latest.current.grid) {
        const date = addDays(items[0].date, Math.round((point.pageX - start.pageX) / 80));
        return [reschedule(items[0], date, point.pageY - start.pageY)];
      }
      if (!bounds) return [];
      const { dates, column, row, perMinute, zoom } = latest.current.grid;
      const x = point.pageX - bounds.left;
      const y = point.pageY - bounds.top;
      if (x < -12 || x > bounds.width + 12 || y < 0 || y > bounds.height) return [];
      const offset = zoom.offset.current;
      const col = Math.min(6, Math.max(0, Math.floor((x - (row ? 0 : 44) + offset.x) / column)));
      const index = row ? Math.floor((y + offset.y) / row) * 7 + col : col;
      const date = dates[index];
      const delta = perMinute ? (point.pageY - start.pageY + offset.y - startScroll) / perMinute : 0;
      return date ? items.map(item => reschedule(item, date, delta)) : [];
    }

    let previous: CalendarEvent | undefined;
    function preview(item?: CalendarEvent) {
      // Only recompute grid layout when the destination actually changes.
      if (zoom && (previous?.date !== item?.date || previous?.start !== item?.start)) {
        previous = item;
        setSlot(item ?? null);
      }
      const first = items[0];
      const time = item?.allDay ? '' : item ? item.start + '–' + item.end : '';
      const label = item ? [edge < 0 && '‹', displayDate(item.date, preferences), time, edge > 0 && '›'].filter(Boolean).join('  ') : '×';
      showPreview({ floating: !zoom || !item, x: point.pageX, y: point.pageY, color: first.color,
        title: items.length > 1 ? first.title + '  +' + (items.length - 1) : first.title, label });
    }

    function tick() {
      if (!live) return;
      if (!latest.current.grid) {
        preview(target()[0]);
        return;
      }
      if (!bounds) return;
      const { zoom, onEdge } = latest.current.grid;
      const y = point.pageY - bounds.top;
      const x = point.pageX - bounds.left;
      const side = !moved || y < 0 || y > bounds.height || x < -12 || x > bounds.width + 12 ? 0
        : x < 26 ? -1 : x > bounds.width - 26 ? 1 : 0;
      if (side !== edge) { edge = side; since = Date.now(); }
      if (edge && Date.now() - since >= 650) {
        since = Date.now() + 300;
        onEdge(edge);
      }
      if (moved && !side && y >= 0 && y <= bounds.height && (y < 30 || y > bounds.height - 30)) {
        zoom.vertical.current?.scrollTo({ y: Math.max(0, zoom.offset.current.y + (y < 30 ? -12 : 12)), animated: false });
      }
      preview(target()[0]);
    }

    const hold = setTimeout(() => {
      live = true;
      setDragging(true);
      blocked.current = Infinity;
      tick();
      if (zoom) timer = setInterval(tick, 65);
    }, 420);
    move.current = p => {
      point = p;
      if (Math.hypot(p.pageX - start.pageX, p.pageY - start.pageY) > 8) {
        if (!live) { stop.current(); return; }
        moved = true;
      }
      if (live) tick();
    };
    release.current = () => {
      const proposed = live && moved ? target() : [];
      stop.current();
      if (proposed.length) latest.current.onDrop(proposed);
    };

    // Keep tracking the original touch even when changing periods unmounts its cell.
    const node = Platform.OS === 'web' ? e.target as unknown as HTMLElement : null;
    const cancel = () => stop.current();
    const drag = (event: TouchEvent) => {
      if (event.touches.length !== 1) return cancel();
      if (live && event.cancelable) event.preventDefault();
      move.current(event.touches[0]);
    };
    const end = () => release.current();
    node?.addEventListener('touchmove', drag, { passive: false });
    node?.addEventListener('touchend', end);
    node?.addEventListener('touchcancel', cancel);
    stop.current = () => {
      clearTimeout(hold);
      clearInterval(timer);
      if (live) { blocked.current = Date.now() + 350; setDragging(false); showPreview(null); setSlot(null); }
      node?.removeEventListener('touchmove', drag);
      node?.removeEventListener('touchend', end);
      node?.removeEventListener('touchcancel', cancel);
      move.current = release.current = stop.current = () => {};
    };
  }

  const frame = options.grid?.zoom.frameProps;
  return {
    begin, dragging, allowTap: () => Date.now() > blocked.current,
    frame: { ...frame,
      onMoveShouldSetResponderCapture: () => Platform.OS !== 'web' && blocked.current === Infinity,
      onResponderTerminationRequest: () => blocked.current !== Infinity,
      onResponderTerminate: () => stop.current(),
      onTouchStart(e: GestureResponderEvent) {
        if (e.nativeEvent.touches.length > 1) stop.current();
        frame?.onTouchStart(e);
      },
      onTouchMove(e: GestureResponderEvent) {
        if (Platform.OS !== 'web' && e.nativeEvent.touches.length === 1) move.current(e.nativeEvent.touches[0]);
        if (blocked.current !== Infinity) frame?.onTouchMove(e);
      },
      onTouchEnd() { if (Platform.OS !== 'web') release.current(); frame?.onTouchEnd(); },
      onTouchCancel() { stop.current(); frame?.onTouchCancel(); },
    },
  };
}
