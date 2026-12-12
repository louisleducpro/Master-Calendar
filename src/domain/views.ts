import { dateObject, isDate, localDateKey, sortEvents } from './calendar.ts';
import type { CalendarEvent } from './calendar.ts';

export type CalendarView = 'day' | 'week' | 'month' | 'agenda';
export const isCalendarView = (value: unknown): value is CalendarView => typeof value === 'string' && ['day', 'week', 'month', 'agenda'].includes(value);

export function startOfWeek(key: string): string {
  const date = dateObject(key);
  date.setDate(date.getDate() - ((date.getDay() + 6) % 7));
  return localDateKey(date);
}

export function weekDates(key: string): string[] {
  const first = startOfWeek(key);
  return Array.from({ length: 7 }, (_, offset) => {
    const date = dateObject(first);
    date.setDate(date.getDate() + offset);
    return localDateKey(date);
  }).filter(isDate);
}

// Clamp the day so January 31 moves to February 28/29 instead of March.
export function addMonths(key: string, amount: number): string {
  const date = dateObject(key);
  const wantedDay = date.getDate();
  date.setDate(1);
  date.setMonth(date.getMonth() + amount);
  if (date.getFullYear() < 1 || date.getFullYear() > 9999) return key;
  const last = new Date(date);
  last.setMonth(last.getMonth() + 1);
  last.setDate(0);
  date.setDate(Math.min(wantedDay, last.getDate()));
  return localDateKey(date);
}

export type MonthCell = { date: string | null; inMonth: boolean };
export function monthCells(key: string): MonthCell[] {
  const first = `${key.slice(0, 7)}-01`;
  const date = dateObject(first);
  const offset = (date.getDay() + 6) % 7;
  const last = new Date(date);
  last.setMonth(last.getMonth() + 1);
  last.setDate(0);
  const length = Math.ceil((offset + last.getDate()) / 7) * 7;
  return Array.from({ length }, (_, index) => {
    const cellDate = dateObject(first);
    cellDate.setDate(cellDate.getDate() + index - offset);
    const candidate = localDateKey(cellDate);
    return { date: isDate(candidate) ? candidate : null, inMonth: candidate.slice(0, 7) === key.slice(0, 7) };
  });
}

export function periodEvents(events: CalendarEvent[], view: CalendarView, selected: string, today: string): CalendarEvent[] {
  const week = view === 'week' ? weekDates(selected) : [];
  return sortEvents(events).filter((event) => {
    if (view === 'agenda') return event.date >= today;
    if (view === 'month') return event.date.slice(0, 7) === selected.slice(0, 7);
    if (view === 'week') return week.includes(event.date);
    return event.date === selected;
  });
}
