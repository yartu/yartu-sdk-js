import { jest, test, expect } from '@jest/globals';

const store = { 'yartu-token': 'tok', 'yartu-device-id': 'dev-1' };
globalThis.window = {
  localStorage: {
    getItem: (k) => store[k] ?? null,
    setItem: (k, v) => {
      store[k] = v;
    }
  }
};

const { default: factory } = await import('../src/Chat/index.js');
const Chat = factory({});

let overrides = '{"a":1}';
const join = () => ({
  getDomain: () => 'meet.example',
  getRoom: () => 'room1',
  getJwt: () => 'secret-jwt',
  getExpiresAtMs: () => 123,
  getVideo: () => true,
  getConfigOverrides: () => overrides
});

const response = (code = 0) => ({
  getCode: () => code,
  getMessage: () => (code == 0 ? 'SUCCESS' : 'FAIL'),
  getEnabled: () => true,
  getHomeserverUrl: () => 'https://chat.example',
  getServerName: () => 'example',
  getUserId: () => '@u:example',
  getPushGatewayUrl: () => 'https://push.example',
  getBotUserId: () => '@bot:example',
  getBotEnabled: () => true,
  getNotifyRoute: () => 'auto',
  getCallsEnabled: () => true,
  getCallRingMax: () => 8,
  getPresenceEnabled: () => true,
  getMode: () => 'chat',
  getMxid: () => '@bob:example',
  getDisplayName: () => 'Bob',
  getUnverified: () => false,
  getUuid: () => 'uuid-1',
  getAdded: () => 2,
  getToken: () => 'jwt',
  getExpiresIn: () => 60,
  getCallId: () => 'call-1',
  getState: () => 'ringing',
  getNotificationType: () => 'ring',
  getMerged: () => false,
  getLifetimeMs: () => 30_000,
  getServerNowMs: () => 1000,
  getEndReason: () => 'hangup',
  getJoin: () => join(),
  getKind: () => 'video',
  getScope: () => 'dm',
  getRoomId: () => '!r:example',
  getCaller: () => ({
    getMxid: () => '@a:example',
    getDisplayName: () => 'Ann',
    getAvatarMxc: () => 'mxc://x/y'
  }),
  getRemainingMs: () => 5000,
  getParticipants: () => ({
    getTotal: () => 2,
    getAccepted: () => 1,
    getDeclined: () => 0,
    getSelfState: () => 'ringing'
  }),
  getFound: () => true,
  getDirection: () => 'incoming',
  getUntilMs: () => 99
});

const make = (rpc, res, err = null) => {
  const c = new Chat({ endpoint: 'http://x' });
  c.client = { [rpc]: jest.fn((req, md, cb) => cb(err, res)) };
  return c;
};

test('getChatConfig resolves with config fields', async () => {
  const c = make('getChatConfig', response());
  const res = await c.getChatConfig();
  expect(c.client.getChatConfig.mock.calls[0][1]).toEqual({
    Authentication: 'tok'
  });
  expect(res).toEqual({
    code: 0,
    enabled: true,
    homeserverUrl: 'https://chat.example',
    serverName: 'example',
    userId: '@u:example',
    pushGatewayUrl: 'https://push.example',
    botUserId: '@bot:example',
    botEnabled: true,
    notifyRoute: 'auto',
    callsEnabled: true,
    callRingMax: 8,
    presenceEnabled: true,
    message: 'SUCCESS'
  });
});

test('getChatConfig rejects on 403', async () => {
  const c = make('getChatConfig', response(403));
  await expect(c.getChatConfig()).rejects.toEqual({
    code: 403,
    message: 'FAIL'
  });
});

test('getChatLoginToken resolves with token and device id', async () => {
  const c = make('getChatLoginToken', response());
  const res = await c.getChatLoginToken();
  expect(res).toEqual({
    code: 0,
    token: 'jwt',
    expiresIn: 60,
    deviceId: 'YARTU_dev-1',
    message: 'SUCCESS'
  });
});

test.each([429, 503])('getChatLoginToken rejects on %i', async (code) => {
  const c = make('getChatLoginToken', response(code));
  await expect(c.getChatLoginToken()).rejects.toEqual({
    code,
    message: 'FAIL'
  });
});

