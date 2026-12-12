import { isTime, sortEvents } from './calendar.ts';
import type { CalendarEvent } from './calendar.ts';

export const DAY_MINUTES = 24 * 60;
export function timeMinutes(time: string): number {
  if (!isTime(time)) throw new Error('Invalid time');
  const [hour, minute] = time.split(':').map(Number);
  return hour * 60 + minute;
}

export function minuteTime(minutes: number): string {
  const value = Math.min(DAY_MINUTES - 1, Math.max(0, Math.floor(minutes)));
  return `${String(Math.floor(value / 60)).padStart(2, '0')}:${String(value % 60).padStart(2, '0')}`;
}

export type PositionedEvent = { event: CalendarEvent; start: number; end: number; displayEnd: number; lane: number; lanes: number };

// Interval clusters share a lane count. Adjacent events can reuse the same lane.
// A minimum visual duration keeps short blocks from covering one another.
export function layoutDayEvents(events: CalendarEvent[], minimumMinutes = 0): PositionedEvent[] {
  const output: PositionedEvent[] = [];
  let cluster: PositionedEvent[] = [];
  let laneEnds: number[] = [];
  let clusterEnd = -1;
  function finishCluster() {
    for (const item of cluster) item.lanes = laneEnds.length;
    output.push(...cluster);
    cluster = [];
    laneEnds = [];
    clusterEnd = -1;
  }
  for (const event of sortEvents(events)) {
    const start = timeMinutes(event.start);
    const end = timeMinutes(event.end);
    if (end <= start) throw new Error('Invalid interval');
    const displayEnd = Math.min(DAY_MINUTES, Math.max(end, start + minimumMinutes));
    if (start >= clusterEnd) finishCluster();
    let lane = laneEnds.findIndex((laneEnd) => laneEnd <= start);
    if (lane === -1) lane = laneEnds.length;
    laneEnds[lane] = displayEnd;
    cluster.push({ event, start, end, displayEnd, lane, lanes: 1 });
    clusterEnd = Math.max(clusterEnd, displayEnd);
  }
  finishCluster();
  return output;
}
