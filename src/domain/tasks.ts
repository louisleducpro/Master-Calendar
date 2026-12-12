import { categoryDefaults } from './categories.ts';
import { emptySnapshot, upsertEvent } from './calendar.ts';
import type { CalendarEvent, PendingTask, Snapshot } from './calendar.ts';
import { minuteTime, timeMinutes } from './timeline.ts';

export type Task = PendingTask | CalendarEvent;
export type Slot = { date: string; minutes?: number };

export function taskMinutes(task: Task) {
  if ('duration' in task) return task.duration;
  return task.allDay ? 30 : timeMinutes(task.end) - timeMinutes(task.start);
}

export function scheduleTask(task: Task, slot: Slot, preferences = emptySnapshot().preferences): CalendarEvent {
  const duration = taskMinutes(task);
  const preferred = 'date' in task && !task.allDay ? timeMinutes(task.start) : 540;
  const start = Math.max(0, Math.min(1439 - duration, slot.minutes ?? preferred));
  const source = 'date' in task ? task : {
    id: task.id, title: task.title, task: task.task, location: '', ...categoryDefaults(preferences), origin: 'personal' as const,
  };
  return { ...source, allDay: false, date: slot.date, start: minuteTime(start), end: minuteTime(start + duration) };
}

export function placeTask(data: Snapshot, item: CalendarEvent): Snapshot {
  return { ...data, backlog: data.backlog?.filter(task => task.id !== item.id), events: upsertEvent(data.events, item) };
}

export function toggleTask(data: Snapshot, id: string): Snapshot {
  const toggle = <T extends Task>(item: T): T => item.id !== id || !item.task ? item
    : { ...item, task: item.task === 'done' ? 'todo' : 'done' };
  return { ...data, events: data.events.map(toggle), backlog: data.backlog?.map(toggle) };
}

export function deleteTasks(data: Snapshot, id?: string): Snapshot {
  const keep = (item: Task) => !item.task || (id ? item.id !== id : item.task !== 'done');
  return { ...data, events: data.events.filter(keep), backlog: data.backlog?.filter(keep) };
}