test('grpc error rejects through handleError', async () => {
  const c = make('getChatConfig', null, { code: 14, message: 'down' });
  await expect(c.getChatConfig()).rejects.toEqual({
    code: 14,
    message: 'down'
  });
  const t = make('getChatLoginToken', null, { code: 14, message: 'down' });
  await expect(t.getChatLoginToken()).rejects.toEqual({
    code: 14,
    message: 'down'
  });
});

test('getChatDeviceId is stable', () => {
  const c = make('getChatConfig', response());
  expect(c.getChatDeviceId()).toBe('YARTU_dev-1');
  expect(c.getChatDeviceId()).toBe('YARTU_dev-1');
});

test('getChatDeviceId persists a generated id', () => {
  delete store['yartu-device-id'];
  const c = make('getChatConfig', response());
  const first = c.getChatDeviceId();
  expect(first).toMatch(/^YARTU_.+/);
  expect(store['yartu-device-id']).toBe(first.slice('YARTU_'.length));
  expect(c.getChatDeviceId()).toBe(first);
});

test('resolveChatUser sets username and resolves mxid', async () => {
  const c = make('resolveChatUser', response());
  const res = await c.resolveChatUser('bob@x');
  expect(c.client.resolveChatUser.mock.calls[0][0].getUsername()).toBe('bob@x');
  expect(res).toEqual({ code: 0, mxid: '@bob:example', message: 'SUCCESS' });
});

test('resolveChatUser rejects with code and message', async () => {
  const res = { ...response(404), getMessage: () => 'chat_unavailable' };
  const c = make('resolveChatUser', res);
  await expect(c.resolveChatUser('bob@x')).rejects.toEqual({
    code: 404,
    message: 'chat_unavailable'
  });
});

test('resolveChatUser grpc error rejects through handleError', async () => {
  const c = make('resolveChatUser', null, { code: 14, message: 'down' });
  await expect(c.resolveChatUser('b')).rejects.toEqual({
    code: 14,
    message: 'down'
  });
});

test('resolveExternalChatUser sets address and resolves identity', async () => {
  const c = make('resolveExternalChatUser', response());
  const res = await c.resolveExternalChatUser('bob@ext.test');
  expect(c.client.resolveExternalChatUser.mock.calls[0][0].getAddress()).toBe(
    'bob@ext.test'
  );
  expect(res).toEqual({
    code: 0,
    userId: '@u:example',
    displayName: 'Bob',
    unverified: false,
    message: 'SUCCESS'
  });
});

test('resolveExternalChatUser rejects with code and message', async () => {
  const c = make('resolveExternalChatUser', response(429));
  await expect(c.resolveExternalChatUser('b@x')).rejects.toEqual({
    code: 429,
    message: 'FAIL'
  });
});

test('resolveExternalChatUser grpc error rejects through handleError', async () => {
  const c = make('resolveExternalChatUser', null, {
    code: 7,
    message: 'denied'
  });
  await expect(c.resolveExternalChatUser('b@x')).rejects.toEqual({
    code: 7,
    message: 'denied'
  });
});

test('startRoomMeeting sets room and title and resolves', async () => {
  const c = make('startRoomMeeting', response());
  const res = await c.startRoomMeeting('!r', 'T');
  const req = c.client.startRoomMeeting.mock.calls[0][0];
  expect(req.getRoomId()).toBe('!r');
  expect(req.getTitle()).toBe('T');
  expect(res).toEqual({
    code: 0,
    uuid: 'uuid-1',
    added: 2,
    message: 'SUCCESS'
  });
});

test('startRoomMeeting rejects with code and message', async () => {
  const res = { ...response(403), getMessage: () => 'not_member' };
  const c = make('startRoomMeeting', res);
  await expect(c.startRoomMeeting('!r', 'T')).rejects.toEqual({
    code: 403,
    message: 'not_member'
  });
});

const orgResponse = (code = 0) => ({
  ...response(code),
  getContact: () => 'allowlist',
  getRealmMode: () => 'allowlist',
  getAllowlistList: () => ['bob@org.example'],
  getOrganizationsList: () => [
    {
      getServerName: () => 'org.example',
      getName: () => 'Org',
      getDomain: () => 'org.example',
      getStatus: () => 'active',
      getAllowed: () => true
    }
  ]
});

