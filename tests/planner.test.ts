import assert from 'node:assert/strict';
import { test } from 'node:test';
import { decodeSnapshot, emptySnapshot } from '../src/domain/calendar.ts';
import { conflictingDates, googleTemplate, nextSlot, occurrences, searchEvents } from '../src/domain/planner.ts';

const event = { id: 'a', title: 'Café & thé', date: '2024-01-31', start: '09:00', end: '10:00',
  origin: 'personal', location: 'Paris', color: '#538BD4', category: 'Amis', notes: '#1 + 2' } as const;

test('monthly copies clamp then recover the requested day', () => {
  assert.deepEqual(occurrences(event, 'monthly', '3').map(e => e.date), ['2024-01-31','2024-02-29','2024-03-31']);
  assert.deepEqual(occurrences(event, 'weekly', '53'), []);
  assert.deepEqual(occurrences({ ...event, date: '9999-12-31' }, 'daily', '2'), []);
});

test('later conflicts and back-to-back bookings are taken into account', () => {
  const dates = occurrences(event, 'weekly', '3');
  assert.deepEqual(conflictingDates([{ ...event, date: '2024-02-07' }], dates, 'b'), ['2024-02-07']);
  assert.deepEqual(nextSlot([event, { ...event, id: 'b', start: '10:00', end: '11:30' }], event, 'c'),
    { start: '11:30', end: '12:30' });
  assert.equal(nextSlot([{ ...event, end: '23:59' }], event, 'b'), undefined);
});

test('stored tasks remain searchable across fields and accents', () => {
  const snapshot = { ...emptySnapshot(), events: [{ ...event, task: 'todo' }, { ...event, id: 'b', task: 'done' }] };
  const events = decodeSnapshot(JSON.stringify(snapshot)).events;
  assert.deepEqual(searchEvents(events, 'CAFE amis paris #1', true), [snapshot.events[0]]);
  assert.throws(() => decodeSnapshot(JSON.stringify(snapshot).replace('todo', 'invalid')));
});

test('Google template preserves local hours and special characters', () => {
  const url = new URL(googleTemplate(event));
  assert.equal(url.origin, 'https://calendar.google.com');
  assert.equal(url.searchParams.get('dates'), '20240131T090000/20240131T100000');
  assert.equal(url.searchParams.get('text'), event.title);
  assert.equal(url.searchParams.get('details'), event.notes);
});
