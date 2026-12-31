import { beforeEach, describe, expect, it } from 'vitest';
import { createDb } from '../db/client';
import { events, persons } from '../db/schema';
import { createBirthplacesApi } from './birthplaces';
import { fixedTree } from './trees';

let api: ReturnType<typeof createBirthplacesApi>;

beforeEach(() => {
  const db = createDb(':memory:');
  db.insert(persons).values({ id: 'I1', givenName: 'Anna', surname: 'Olsdotter', sex: 'F' }).run();
  db.insert(events).values({ ownerType: 'person', ownerId: 'I1', type: 'BIRT', place: 'Bjuråker, Sverige', dateYear: 1800 }).run();
  api = createBirthplacesApi(fixedTree(db));
});

describe('GET /api/birthplaces', () => {
  it('places people with the list that ships with the app', async () => {
    const res = await api.request('/api/birthplaces');
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.places).toHaveLength(1);
    expect(body.places[0]).toMatchObject({ name: 'Bjuråker', people: [{ id: 'I1', birthYear: 1800 }] });
    expect(body.places[0].lat).toBeCloseTo(62, 0);
  });

  it('answers 404 for the line of someone who is not there, and 400 for nobody', async () => {
    expect((await api.request('/api/birthplaces?person=I9')).status).toBe(404);
    expect((await api.request('/api/birthplaces?person=')).status).toBe(400);
    expect((await api.request('/api/birthplaces?only=line')).status).toBe(400);
  });
});
