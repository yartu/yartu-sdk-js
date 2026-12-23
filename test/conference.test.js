import { jest, test, expect } from '@jest/globals';

globalThis.window = {
  localStorage: { getItem: (k) => (k === 'yartu-token' ? 'tok' : null) }
};

const { default: factory } = await import('../src/Conference/index.js');
const Conference = factory({});
const {
  ListTranscriptsResponse,
  GetTranscriptResponse,
  DownloadTranscriptResponse,
  DeleteTranscriptResponse,
  TranscriptMeta,
  TranscriptSpeakerInfo,
  TranscriptSegmentInfo
} = await import('../src/Conference/service-pb.cjs');

const make = (rpc, res, err = null) => {
  const c = new Conference({ endpoint: 'http://x' });
  c.client = { [rpc]: jest.fn((req, md, cb) => cb(err, res)) };
  return c;
};

test('listTranscripts maps query and result', async () => {
  const res = new ListTranscriptsResponse();
  res.setCode(0);
  const meta = new TranscriptMeta();
  meta.setUuid('t1');
  res.addTranscript(meta);
  const c = make('listTranscripts', res);
  const out = await c.listTranscripts({ page: 2, perPage: 10 });
  const [req, md] = c.client.listTranscripts.mock.calls[0];
  expect(req.getQuery().getPage()).toBe(2);
  expect(req.getQuery().getPerPage()).toBe(10);
  expect(md).toEqual({ Authentication: 'tok' });
  expect(out.transcripts[0].uuid).toBe('t1');
});

test('getTranscript sets uuid and returns speakers and segments', async () => {
  const res = new GetTranscriptResponse();
  res.setCode(0);
  const sp = new TranscriptSpeakerInfo();
  sp.setKey('k');
  res.addSpeakers(sp);
  const sg = new TranscriptSegmentInfo();
  sg.setText('x');
  sg.setLanguage('en');
  res.addSegments(sg);
  const c = make('getTranscript', res);
  const out = await c.getTranscript('t1');
  expect(c.client.getTranscript.mock.calls[0][0].getUuid()).toBe('t1');
  expect(out.speakers[0].key).toBe('k');
  expect(out.segments[0].text).toBe('x');
  expect(out.segments[0].language).toBe('en');
});

test('downloadTranscript sends format and returns content', async () => {
  const res = new DownloadTranscriptResponse();
  res.setCode(0);
  res.setFilename('a.vtt');
  res.setMimeType('text/vtt');
  res.setContent(new Uint8Array([1, 2]));
  const c = make('downloadTranscript', res);
  const out = await c.downloadTranscript('t1', 'vtt');
  const req = c.client.downloadTranscript.mock.calls[0][0];
  expect(req.getUuid()).toBe('t1');
  expect(req.getFormat()).toBe('vtt');
  expect(out.filename).toBe('a.vtt');
  expect([...out.content]).toEqual([1, 2]);
});

test('downloadTranscript rejects other formats client-side', async () => {
  const c = make('downloadTranscript', null);
  await expect(c.downloadTranscript('t1', 'docx')).rejects.toMatchObject({
    message: 'invalid_format'
  });
  expect(c.client.downloadTranscript).not.toHaveBeenCalled();
});

test('deleteTranscript sets uuid and resolves', async () => {
  const res = new DeleteTranscriptResponse();
  res.setCode(0);
  const c = make('deleteTranscript', res);
  const out = await c.deleteTranscript('t1');
  expect(c.client.deleteTranscript.mock.calls[0][0].getUuid()).toBe('t1');
  expect(out.code).toBe(0);
});

test('grpc error is passed through', async () => {
  const c = make('getTranscript', null, { code: 7, message: 'denied' });
  await expect(c.getTranscript('t1')).rejects.toEqual({
    code: 7,
    message: 'denied'
  });
});

test('non-zero code rejects', async () => {
  const res = new DeleteTranscriptResponse();
  res.setCode(5);
  res.setMessage('nope');
  const c = make('deleteTranscript', res);
  await expect(c.deleteTranscript('t1')).rejects.toEqual({
    code: 5,
    message: 'nope'
  });
});

test('transcript methods without arguments return promises', async () => {
  const c = make('setTranscriptOptions', { getCode: () => 0, getMessage: () => 'SUCCESS' });
  c.client.getMeetingTranscript = jest.fn((req, md, cb) =>
    cb(null, { getCode: () => 0, getMessage: () => 'SUCCESS', getStatus: () => 's', getTranscriptUuid: () => 'u' })
  );
  const set = c.setTranscriptOptions();
  const get = c.getMeetingTranscript();
  expect(set).toBeInstanceOf(Promise);
  expect(get).toBeInstanceOf(Promise);
  await set;
  await get;
  expect(c.client.setTranscriptOptions.mock.calls[0][0].getLanguage()).toBe('tr');
});
