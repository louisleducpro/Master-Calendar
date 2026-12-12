import { test } from 'node:test';
import assert from 'node:assert/strict';
import { clampZoom, weekStep, zoomOffset } from '../src/domain/gestures.ts';

test('only deliberate lateral swipes move by one week', () => {
  assert.equal(weekStep(-150, 5), 1);
  assert.equal(weekStep(90, 12), -1);
  assert.equal(weekStep(30, 0), 0);
  assert.equal(weekStep(80, 90), 0);
});

test('the calendar coordinate under a moving pinch stays at its midpoint', () => {
  const offset = zoomOffset(220, 105, 117, 2.5);
  assert.equal((offset + 117) / 2.5, 325);
  assert.equal(zoomOffset(offset, 117, 105, 1 / 2.5), 220);
  assert.equal(zoomOffset(0, 100, 100, 0.5), 0);
  assert.equal(clampZoom(0.7), 1);
  assert.equal(clampZoom(7), 5);
});
