import { beforeEach, describe, expect, it } from 'vitest';
import { createDb, type Db } from '../db/client';
import { events, persons } from '../db/schema';
import type { Story } from '../lib/journey';
import { createJourneyApi } from './journey';
import { fixedTree } from './trees';

const story: Story = { person: 'P1', chapters: [{ year: 1700, title: 'A', text: 'B', lat: 1, lon: 2 }] };
let db: Db;
const api = (told: Story | null) => createJourneyApi(fixedTree(db), name => ({ name, lat: 60, lon: 17 }), () => told);

describe('GET /api/journey', () => {
  beforeEach(() => {
    db = createDb(':memory:');
    for (const id of ['P1', 'P2']) {
      db.insert(persons).values({ id, givenName: id, surname: 'Test', sex: 'U' }).run();
      db.insert(events).values({ ownerType: 'person', ownerId: id, type: 'BIRT', dateYear: 1700, place: 'Forsa' }).run();
    }
  });

  it('tells the story of the person it was written about when nobody is named', async () => {
    const res = await api(story).request('/api/journey');
    expect(res.status).toBe(200);
    expect(await res.json()).toMatchObject({ person: 'P1', chapters: [{ title: 'A' }], people: [{ id: 'P1' }, { id: 'P2' }] });
  });
  it('has no chapters for anyone else', async () => {
    expect(await (await api(story).request('/api/journey?person=P2')).json()).toMatchObject({ person: 'P2', chapters: [] });
  });
  it('answers 400 when there is nobody to tell of and 404 for somebody unknown', async () => {
    expect((await api(null).request('/api/journey')).status).toBe(400);
    expect((await api(null).request('/api/journey?person=P9')).status).toBe(404);
  });
});
