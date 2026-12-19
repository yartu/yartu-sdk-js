export const CALL_EVENT_PREFIX = 'io.yartu.call';

export const CALL_EVENT_TYPES = Object.freeze({
  INVITE: `${CALL_EVENT_PREFIX}.invite`,
  ANSWER: `${CALL_EVENT_PREFIX}.answer`,
  DECLINE: `${CALL_EVENT_PREFIX}.decline`,
  HANGUP: `${CALL_EVENT_PREFIX}.hangup`
});

export const CALL_NOTIFICATION_TYPES = Object.freeze({ RING: 'ring', NOTIFICATION: 'notification' });
export const CALL_SCOPES = Object.freeze({ DM: 'dm', ROOM: 'room' });
export const CALL_KINDS = Object.freeze({ VOICE: 'voice', VIDEO: 'video' });

export const CALL_STATES = Object.freeze({
  RINGING: 'ringing',
  ACTIVE: 'active',
  ENDED: 'ended'
});

export const CALL_PARTICIPANT_STATES = Object.freeze({
  RINGING: 'ringing',
  ACCEPTED: 'accepted',
  DECLINED: 'declined',
  BUSY: 'busy',
  MISSED: 'missed'
});

export const CALL_DECLINE_REASONS = Object.freeze({ DECLINED: 'declined', BUSY: 'busy' });

export const CALL_HANGUP_REASONS = Object.freeze({
  ENDED: 'ended',
  CANCELLED: 'cancelled',
  TIMEOUT: 'timeout',
  FAILED: 'failed',
  GLARE: 'glare',
  DECLINED: 'declined',
  BUSY: 'busy'
});

export const CALL_PUSH_PHASES = Object.freeze({ INVITE: 'invite', CANCEL: 'cancel' });
export const CALL_PUSH_TYPE = 'chat_call';
export const CALL_PUSH_VERSION = 1;

export const CALL_TIMINGS = Object.freeze({
  RING_LIFETIME_MS: 30_000,
  GLARE_WINDOW_MS: 3000,
  JOIN_GRACE_MS: 60_000,
  MAX_DURATION_MS: 28_800_000,
  PUSH_TTL_S: 30,
  LATE_CARD_MS: 60_000
});

export const CALL_LIMITS = Object.freeze({
  RING_MAX_DEFAULT: 10,
  RING_MAX_MIN: 2,
  RING_MAX_MAX: 25,
  RETENTION_DAYS_DEFAULT: 90
});

export const CALL_ERRORS = Object.freeze({
  DISABLED: 'call_disabled',
  NOT_MEMBER: 'not_member',
  NOT_DM: 'not_dm',
  BOT_ROOM: 'bot_room',
  SELF_BUSY: 'caller_busy',
  CALLEE_BUSY: 'callee_busy',
  RING_LIMIT: 'ring_limit',
  NOT_FOUND: 'call_not_found',
  EXPIRED: 'call_expired',
  ENDED: 'call_ended',
  ALREADY_ANSWERED: 'already_answered',
  NOT_PARTICIPANT: 'not_participant',
  RATE_LIMITED: 'rate_limited',
  JITSI_UNAVAILABLE: 'jitsi_unavailable',
  BOT_NOT_IN_ROOM: 'bot_not_in_room'
});

export const isCallEventType = (type) => typeof type === 'string' && type.startsWith(`${CALL_EVENT_PREFIX}.`);
