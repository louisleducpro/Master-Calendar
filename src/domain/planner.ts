import { categoryLabel } from './categories.ts';
import { displayDate } from '../utils/format.ts';
import { addDays, conflicts, isDate, isTime, sortEvents } from './calendar.ts';
import type { CalendarEvent, EventDraft, Preferences } from './calendar.ts';
import { minuteTime, timeMinutes } from './timeline.ts';
import { addMonths } from './views.ts';

export const frequencies = ['once', 'daily', 'weekly', 'monthly', 'yearly'] as const;
export type Frequency = typeof frequencies[number];

export function occurrences(draft: EventDraft, frequency: Frequency, count: string): EventDraft[] {
  if (frequency === 'once') return [draft];
  if (!isDate(draft.date) || !/^([2-9]|[1-4]\d|5[0-2])$/.test(count)) return [];
  const result = [draft];
  for (let i = 1; i < Number(count); i++) {
    const date = frequency === 'yearly' ? addMonths(draft.date, i * 12)
      : frequency === 'monthly' ? addMonths(draft.date, i)
      : addDays(draft.date, i * (frequency === 'daily' ? 1 : 7));
    if (date <= result[i - 1].date) return [];
    result.push({ ...draft, date });
  }
  return result;
}

export function nextSlot(events: CalendarEvent[], draft: EventDraft, id: string) {
  if (draft.allDay || !isDate(draft.date) || !isTime(draft.start) || !isTime(draft.end) || draft.start >= draft.end) return;
  const duration = timeMinutes(draft.end) - timeMinutes(draft.start);
  let start = draft.start;
  for (const event of sortEvents(events.filter(e => !e.allDay && e.id !== id && e.date === draft.date))) {
    if (event.end <= start) continue;
    if (timeMinutes(event.start) >= timeMinutes(start) + duration) break;
    start = event.end;
  }
  const end = timeMinutes(start) + duration;
  if (end < 1440 && start !== draft.start) return { start, end: minuteTime(end) };
}

export function conflictingDates(events: CalendarEvent[], drafts: EventDraft[], id: string) {
  return drafts.filter(item => conflicts(events, item, id).length).map(item => item.date);
}

function normalize(text: string) {
  return text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

export function searchEvents(events: CalendarEvent[], query: string, pending: boolean, preferences?: Preferences) {
  const terms = normalize(query.trim()).split(/\s+/);
  return sortEvents(events.filter(event => {
    if (pending && event.task !== 'todo') return false;
    const text = normalize([event.title, event.location, event.notes, event.category, categoryLabel(event.category ?? '', preferences?.language ?? 'fr'), preferences ? displayDate(event.date, preferences) : event.date].join(' '));
    return terms.every(term => text.includes(term));
  }));
}

export function googleTemplate(event: EventDraft) {
  const stamp = (time: string) => event.date.replace(/-/g, '') + 'T' + time.replace(':', '') + '00';
  const params = new URLSearchParams({
    action: 'TEMPLATE', text: event.title, dates: event.allDay
      ? [event.date, addDays(event.date, 1)].join('/').replace(/-/g, '')
      : stamp(event.start) + '/' + stamp(event.end),
    location: event.location, details: event.notes ?? '', ctz: Intl.DateTimeFormat().resolvedOptions().timeZone,
  });
  return 'https://calendar.google.com/calendar/render?' + params.toString();
}
