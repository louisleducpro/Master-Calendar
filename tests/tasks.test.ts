import { test } from 'node:test';
import assert from 'node:assert/strict';
import { decodeSnapshot, emptySnapshot } from '../src/domain/calendar.ts';
import { applyCategories, categories, recolor } from '../src/domain/categories.ts';
import { deleteTasks, placeTask, scheduleTask, toggleTask } from '../src/domain/tasks.ts';
import { displayDate, parseDateInput } from '../src/utils/format.ts';
import { searchEvents } from '../src/domain/planner.ts';

const task = { id: 'todo1', title: 'Faire les courses', duration: 45, task: 'todo' as const };
const event = scheduleTask(task, { date: '2026-12-31', minutes: 780 });
const data = { ...emptySnapshot(), backlog: [task] };

test('a queued task survives reload and becomes one scheduled event', () => {
  const reloaded = decodeSnapshot(JSON.stringify(data));
  assert.deepEqual(reloaded.backlog, [task]);
  const saved = placeTask(reloaded, event);
  assert.deepEqual(saved.backlog, []);
  assert.equal(saved.events[0].end, '13:45');
  const moved = placeTask(saved, scheduleTask(event, { date: '2027-01-01', minutes: 1430 }));
  assert.equal(moved.events.length, 1);
  assert.equal(moved.events[0].start, '23:14');
  assert.equal(moved.events[0].end, '23:59');
});

test('bulk and individual removal preserve ordinary appointments and unfinished tasks', () => {
  const appointment = { ...event, id: 'other', task: undefined };
  const list = { ...data, events: [appointment, { ...event, id: 'two' }] };
  const checked = toggleTask(list, 'two');
  assert.deepEqual(deleteTasks(checked).events, [appointment]);
  assert.deepEqual(deleteTasks(checked).backlog, [task]);
  assert.equal(toggleTask(checked, 'two').events[1].task, 'todo');
  assert.deepEqual(deleteTasks(list, 'todo1').backlog, []);
  assert.deepEqual(deleteTasks(toggleTask(list, 'todo1')).backlog, []);
});

test('formatted dates round-trip and are searchable with either preference', () => {
  for (const dateFormat of ['dmy', 'iso'] as const) {
    const preferences = { ...data.preferences, dateFormat };
    const text = dateFormat === 'dmy' ? '31/12/2026' : '2026-12-31';
    assert.equal(displayDate(event.date, preferences), text);
    assert.equal(parseDateInput(text, preferences), event.date);
    assert.deepEqual(searchEvents([event], text, false, preferences), [event]);
  }
});

test('category colors update matching events and persist as defaults', () => {
  const changed = recolor({ ...emptySnapshot(), events: [{ ...event, category: 'Sport' }] }, 'Sport', '#AD70D5');
  const stored = decodeSnapshot(JSON.stringify(changed));
  assert.equal(stored.events[0].color, '#AD70D5');
  assert.equal(categories(stored).get('Sport'), '#AD70D5');
  assert.throws(() => decodeSnapshot(JSON.stringify({ ...data, backlog: [{ ...task, duration: 0 }] })));
});

test('legacy events and newly planned tasks use the configured category palette', () => {
  const settings = recolor(data, 'Personnel', '#538BD4');
  const snapshot = applyCategories({ ...settings, events: [
    { ...event, category: undefined, color: '#54AA80' },
    { ...event, id: 'second', category: 'Sport', color: '#538BD4' },
  ] });
  assert.equal(snapshot.events[0].category, 'Personnel');
  assert.equal(snapshot.events[0].color, '#538BD4');
  assert.equal(snapshot.events[1].color, categories(settings).get('Sport'));
  assert.equal(scheduleTask(task, { date: event.date }, settings.preferences).color, '#538BD4');
  assert.deepEqual(applyCategories(snapshot), snapshot);
});
