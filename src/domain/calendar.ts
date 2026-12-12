export type Language = 'fr' | 'en';
export type Preferences = { language: Language; theme: 'light' | 'dark'; dateFormat: 'dmy' | 'iso'; displayName?: string; weekMode?: 'grid' | 'list'; categoryColors?: Record<string, string> };
export type CalendarEvent = {
  id: string;
  title: string;
  date: string;
  start: string;
  end: string;
  location: string;
  allDay?: boolean;
  notes?: string;
  category?: string;
  task?: 'todo' | 'done';
  color: string;
  origin: 'personal';
};
export type EventDraft = Omit<CalendarEvent, 'id' | 'origin'>;
export type PendingTask = { id: string; title: string; duration: number; task: 'todo' | 'done' };
export type Snapshot = { version: 1; backlog?: PendingTask[]; events: CalendarEvent[]; preferences: Preferences };
// Keep the original colours valid so previously saved events remain readable.
export const EVENT_COLORS = ['#538BD4', '#F18E44', '#54AA80', '#AD70D5', '#E8C04F', '#216854', '#9A5737', '#5B62A0', '#8B4666'] as const;
export const emptySnapshot = (): Snapshot => ({
  version: 1,
  events: [],
  preferences: { language: 'fr', theme: 'dark', dateFormat: 'dmy' },
});

export function localDateKey(date = new Date()): string {
  return `${String(date.getFullYear()).padStart(4, '0')}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

export function isDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split('-').map(Number);
  const leap = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
  const days = [31, leap ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  return year >= 1 && month >= 1 && month <= 12 && day >= 1 && day <= days[month - 1];
}

export function dateObject(key: string): Date {
  if (!isDate(key)) throw new Error('Invalid date');
  const [year, month, day] = key.split('-').map(Number);
  const result = new Date(0);
  result.setFullYear(year, month - 1, day);
  result.setHours(12, 0, 0, 0);
  return result;
}

export function addDays(key: string, amount: number): string {
  const result = dateObject(key);
  result.setDate(result.getDate() + amount);
  const next = localDateKey(result);
  return isDate(next) ? next : key;
}

export const isTime = (value: string): boolean => /^([01]\d|2[0-3]):[0-5]\d$/.test(value);
export type ValidationError = 'titleRequired' | 'invalidDate' | 'invalidTime' | 'invalidRange';
export function validateDraft(draft: EventDraft): ValidationError | null {
  if (!draft.title.trim()) return 'titleRequired';
  if (!isDate(draft.date)) return 'invalidDate';
  if (!isTime(draft.start) || !isTime(draft.end)) return 'invalidTime';
  if (!draft.allDay && draft.end <= draft.start) return 'invalidRange';
  return null;
}

export function overlaps(a: EventDraft, b: EventDraft): boolean {
  return !a.allDay && !b.allDay && a.date === b.date && a.start < b.end && b.start < a.end;
}

export function conflicts(events: CalendarEvent[], draft: EventDraft, id?: string): CalendarEvent[] {
  return events.filter((event) => event.id !== id && overlaps(event, draft));
}

export function sortEvents(events: CalendarEvent[]): CalendarEvent[] {
  return [...events].sort((a, b) => a.date.localeCompare(b.date) || Number(!!b.allDay) - Number(!!a.allDay) || a.start.localeCompare(b.start) || a.end.localeCompare(b.end) || a.id.localeCompare(b.id));
}

export function upsertEvent(events: CalendarEvent[], event: CalendarEvent): CalendarEvent[] {
  const error = validateDraft(event);
  if (error) throw new Error(error);
  return sortEvents([...events.filter((item) => item.id !== event.id), { ...event, title: event.title.trim(), location: event.location.trim() }]);
}

function record(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function decodeSnapshot(raw: string): Snapshot {
  const value: unknown = JSON.parse(raw);
  if (!record(value) || value.version !== 1 || !Array.isArray(value.events) || !record(value.preferences)) throw new Error('Unsupported storage');
  const p = value.preferences;
  if (!['fr', 'en'].includes(String(p.language)) || !['light', 'dark'].includes(String(p.theme)) || !['dmy', 'iso'].includes(String(p.dateFormat))) throw new Error('Invalid preferences');
  if (p.weekMode !== undefined && p.weekMode !== 'grid' && p.weekMode !== 'list') throw new Error('Invalid week mode');
  if (p.displayName !== undefined && (typeof p.displayName !== 'string' || p.displayName.length > 40)) throw new Error('Invalid display name');
  if (p.categoryColors !== undefined && (!record(p.categoryColors) ||
    Object.values(p.categoryColors).some(color => !EVENT_COLORS.some(c => c === color)))) throw new Error('Invalid category colors');
  const ids = new Set<string>();
  if (value.backlog !== undefined) {
    if (!Array.isArray(value.backlog)) throw new Error('Invalid task list');
    for (const task of value.backlog) {
      if (!record(task) || typeof task.id !== 'string' || !task.id || ids.has(task.id) ||
        typeof task.title !== 'string' || !task.title.trim() || (task.task !== 'todo' && task.task !== 'done') ||
        typeof task.duration !== 'number' || !Number.isInteger(task.duration) || task.duration < 1 || task.duration > 1439)
        throw new Error('Invalid pending task');
      ids.add(task.id);
    }
  }
  for (const item of value.events) {
    if (!record(item) || ['id', 'title', 'date', 'start', 'end', 'location', 'color'].some((key) => typeof item[key] !== 'string') || item.origin !== 'personal') throw new Error('Invalid event');
    const event = item as CalendarEvent;
    if (!event.id || ids.has(event.id) || validateDraft(event) || !EVENT_COLORS.some((color) => color === event.color)) throw new Error('Invalid event');
    if (event.task !== undefined && event.task !== 'todo' && event.task !== 'done') throw new Error('Invalid task');
    if (event.notes !== undefined && typeof event.notes !== 'string') throw new Error('Invalid notes');
    if (event.category !== undefined && typeof event.category !== 'string') throw new Error('Invalid category');
    if (event.allDay !== undefined && typeof event.allDay !== 'boolean') throw new Error('Invalid all-day flag');
    ids.add(event.id);
  }
  return value as Snapshot;
}
