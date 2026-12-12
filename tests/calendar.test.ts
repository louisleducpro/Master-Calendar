import assert from 'node:assert/strict';
import { test } from 'node:test';
import { addDays, conflicts, decodeSnapshot, emptySnapshot, isDate, localDateKey, sortEvents, upsertEvent, validateDraft } from '../src/domain/calendar.ts';
import type { CalendarEvent, EventDraft } from '../src/domain/calendar.ts';

const draft: EventDraft = { title: 'Dentiste', date: '2026-12-12', start: '10:00', end: '11:00', location: '', color: '#216854' };
const event: CalendarEvent = { ...draft, id: 'one', origin: 'personal' };

test('validates real civil dates, leap years, time boundaries and a nonempty title', () => {
  assert.equal(isDate('2024-02-29'), true);
  for (const date of ['2026-02-29', '1900-02-29', '2026-04-31', '2026-13-01', '0000-01-01', '2026-1-01']) assert.equal(isDate(date), false, date);
  assert.equal(isDate('2000-02-29'), true);
  assert.equal(validateDraft(draft), null);
  assert.equal(validateDraft({ ...draft, title: '  ' }), 'titleRequired');
  assert.equal(validateDraft({ ...draft, date: '2026-02-30' }), 'invalidDate');
  assert.equal(validateDraft({ ...draft, end: '24:00' }), 'invalidTime');
  assert.equal(validateDraft({ ...draft, end: '10:00' }), 'invalidRange');
  assert.equal(validateDraft({ ...draft, end: '09:00' }), 'invalidRange');
});

test('civil day navigation crosses month, year and daylight saving boundaries', () => {
  const originalTimezone = process.env.TZ;
  process.env.TZ = 'Europe/Paris';
  try {
    assert.equal(addDays('2026-12-31', 1), '2027-01-01');
    assert.equal(addDays('2024-03-01', -1), '2024-02-29');
    assert.equal(addDays('2026-03-29', 1), '2026-03-30');
    assert.equal(addDays('2026-10-25', 1), '2026-10-26');
    assert.equal(localDateKey(new Date(2026, 0, 1, 0, 5)), '2026-01-01');
  } finally {
    if (originalTimezone === undefined) delete process.env.TZ;
    else process.env.TZ = originalTimezone;
  }
});

test('overlaps exclude adjacent times, other days and the event being edited', () => {
  assert.equal(conflicts([event], { ...draft, start: '11:00', end: '12:00' }).length, 0);
  assert.equal(conflicts([event], { ...draft, start: '09:00', end: '10:00' }).length, 0);
  assert.equal(conflicts([event], { ...draft, start: '10:30', end: '12:00' }).length, 1);
  assert.equal(conflicts([event], { ...draft, start: '09:00', end: '12:00' }).length, 1);
  assert.equal(conflicts([event], { ...draft, date: '2026-12-13' }).length, 0);
  assert.equal(conflicts([event], draft, event.id).length, 0);
});

test('editing preserves the ID, removes no other event, trims fields and sorts', () => {
  const other = { ...event, id: 'two', start: '08:00', end: '09:00' };
  const result = upsertEvent([event, other], { ...event, title: '  Déjeuner  ', location: '  Paris  ' });
  assert.equal(result.length, 2);
  assert.deepEqual(result.map((item) => item.id), ['two', 'one']);
  assert.equal(result[1].title, 'Déjeuner');
  assert.equal(result[1].location, 'Paris');
  assert.equal(event.title, 'Dentiste');
  assert.deepEqual(sortEvents([{ ...event, date: '2026-12-13' }, other]).map((item) => item.id), ['two', 'one']);
});

test('storage rejects malformed, unknown, duplicated and invalid records', () => {
  const good = { ...emptySnapshot(), events: [event] };
  assert.deepEqual(decodeSnapshot(JSON.stringify(good)), good);
  for (const value of ['{', 'null', '{}', JSON.stringify({ ...good, version: 2 }), JSON.stringify({ ...good, events: [event, event] }), JSON.stringify({ ...good, events: [{ ...event, date: 'no' }] }), JSON.stringify({ ...good, preferences: { language: 'de' } })]) assert.throws(() => decodeSnapshot(value));
});

test('new palette and optional profile preserve compatibility with original stored calendars', () => {
  const old = { ...emptySnapshot(), preferences: { language: 'fr', theme: 'light', dateFormat: 'dmy' }, events: [event] };
  assert.deepEqual(decodeSnapshot(JSON.stringify(old)), old);
  const updated = { ...old, preferences: { ...old.preferences, displayName: 'Louis' }, events: [{ ...event, color: '#538BD4' }] };
  assert.deepEqual(decodeSnapshot(JSON.stringify(updated)), updated);
  assert.throws(() => decodeSnapshot(JSON.stringify({ ...updated, preferences: { ...updated.preferences, displayName: 4 } })));
  assert.throws(() => decodeSnapshot(JSON.stringify({ ...updated, preferences: { ...updated.preferences, displayName: 'x'.repeat(41) } })));
});
