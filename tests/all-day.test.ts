import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createRepository } from '../src/data/repository.ts';
import { conflicts, decodeSnapshot, emptySnapshot, sortEvents } from '../src/domain/calendar.ts';
import { googleTemplate, nextSlot, occurrences } from '../src/domain/planner.ts';
import { reschedule } from '../src/domain/reschedule.ts';

const timed = { id: 'one', title: 'Cours', date: '2024-02-29', start: '08:00', end: '10:00',
  location: '', color: '#538BD4', origin: 'personal' } as const;
const birthday = { ...timed, id: 'two', title: 'Anniversaire', allDay: true };

test('all-day entries come first and never block a time slot', () => {
  assert.deepEqual(sortEvents([timed, birthday]), [birthday, timed]);
  assert.deepEqual(conflicts([birthday], timed), []);
  assert.deepEqual(conflicts([timed], birthday), []);
  assert.equal(nextSlot([birthday], timed, 'new'), undefined);
  assert.equal(nextSlot([timed], birthday, 'new'), undefined);
  assert.deepEqual(reschedule(birthday, '2024-03-01', 125), { ...birthday, date: '2024-03-01' });
});

test('yearly dates recover leap day and export as whole calendar dates', () => {
  const copies = occurrences(birthday, 'yearly', '5');
  assert.equal(copies[1].date, '2025-02-28');
  assert.equal(copies[4].date, '2028-02-29');
  assert.equal(new URL(googleTemplate(birthday)).searchParams.get('dates'), '20240229/20240301');
});

test('events and preferences survive a fresh repository and preserve legacy timed entries', async () => {
  let raw = JSON.stringify({ ...emptySnapshot(), events: [timed] });
  const storage = { getItem: async () => raw, setItem: async (_: string, value: string) => { raw = value; } };
  const repo = createRepository(storage);
  await repo.load();
  const saved = await repo.update(data => ({ ...data, events: [...data.events, birthday],
    preferences: { language: 'en', dateFormat: 'iso', theme: 'light', displayName: 'Lucie', weekMode: 'list' } }));
  assert.deepEqual(await createRepository(storage).load(), saved);
  assert.throws(() => decodeSnapshot(raw.replace('"allDay":true', '"allDay":"yes"')));
});
