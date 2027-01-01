import { beforeEach, describe, expect, it } from 'vitest';
import { sql } from 'drizzle-orm';
import { createDb, type Db } from '../db/client';
import { events, families, familyChildren, persons } from '../db/schema';
import type { Geocoder } from './geocode';
import { getJourney, parseStory } from './journey';

const PLACES: Record<string, { lat: number; lon: number }> = {
  Forsa: { lat: 61.7, lon: 16.9 }, Lund: { lat: 61.8, lon: 16.8 }, Namur: { lat: 50.4, lon: 4.8 },
};
const geocode: Geocoder = place => (PLACES[place] ? { name: place, ...PLACES[place]! } : { reason: 'unknown' as never });

let db: Db;
const person = (id: string, year: number | null, place: string | null, dead = true) => {
  db.insert(persons).values({ id, givenName: id, surname: 'Test', sex: 'U' }).run();
  db.insert(events).values({ ownerType: 'person', ownerId: id, type: 'BIRT', dateYear: year, place }).run();
  if (dead) db.insert(events).values({ ownerType: 'person', ownerId: id, type: 'DEAT' }).run();
};
const family = (id: string, husbandId: string | null, wifeId: string | null, ...children: string[]) => {
  db.insert(families).values({ id, husbandId, wifeId }).run();
  children.forEach((childId, seq) => db.insert(familyChildren).values({ familyId: id, childId, seq }).run());
};
const journey = (focus = 'me') => getJourney(db, geocode, focus, 2027)!;
const light = (id: string) => journey().people.find(p => p.id === id);

describe('getJourney', () => {
  beforeEach(() => {
    db = createDb(':memory:');
    person('me', 1974, 'Forsa', false);
    person('father', 1940, 'Lund', false);
    person('grandfather', 1900, 'Namur');
    person('stranger', 1800, 'Forsa');
    family('F1', 'father', null, 'me');
    family('F2', 'grandfather', null, 'father');
  });

  it('gives everyone with a year and a place a light, in order of birth', () => {
    expect(journey().people.map(p => p.year)).toEqual([1800, 1900, 1940, 1974]);
  });

  it('leaves out a stranger without a year or a place that can be found', () => {
    person('undated', null, 'Forsa');
    person('nowhere', 1850, 'Atlantis');
    expect(light('undated')).toBeUndefined();
    expect(light('nowhere')).toBeUndefined();
  });

  it('withholds the name and id of the living, except the one it is about', () => {
    expect(light('me')?.name).toBe('me Test');
    expect(light('father')).toBeUndefined();
    const father = journey().people.find(p => p.year === 1940)!;
    expect([father.id, father.name]).toEqual([null, null]);
  });

  it('takes someone born long ago for dead even when no death is recorded', () => {
    person('old', 1850, 'Forsa', false);
    expect(light('old')?.name).toBe('old Test');
  });

  it('withholds the name when the latest year they can have been born leaves them alive', () => {
    const names = () => journey().people.map(p => p.name);
    const dated = (id: string, year: number, dateRaw: string) => {
      person(id, year, 'Forsa', false);
      db.run(sql`UPDATE events SET date_raw = ${dateRaw} WHERE owner_id = ${id} AND type = 'BIRT'`);
    };
    dated('between', 1910, 'BET 1910 AND 1925');
    dated('after', 1900, 'AFT 1900');
    dated('from-to', 1910, 'FROM 1910 TO 1925');
    dated('from', 1900, 'FROM 1900');
    dated('spelled', 1910, ' bet 1910 and 1925');
    dated('nested', 1900, 'BET 1900 AND AFT 1910');
    dated('typed-range', 1910, '1910-1925');
    dated('century', 1900, '1900-talet');
    dated('swedish', 1900, 'efter 1900');
    dated('cut-short', 1910, 'BET 1910 AND 25');
    dated('run-together', 1014, '010145');
    dated('seven-digits', 1121, '1121945');
    dated('old-century', 1700, '1700-talet');
    dated('after-old', 1700, 'AFT 1700');
    dated('long-ago', 1800, 'BET 1800 AND 1810');
    person('child', 1945, 'Forsa');
    dated('parent', 1900, 'BET 1900 AND 1999');
    db.run(sql`UPDATE families SET wife_id = 'child' WHERE id = 'F1'`);
    family('F4', null, 'parent', 'child');
    person('undated', null, null, false);
    db.run(sql`UPDATE families SET husband_id = 'undated' WHERE id = 'F4'`);
    for (const id of ['long-ago', 'old-century', 'after-old']) expect(names()).toContain(`${id} Test`);
    for (const id of ['between', 'after', 'from-to', 'from', 'spelled', 'nested', 'typed-range', 'century',
      'swedish', 'cut-short', 'run-together', 'seven-digits', 'parent', 'undated']) expect(names()).not.toContain(`${id} Test`);
  });

  it('threads each ancestor to their child', () => {
    const { people, threads } = journey();
    expect(threads.map(([from, to]) => [people[from]!.year, people[to]!.year])).toEqual([[1900, 1940], [1940, 1974]]);
  });

  it('guesses year and place for an ancestor who lacks them, and says so', () => {
    person('mother', null, null);
    db.run(sql`UPDATE families SET wife_id = 'mother' WHERE id = 'F1'`);
    expect(light('mother')).toMatchObject({ year: 1944, lat: 61.7, lon: 16.9, guessed: true });
    expect(light('grandfather')?.guessed).toBe(false);
  });

  it('does not take the first year of a whole century for a year of birth', () => {
    const dated = (id: string, dateRaw: string) =>
      db.run(sql`UPDATE events SET date_raw = ${dateRaw} WHERE owner_id = ${id} AND type = 'BIRT'`);
    person('mother', 1900, 'Forsa');
    db.run(sql`UPDATE families SET wife_id = 'mother' WHERE id = 'F1'`);
    dated('mother', 'BET 1900 AND 1999');
    dated('grandfather', 'BET 1900 AND 1902');
    expect(light('mother')).toMatchObject({ year: 1944, guessed: true });
    expect(light('grandfather')).toMatchObject({ year: 1900, guessed: false });
  });

  it('threads a parent once although the child sits in two families with the same father', () => {
    family('F3', 'father', null, 'me');
    expect(journey().threads).toHaveLength(2);
  });

  it('knows nobody by an id that is not there', () => {
    expect(getJourney(db, geocode, 'nobody', 2027)).toBeNull();
  });
});

describe('parseStory', () => {
  const chapter = { year: 1628, title: 'A', text: 'B', lat: 50, lon: 4 };
  it('puts the chapters in order of time', () => {
    const story = parseStory({ person: 'me', chapters: [{ ...chapter, year: 1700 }, chapter] });
    expect(story?.chapters.map(c => c.year)).toEqual([1628, 1700]);
  });
  it('is no story at all when the file is not one', () => {
    expect(parseStory({ person: 'me', chapters: [{ title: 'No year' }] })).toBeNull();
    expect(parseStory(null)).toBeNull();
  });
});
