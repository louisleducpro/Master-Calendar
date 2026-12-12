import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { PanResponder, Platform, View } from 'react-native';
import type { GestureResponderEvent, ScrollView } from 'react-native';
import { clampZoom, weekStep, zoomOffset } from '../domain/gestures';

export function DayStrip({ children, onStep }: React.PropsWithChildren<{ onStep: (step: number) => void }>) {
  const handlers = PanResponder.create({
    onMoveShouldSetPanResponderCapture: (_, g) => g.numberActiveTouches === 1 && Math.abs(g.dx) > 9 && Math.abs(g.dx) > Math.abs(g.dy) * 1.5,
    onPanResponderRelease: (_, g) => {
      const step = weekStep(g.dx, g.dy);
      if (step) onStep(step);
    },
  });
  return <View testID="day-strip" style={{ flexGrow: 1, flexShrink: 1 }} {...handlers.panHandlers}>{children}</View>;
}

type Point = { pageX: number; pageY: number };
function pair(a: Point, b: Point) {
  return { x: (a.pageX + b.pageX) / 2, y: (a.pageY + b.pageY) / 2,
    span: Math.hypot(a.pageX - b.pageX, a.pageY - b.pageY) };
}

export function useGridZoom(scale: number, setScale: (value: number) => void, gutter = 0) {
  const frame = useRef<View>(null);
  const vertical = useRef<ScrollView>(null);
  const body = useRef<{ scrollTo: (options: { x: number; animated: boolean }) => void }>(null);
  const header = useRef<ScrollView>(null);
  const offset = useRef({ x: 0, y: 0 });
  const pending = useRef<{ x: number; y: number } | null>(null);
  const origin = useRef({ x: 0, y: 0 });
  const pan = useRef<{ x: number; y: number; left: number; top: number } | null>(null);
  const pinch = useRef<null | { x: number; y: number; span: number; scale: number; left: number; top: number }>(null);
  const [active, setActive] = useState(false);
  const blockedUntil = useRef(0);

  function measure() {
    frame.current?.measureInWindow((x, y) => { origin.current = { x: x + gutter, y }; });
  }

  function start(e: GestureResponderEvent) {
    measure();
    const points = e.nativeEvent.touches;
    pan.current = scale > 1 && points.length === 1
      ? { x: points[0].pageX, y: points[0].pageY, left: offset.current.x, top: offset.current.y }
      : null;
    if (points.length !== 2) return;
    const center = pair(points[0], points[1]);
    if (center.span < 5) return;
    pinch.current = { ...center, scale, left: offset.current.x, top: offset.current.y };
    setActive(true);
  }

  function move(e: GestureResponderEvent) {
    const initial = pinch.current;
    const points = e.nativeEvent.touches;
    // A single translation drives both axes instead of two competing scroll gestures.
    const from = pan.current;
    if (from && points.length === 1) {
      const dx = from.x - points[0].pageX;
      const dy = from.y - points[0].pageY;
      if (Math.hypot(dx, dy) < 6) return;
      blockedUntil.current = Date.now() + 300;
      const x = Math.max(0, from.left + dx);
      body.current?.scrollTo({ x, animated: false });
      header.current?.scrollTo({ x, animated: false });
      vertical.current?.scrollTo({ y: Math.max(0, from.top + dy), animated: false });
      return;
    }
    if (!initial || points.length !== 2) return;
    const center = pair(points[0], points[1]);
    const next = clampZoom(initial.scale * center.span / initial.span);
    if (next === scale) return;
    const ratio = next / initial.scale;
    const { x, y } = origin.current;
    pending.current = {
      x: zoomOffset(initial.left, initial.x - x, center.x - x, ratio),
      y: zoomOffset(initial.top, initial.y - y, center.y - y, ratio),
    };
    setScale(next);
  }

  function finish() {
    pan.current = null;
    if (!pinch.current) return;
    pinch.current = null;
    blockedUntil.current = Date.now() + 300;
    setActive(false);
  }

  // Keep the browser from locking a zoomed drag onto one axis.
  useEffect(() => {
    if (Platform.OS !== 'web') return;
    const element = frame.current as unknown as HTMLElement;
    const preventZoom = (event: TouchEvent) => {
      if ((pan.current || event.touches.length > 1) && event.cancelable) event.preventDefault();
    };
    element.addEventListener('touchmove', preventZoom, { passive: false });
    return () => element.removeEventListener('touchmove', preventZoom);
  }, []);

  useLayoutEffect(() => {
    if (!pending.current) return;
    const { x, y } = pending.current;
    pending.current = null;
    body.current?.scrollTo({ x, animated: false });
    header.current?.scrollTo({ x, animated: false });
    vertical.current?.scrollTo({ y, animated: false });
  }, [scale]);

  function syncY(y: number) { offset.current.y = y; }

  function sync(x: number) {
    offset.current.x = x;
    header.current?.scrollTo({ x, animated: false });
  }

  return { vertical, body, header, offset, sync, syncY, active,
    allowTap: () => !pinch.current && Date.now() > blockedUntil.current,
    frameProps: { ref: frame, collapsable: false, testID: 'zoom-grid', onLayout: measure,
      onTouchStart: start, onTouchMove: move, onTouchEnd: finish, onTouchCancel: finish },
  };
}
