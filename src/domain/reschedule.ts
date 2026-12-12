import type { CalendarEvent } from './calendar.ts';
import { minuteTime, timeMinutes } from './timeline.ts';

export function reschedule(event: CalendarEvent, date: string, delta = 0): CalendarEvent {
  if (event.allDay) return { ...event, date };
  const start = timeMinutes(event.start);
  const duration = timeMinutes(event.end) - start;
  const next = Math.min(1439 - duration, Math.max(0, start + Math.round(delta / 5) * 5));
  return { ...event, date, start: minuteTime(next), end: minuteTime(next + duration) };
}
