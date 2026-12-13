import { test, expect } from '@jest/globals';
import * as c from '../src/Chat/callContract.js';

test('event types share the single prefix', () => {
  expect(Object.values(c.CALL_EVENT_TYPES).every((t) => t.startsWith(`${c.CALL_EVENT_PREFIX}.`))).toBe(true);
  expect(c.CALL_EVENT_TYPES.INVITE).toBe('io.yartu.call.invite');
});

test('isCallEventType matches only call events', () => {
  expect(c.isCallEventType('io.yartu.call.hangup')).toBe(true);
  expect(c.isCallEventType('io.yartu.meeting')).toBe(false);
  expect(c.isCallEventType()).toBe(false);
});

test('ring lifetime and push ttl agree', () => {
  expect(c.CALL_TIMINGS.RING_LIFETIME_MS / 1000).toBe(c.CALL_TIMINGS.PUSH_TTL_S);
  expect(c.CALL_LIMITS.RING_MAX_DEFAULT).toBeGreaterThanOrEqual(c.CALL_LIMITS.RING_MAX_MIN);
});

test('error codes are unique', () => {
  const v = Object.values(c.CALL_ERRORS);
  expect(new Set(v).size).toBe(v.length);
});