test('listExternalOrganizations resolves with camelCase organizations', async () => {
  const c = make('listExternalOrganizations', orgResponse());
  const res = await c.listExternalOrganizations();
  expect(res).toEqual({
    code: 0,
    serverName: 'example',
    contact: 'allowlist',
    realmMode: 'allowlist',
    allowlist: ['bob@org.example'],
    organizations: [
      {
        serverName: 'org.example',
        name: 'Org',
        domain: 'org.example',
        status: 'active',
        allowed: true
      }
    ],
    message: 'SUCCESS'
  });
});

test('listExternalOrganizations rejects with code and message', async () => {
  const c = make('listExternalOrganizations', orgResponse(403));
  await expect(c.listExternalOrganizations()).rejects.toEqual({
    code: 403,
    message: 'FAIL'
  });
});

test('listExternalOrganizations grpc error rejects through handleError', async () => {
  const c = make('listExternalOrganizations', null, {
    code: 14,
    message: 'down'
  });
  await expect(c.listExternalOrganizations()).rejects.toEqual({
    code: 14,
    message: 'down'
  });
});

const joinObj = (configOverrides) => ({
  domain: 'meet.example',
  room: 'room1',
  jwt: 'secret-jwt',
  expiresAtMs: 123,
  video: true,
  configOverrides
});

test('startChatCall sends request fields and resolves', async () => {
  const c = make('startChatCall', response());
  const res = await c.startChatCall('!r:example', true, true);
  const [req, md] = c.client.startChatCall.mock.calls[0];
  expect(md).toEqual({ Authentication: 'tok' });
  expect(req.getRoomId()).toBe('!r:example');
  expect(req.getVideo()).toBe(true);
  expect(req.getRing()).toBe(true);
  expect(req.getDeviceId()).toBe(c.getChatDeviceId());
  expect(res).toEqual({
    code: 0,
    callId: 'call-1',
    state: 'ringing',
    notificationType: 'ring',
    merged: false,
    lifetimeMs: 30_000,
    serverNowMs: 1000
  });
});

test('startChatCall rejects with callId on callee_busy', async () => {
  const res = { ...response(409), getMessage: () => 'callee_busy' };
  const c = make('startChatCall', res);
  await expect(c.startChatCall('!r', false, true, 'd')).rejects.toEqual({
    code: 409,
    message: 'callee_busy',
    callId: 'call-1'
  });
});

test('startChatCall rejects without callId on other errors', async () => {
  const c = make('startChatCall', response(403));
  await expect(c.startChatCall('!r', false, true)).rejects.toEqual({
    code: 403,
    message: 'FAIL'
  });
});

test('startChatCall grpc error rejects through handleError', async () => {
  const c = make('startChatCall', null, { code: 14, message: 'down' });
  await expect(c.startChatCall('!r', false, true)).rejects.toBeDefined();
});

test('answerChatCall resolves with parsed join and custom device id', async () => {
  overrides = '{"a":1}';
  const c = make('answerChatCall', response());
  const res = await c.answerChatCall('call-1', 'dev');
  const req = c.client.answerChatCall.mock.calls[0][0];
  expect(req.getCallId()).toBe('call-1');
  expect(req.getDeviceId()).toBe('dev');
  expect(res).toEqual({ code: 0, join: joinObj({ a: 1 }), serverNowMs: 1000 });
});

test('joinChatCall defaults device id and tolerates bad overrides', async () => {
  overrides = '{bad';
  const c = make('joinChatCall', response());
  const res = await c.joinChatCall('call-1');
  const req = c.client.joinChatCall.mock.calls[0][0];
  expect(req.getDeviceId()).toBe(c.getChatDeviceId());
  expect(res.join).toEqual(joinObj({}));
  overrides = '{"a":1}';
});

test('joinChatCall rejects on error code', async () => {
  const c = make('joinChatCall', response(404));
  await expect(c.joinChatCall('x')).rejects.toEqual({
    code: 404,
    message: 'FAIL'
  });
});

test('answerChatCall grpc error rejects through handleError', async () => {
  const c = make('answerChatCall', null, { code: 14, message: 'down' });
  await expect(c.answerChatCall('x')).rejects.toBeDefined();
});

