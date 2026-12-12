import assert from 'node:assert/strict';
import { test } from 'node:test';
import { exampleEvents, exampleSchedule, exampleTemplate } from '../src/domain/examples.ts';
import { decodeSnapshot, emptySnapshot, validateDraft } from '../src/domain/calendar.ts';

test('example events are valid, localised templates and never populate a new calendar', () => {
  const fr = exampleEvents('2026-12-12', 'fr');
  const en = exampleEvents('2026-12-12', 'en');
  assert.equal(fr.length, 5);
  assert.equal(new Set(fr.map((event) => event.id)).size, 5);
  assert.ok(fr.every((event) => validateDraft(event) === null));
  assert.notEqual(fr[0].title, en[0].title);
  assert.equal(fr[0].date, '2026-12-12');
  assert.equal(emptySnapshot().events.length, 0);
  assert.equal(decodeSnapshot(JSON.stringify({ ...emptySnapshot(), events: fr })).events.length, 5);
});

test('the full example calendar includes future dates and overlap templates without saving them', () => {
  const schedule = exampleSchedule('2026-12-31', 'fr');
  assert.equal(schedule.length, 11);
  assert.equal(new Set(schedule.map((item) => item.id)).size, 11);
  assert.ok(schedule.every((item) => validateDraft(item) === null));
  assert.ok(schedule.some((item) => item.date.startsWith('2027-01')));
  assert.equal(exampleTemplate('example-future-2', '2027-01-03', 'en')?.date, '2027-01-03');
  assert.equal(exampleTemplate('example-overlap', '2026-12-31', 'fr')?.start, '14:00');
  assert.equal(exampleTemplate('example-other-2', '2026-12-31', 'fr'), undefined);
  assert.equal(emptySnapshot().events.length, 0);
});
