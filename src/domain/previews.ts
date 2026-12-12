import { sortEvents } from './calendar.ts';
import type { CalendarEvent } from './calendar.ts';

export function eventsByDate(events: CalendarEvent[]): Map<string, CalendarEvent[]> {
  const grouped = new Map<string, CalendarEvent[]>();
  for (const event of sortEvents(events)) {
    const day = grouped.get(event.date) ?? [];
    day.push(event);
    grouped.set(event.date, day);
  }
  return grouped;
}

export function previewEvents(events: CalendarEvent[], limit: number) {
  const ordered = sortEvents(events);
  const visible = ordered.slice(0, Math.max(0, Math.floor(limit)));
  return { visible, remaining: ordered.length - visible.length, total: ordered.length };
}
