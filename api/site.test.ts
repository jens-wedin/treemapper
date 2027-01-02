import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { Hono } from 'hono';
import { createSite, ownPagesOnly } from './site';

let parent: string;
let dir: string;

beforeAll(() => {
  parent = fs.mkdtempSync(path.join(os.tmpdir(), 'site-'));
  dir = path.join(parent, 'dist');
  fs.mkdirSync(path.join(dir, 'assets'), { recursive: true });
  fs.writeFileSync(path.join(dir, 'index.html'), '<!doctype html><title>Treemapper</title>');
  fs.writeFileSync(path.join(dir, 'assets', 'app-abc123.js'), 'console.log(1)');
  fs.writeFileSync(path.join(parent, 'secret.txt'), 'family data');
});
afterAll(() => fs.rmSync(parent, { recursive: true, force: true }));

describe('createSite', () => {
  it('answers the start page, and asks the browser to check it again each time', async () => {
    const res = await createSite(dir).request('/');
    expect(res.status).toBe(200);
    expect(res.headers.get('content-type')).toContain('text/html');
    expect(res.headers.get('cache-control')).toBe('no-cache');
    expect(await res.text()).toContain('Treemapper');
  });

  it('answers a link into the app with the start page, so a reload works', async () => {
    const res = await createSite(dir).request('/wedin/person/I500001');
    expect(res.status).toBe(200);
    expect(await res.text()).toContain('Treemapper');
  });

  it('serves a built file with its own type, to be kept for good', async () => {
    const res = await createSite(dir).request('/assets/app-abc123.js');
    expect(res.status).toBe(200);
    expect(res.headers.get('content-type')).toContain('javascript');
    expect(res.headers.get('cache-control')).toContain('immutable');
  });

  it('answers 404 for a built file that is gone, not the start page', async () => {
    expect((await createSite(dir).request('/assets/old.js')).status).toBe(404);
  });

  it('answers 404 as JSON for an unknown API route', async () => {
    const res = await createSite(dir).request('/api/nothing');
    expect(res.status).toBe(404);
    expect(res.headers.get('content-type')).toContain('application/json');
  });

  it('never serves a file outside its folder', async () => {
    for (const p of ['/..%2fsecret.txt', '/assets/..%2f..%2fsecret.txt', '/%2e%2e/secret.txt']) {
      expect(await (await createSite(dir).request(p)).text()).not.toContain('family data');
    }
  });
});

describe('ownPagesOnly', () => {
  const app = new Hono();
  app.use('/api/*', ownPagesOnly());
  app.get('/api/x', c => c.text('read'));
  app.post('/api/x', c => c.text('changed'));
  const post = (headers: Record<string, string>) =>
    app.request('http://tree.example.se/api/x', { method: 'POST', body: '{}', headers });

  it("refuses a change sent from another site, also a neighbour's", async () => {
    for (const type of ['text/plain', 'application/x-www-form-urlencoded', 'multipart/form-data; boundary=x']) {
      const res = await post({ 'content-type': type, origin: 'https://blog.example.se', 'sec-fetch-site': 'same-site' });
      expect(res.status).toBe(403);
    }
  });

  it('lets its own pages change things, also when https ends at a proxy', async () => {
    const res = await post({ 'content-type': 'multipart/form-data; boundary=x', origin: 'https://tree.example.se', host: 'tree.example.se' });
    expect(res.status).toBe(200);
  });

  it('leaves reading alone', async () => {
    const res = await app.request('http://tree.example.se/api/x', { headers: { origin: 'https://blog.example.se' } });
    expect(res.status).toBe(200);
  });
});
