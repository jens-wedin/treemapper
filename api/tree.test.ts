import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { runImport } from '../scripts/import';
import { createDb } from '../db/client';
import { createTreeApi } from './tree';
import type { Hono } from 'hono';
import { fixedTree } from './trees';

let dir: string;
let api: Hono;

beforeAll(() => {
  dir = fs.mkdtempSync(path.join(os.tmpdir(), 'wedin-tree-api-'));
  const dbPath = path.join(dir, 'a.db');
  runImport(fileURLToPath(new URL('../lib/gedcom/fixtures/mini.ged', import.meta.url)), dbPath);
  api = createTreeApi(fixedTree(createDb(dbPath)));
});
afterAll(() => fs.rmSync(dir, { recursive: true, force: true }));

describe('GET /api/tree/:id', () => {
  it('returns the tree payload', async () => {
    const res = await api.request('/api/tree/I3?up=2&down=1');
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.focus.id).toBe('I3');
    expect(body.ancestors.parents).toHaveLength(2);
  });

  it('validates and 404s', async () => {
    expect((await api.request('/api/tree/I3?up=9')).status).toBe(400);   // ancestors: 8 at most
    expect((await api.request('/api/tree/I3?down=6')).status).toBe(400); // descendants: 5 at most
    expect((await api.request('/api/tree/I999')).status).toBe(404);
  });

  it('follows every line to its end when asked for all ancestors', async () => {
    const res = await api.request('/api/tree/I3?up=all&down=0');
    expect(res.status).toBe(200);
    const ends = (n: { parents: never[]; hasMoreAncestors?: boolean }): boolean =>
      !n.hasMoreAncestors && n.parents.every(ends);
    const { ancestors } = await res.json();
    expect(ancestors.parents).toHaveLength(2);
    expect(ends(ancestors)).toBe(true);
  });

  it('allows deep ancestors, for the fan chart', async () => {
    expect((await api.request('/api/tree/I3?up=8&down=0')).status).toBe(200);
  });
});