test('declineChatCall resolves and rejects', async () => {
  const c = make('declineChatCall', response());
  expect(await c.declineChatCall('call-1')).toEqual({ code: 0 });
  const req = c.client.declineChatCall.mock.calls[0][0];
  expect(req.getDeviceId()).toBe(c.getChatDeviceId());
  const f = make('declineChatCall', response(409));
  await expect(f.declineChatCall('call-1')).rejects.toEqual({
    code: 409,
    message: 'FAIL'
  });
});

test('endChatCall resolves with end reason and rejects', async () => {
  const c = make('endChatCall', response());
  expect(await c.endChatCall('call-1')).toEqual({
    code: 0,
    endReason: 'hangup'
  });
  expect(c.client.endChatCall.mock.calls[0][0].getCallId()).toBe('call-1');
  const f = make('endChatCall', response(403));
  await expect(f.endChatCall('call-1')).rejects.toEqual({
    code: 403,
    message: 'FAIL'
  });
});

test('getChatCall maps nested caller and participants', async () => {
  const c = make('getChatCall', response());
  const res = await c.getChatCall('call-1');
  expect(res).toEqual({
    code: 0,
    state: 'ringing',
    kind: 'video',
    scope: 'dm',
    roomId: '!r:example',
    caller: { mxid: '@a:example', displayName: 'Ann', avatarMxc: 'mxc://x/y' },
    endReason: 'hangup',
    remainingMs: 5000,
    serverNowMs: 1000,
    participants: {
      total: 2,
      accepted: 1,
      declined: 0,
      selfState: 'ringing'
    }
  });
  const f = make('getChatCall', response(404));
  await expect(f.getChatCall('x')).rejects.toEqual({
    code: 404,
    message: 'FAIL'
  });
});

test('getActiveChatCall resolves active call fields', async () => {
  const c = make('getActiveChatCall', response());
  expect(await c.getActiveChatCall()).toEqual({
    code: 0,
    found: true,
    callId: 'call-1',
    state: 'ringing',
    direction: 'incoming',
    kind: 'video',
    scope: 'dm',
    roomId: '!r:example',
    remainingMs: 5000,
    serverNowMs: 1000
  });
});

test('setChatDnd sends fields and resolves', async () => {
  const c = make('setChatDnd', response());
  const res = await c.setChatDnd(true);
  const req = c.client.setChatDnd.mock.calls[0][0];
  expect(req.getEnabled()).toBe(true);
  expect(req.getUntilMs()).toBe(0);
  expect(res).toEqual({ code: 0, enabled: true, untilMs: 99 });
  const f = make('setChatDnd', response(403));
  await expect(f.setChatDnd(true, 5)).rejects.toEqual({
    code: 403,
    message: 'FAIL'
  });
});

test('ackChatPush sends ids and resolves', async () => {
  const c = make('ackChatPush', response());
  const res = await c.ackChatPush('call-1', 'pk-1');
  const req = c.client.ackChatPush.mock.calls[0][0];
  expect(req.getCallId()).toBe('call-1');
  expect(req.getPushkey()).toBe('pk-1');
  expect(res).toEqual({ code: 0 });
  const f = make('ackChatPush', response(403));
  await expect(f.ackChatPush('c', 'p')).rejects.toEqual({
    code: 403,
    message: 'FAIL'
  });
});

test('setChatNotifyRoute sends mode and resolves', async () => {
  const c = make('setChatNotifyRoute', response());
  const res = await c.setChatNotifyRoute('chat');
  expect(c.client.setChatNotifyRoute.mock.calls[0][0].getMode()).toBe('chat');
  expect(res).toEqual({ code: 0, mode: 'chat' });
});

test('call methods never log the jwt', async () => {
  const spies = ['log', 'info', 'warn', 'error', 'debug'].map((k) =>
    jest.spyOn(console, k).mockImplementation(() => {})
  );
  const c = make('joinChatCall', response());
  await c.joinChatCall('call-1');
  for (const s of spies) {
    expect(JSON.stringify(s.mock.calls)).not.toContain('secret-jwt');
    s.mockRestore();
  }
});

test('answerChatCall returns null join for array input', async () => {
  const c = make('answerChatCall', { ...response(), getJoin: () => [] });
  const res = await c.answerChatCall('call-1');
  expect(res.join).toBeNull();
});
