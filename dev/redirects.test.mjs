import { test } from 'node:test';
import assert from 'node:assert/strict';
import worker from '../worker.js';

const path = '/japan-cycling-trips/2026/kamikawa-01/?t=119&next=a%2Fb';
for (const origin of ['http://andrewlandry.com', 'http://www.andrewlandry.com', 'https://www.andrewlandry.com', 'https://andrewlandry-com.example.workers.dev']) {
  test(`preserve paths and queries on ${origin}`, async () => {
    const result = await worker.fetch(new Request(origin + path), {});
    assert.equal(result.status, 308);
    assert.equal(result.headers.get('Location'), 'https://andrewlandry.com' + path);
  });
}
test('an alias cannot redirect to a host supplied in the path', async () => {
  const result = await worker.fetch(new Request('https://www.andrewlandry.com//example.org/demo'), {});
  assert.equal(new URL(result.headers.get('Location')).hostname, 'andrewlandry.com');
});
for (const origin of ['https://andrewlandry.com', 'http://localhost:8787']) {
  test(`pass the original request to static assets on ${origin}`, async () => {
    const request = new Request(origin + path);
    const expected = new Response('file');
    const env = { ASSETS: { fetch(input) { assert.equal(input, request); return expected; } } };
    assert.equal(await worker.fetch(request, env), expected);
  });
}
