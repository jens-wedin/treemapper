import { describe, it, expect } from 'vitest';
import { createDb } from '../db/client';
import { createPerson } from '../lib/mutations';
import { createHistoryApi } from './history';
import { fixedTree } from './trees';

const setup = () => {
  const db = createDb(':memory:');
  createPerson(db, { givenName: 'Anna', surname: 'Berg', sex: 'F' });
  return createHistoryApi(fixedTree(db));
};

describe('GET /api/history', () => {
  it('returns the newest days and how many there are in all', async () => {
    const res = await setup().request('/api/history?limit=5');
    expect(res.status).toBe(200);
    expect(await res.json()).toMatchObject({ total: 1, days: [{ added: 1, people: 1 }] });
  });

  it('opens one day to its people', async () => {
    const api = setup();
    const { days } = await (await api.request('/api/history')).json() as { days: { date: string }[] };
    const res = await api.request(`/api/history/${days[0]!.date}`);
    expect(await res.json()).toMatchObject({ people: [{ name: 'Anna Berg', exists: true }] });
  });

  it('refuses a day that is not a date', async () => {
    expect((await setup().request('/api/history/yesterday')).status).toBe(400);
    expect((await setup().request('/api/history/2026-99-99')).status).toBe(400);
  });

  it('searches by name', async () => {
    const res = await setup().request('/api/history/search?q=berg');
    expect(await res.json()).toMatchObject({ truncated: false, days: [{ people: [{ name: 'Anna Berg' }] }] });
  });
});
