import { jest, test, expect } from '@jest/globals';

globalThis.window = {
  localStorage: { getItem: (k) => (k === 'yartu-token' ? 'tok' : null) }
};

const { default: factory } = await import('../src/Ai/index.js');
const Ai = factory({});

test('reportTranscript without arguments returns a promise', async () => {
  const a = new Ai({ endpoint: 'http://x' });
  a.client = { reportTranscript: jest.fn((req, md, cb) => cb(null, { getCode: () => 1, getMessage: () => 'FAIL' })) };
  const p = a.reportTranscript();
  expect(p).toBeInstanceOf(Promise);
  await expect(p).rejects.toBeDefined();
  expect(a.client.reportTranscript.mock.calls[0][0].getTranscriptUuid()).toBe('');
});
