import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { CalendarEvent } from '../src/domain/calendar.ts';
import { layoutDayEvents, minuteTime, timeMinutes } from '../src/domain/timeline.ts';
import { eventsByDate, previewEvents } from '../src/domain/previews.ts';

const event = (id: string, start: string, end: string, date = '2026-12-12'): CalendarEvent => ({ id, title: id, start, end, date, color: '#538BD4', location: '', origin: 'personal' });

test('converts wall-clock times precisely and clamps a late-day prefilled end', () => {
  assert.equal(timeMinutes('08:30'), 510);
  assert.equal(timeMinutes('23:59'), 1439);
  assert.equal(minuteTime(510), '08:30');
  assert.equal(minuteTime(24 * 60), '23:59');
  assert.equal(minuteTime(-10), '00:00');
  assert.throws(() => timeMinutes('24:00'));
});

test('positions events at the actual start and end without modifying input', () => {
  const input = [event('afternoon', '14:30', '15:45'), event('morning', '08:30', '09:30')];
  const before = structuredClone(input);
  const layout = layoutDayEvents(input);
  assert.equal(layout[0].event.id, 'morning');
  assert.equal(layout[0].start, 510);
  assert.equal(layout[0].end, 570);
  assert.equal(layout[1].end - layout[1].start, 75);
  assert.ok(layout.every((item) => item.lane === 0 && item.lanes === 1));
  assert.deepEqual(input, before);
});

test('adjacent appointments use full width while overlaps get separate lanes', () => {
  const adjacent = layoutDayEvents([event('a', '09:00', '10:00'), event('b', '10:00', '11:00')]);
  assert.deepEqual(adjacent.map(({ lane, lanes }) => ({ lane, lanes })), [{ lane: 0, lanes: 1 }, { lane: 0, lanes: 1 }]);
  const overlapping = layoutDayEvents([event('a', '13:30', '15:30'), event('b', '14:30', '15:30')]);
  assert.equal(overlapping[0].lanes, 2);
  assert.equal(overlapping[1].lanes, 2);
  assert.notEqual(overlapping[0].lane, overlapping[1].lane);
});

test('nested and chained overlaps never share a lane, later clusters reset their width', () => {
  const input = [event('a', '09:00', '12:00'), event('b', '09:30', '10:00'), event('c', '09:45', '11:00'), event('d', '11:00', '12:00'), event('later', '13:00', '14:00')];
  const layout = layoutDayEvents(input);
  for (const a of layout) for (const b of layout) {
    if (a !== b && a.start < b.end && b.start < a.end) assert.notEqual(a.lane, b.lane, `${a.event.id}/${b.event.id}`);
  }
  assert.ok(layout.slice(0, 4).every((item) => item.lanes === 3));
  assert.equal(layout[4].lanes, 1);
  assert.equal(layout[3].lane, layout[1].lane);
});

test('minimum visual sizes avoid covering short appointments and stay inside the day', () => {
  const layout = layoutDayEvents([event('short', '09:00', '09:05'), event('nearby', '09:10', '09:15'), event('late', '23:58', '23:59')], 25);
  assert.equal(layout[0].end, 545);
  assert.equal(layout[0].displayEnd, 565);
  assert.notEqual(layout[0].lane, layout[1].lane);
  assert.equal(layout[2].displayEnd, 1440);
  assert.throws(() => layoutDayEvents([event('bad', '10:00', '09:00')]));
});

test('colour previews keep chronological order and report hidden events accurately', () => {
  const input = [event('later', '14:00', '15:00'), event('earlier', '08:00', '09:00'), event('middle', '10:00', '11:00'), event('tomorrow', '07:00', '08:00', '2026-12-13')];
  const days = eventsByDate(input);
  assert.deepEqual(days.get('2026-12-12')?.map((item) => item.id), ['earlier', 'middle', 'later']);
  const preview = previewEvents(days.get('2026-12-12') ?? [], 2);
  assert.deepEqual(preview.visible.map((item) => item.id), ['earlier', 'middle']);
  assert.equal(preview.remaining, 1);
  assert.equal(preview.total, 3);
  assert.deepEqual(previewEvents([], 2), { visible: [], remaining: 0, total: 0 });
  assert.equal(previewEvents(input, 0).remaining, 4);
  assert.deepEqual(input.map((item) => item.id), ['later', 'earlier', 'middle', 'tomorrow']);
});
