import { test } from 'node:test';
import assert from 'node:assert/strict';
import { reschedule } from '../src/domain/reschedule.ts';

const item = { id: 'a', title: 'Cours', date: '2026-12-31', start: '08:07', end: '09:42',
  origin: 'personal', location: 'Paris', notes: 'A', color: '#538BD4' } as const;

test('moving across a year preserves time, identity and metadata', () => {
  assert.deepEqual(reschedule(item, '2027-01-01'), { ...item, date: '2027-01-01' });
});
test('drag snaps displacement to five minutes and keeps duration at day boundaries', () => {
  const move = (delta: number) => reschedule(item, item.date, delta);
  assert.deepEqual(move(14), { ...item, start: '08:22', end: '09:57' });
  assert.deepEqual(move(-900), { ...item, start: '00:00', end: '01:35' });
  assert.deepEqual(move(1200), { ...item, start: '22:24', end: '23:59' });
});
