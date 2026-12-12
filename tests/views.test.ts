import assert from 'node:assert/strict';
import { test } from 'node:test';
import { addMonths, isCalendarView, monthCells, periodEvents, startOfWeek, weekDates } from '../src/domain/views.ts';
import type { CalendarEvent } from '../src/domain/calendar.ts';

test('weeks start on Monday and include Sunday across month and year boundaries', () => {
  assert.equal(startOfWeek('2026-12-13'), '2026-12-07');
  assert.deepEqual(weekDates('2027-01-01'), ['2026-12-28', '2026-12-29', '2026-12-30', '2026-12-31', '2027-01-01', '2027-01-02', '2027-01-03']);
  assert.equal(startOfWeek('2026-12-07'), '2026-12-07');
});

test('month navigation clamps the day and crosses years without skipping February', () => {
  assert.equal(addMonths('2026-01-31', 1), '2026-02-28');
  assert.equal(addMonths('2024-01-31', 1), '2024-02-29');
  assert.equal(addMonths('2026-03-31', -1), '2026-02-28');
  assert.equal(addMonths('2026-12-15', 1), '2027-01-15');
  assert.equal(addMonths('2026-01-15', -1), '2025-12-15');
});

test('month grids include each day exactly once with aligned adjacent months', () => {
  const december = monthCells('2026-12-12');
  assert.equal(december.length, 35);
  assert.deepEqual(december[0], { date: '2026-11-30', inMonth: false });
  assert.deepEqual(december[34], { date: '2027-01-03', inMonth: false });
  assert.equal(december.filter((cell) => cell.inMonth).length, 31);
  assert.equal(new Set(december.map((cell) => cell.date)).size, 35);
  assert.equal(monthCells('2021-02-05').length, 28);
  assert.equal(monthCells('2026-03-12').length, 42);
  assert.equal(monthCells('2024-02-12').filter((cell) => cell.inMonth).length, 29);
});

test('supported year boundaries have no invalid selectable cells', () => {
  assert.equal(addMonths('0001-01-15', -1), '0001-01-15');
  assert.equal(addMonths('9999-12-15', 1), '9999-12-15');
  const last = monthCells('9999-12-31');
  assert.equal(last.filter((cell) => cell.inMonth).length, 31);
  assert.ok(last.some((cell) => cell.date === null));
  const valid = last.flatMap((cell) => cell.date ? [cell.date] : []);
  assert.equal(valid.length, new Set(valid).size);
});

test('each view filters its own period and keeps same-day events ordered', () => {
  const event = (id: string, date: string, start = '09:00'): CalendarEvent => ({ id, date, start, end: '12:00', title: id, location: '', color: '#216854', origin: 'personal' });
  const events = [event('outside-week', '2027-01-04'), event('month', '2026-12-01'), event('year', '2027-01-01'), event('later', '2026-12-31', '11:00'), event('earlier', '2026-12-31')];
  assert.deepEqual(periodEvents(events, 'day', '2026-12-31', '2026-12-31').map((item) => item.id), ['earlier', 'later']);
  assert.deepEqual(periodEvents(events, 'week', '2026-12-31', '2026-12-31').map((item) => item.id), ['earlier', 'later', 'year']);
  assert.deepEqual(periodEvents(events, 'month', '2026-12-31', '2026-12-31').map((item) => item.id), ['month', 'earlier', 'later']);
  assert.deepEqual(periodEvents(events, 'agenda', '2026-12-01', '2026-12-31').map((item) => item.id), ['earlier', 'later', 'year', 'outside-week']);
});

test('only supported view names are accepted from route parameters', () => {
  for (const value of ['day', 'week', 'month', 'agenda']) assert.equal(isCalendarView(value), true);
  for (const value of [undefined, null, '', 'year', ['month'], { toString: () => 'week' }]) assert.equal(isCalendarView(value), false);
});
