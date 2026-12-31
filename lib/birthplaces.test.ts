import { beforeEach, describe, expect, it } from 'vitest';
import { createDb, type Db } from '../db/client';
import { events, families, familyChildren, persons } from '../db/schema';
import { getBirthplaces } from './birthplaces';
import type { Geocoder } from './geocode';

let db: Db;
const geocode: Geocoder = place => {
  if (place.startsWith('Alnö')) return { name: 'Alnö', lat: 62.4, lon: 17.4 };
  if (place.startsWith('Timrå')) return { name: 'Timrå', lat: 62.5, lon: 17.3 };
  return { reason: place === 'Sverige' ? 'vague' : 'unknown' };
};

function person(id: string, place: string | null, year: number | null = null) {
  db.insert(persons).values({ id, givenName: id, surname: 'Test', sex: 'U' }).run();
  db.insert(events).values({ ownerType: 'person', ownerId: id, type: 'BIRT', place, dateYear: year }).run();
}

beforeEach(() => {
  db = createDb(':memory:');
  person('child', 'Alnö, Sverige', 1900);
  person('father', 'Alnö (Y), Sverige', 1870);
  person('mother', 'Timrå, Sverige');
  person('uncle', 'Sverige');
  person('lost', 'Nowhere at all');
  person('blank', null);
  db.insert(families).values({ id: 'F1', husbandId: 'father', wifeId: 'mother' }).run();
  db.insert(familyChildren).values({ familyId: 'F1', childId: 'child', seq: 0 }).run();
});

describe('getBirthplaces', () => {
  it('gathers everyone born at one place, however it was written, oldest first', () => {
    const { places } = getBirthplaces(db, geocode)!;
    expect(places.map(p => [p.name, p.people.map(q => q.id)])).toEqual([
      ['Alnö', ['father', 'child']], ['Timrå', ['mother']],
    ]);
  });

  it('lists what could not be placed, and why, instead of leaving it out', () => {
    const { unplaced, withoutPlace } = getBirthplaces(db, geocode)!;
    expect(unplaced.map(u => [u.place, u.reason, u.people.length]))
      .toEqual([['Nowhere at all', 'unknown', 1], ['Sverige', 'vague', 1]]);
    expect(withoutPlace).toBe(1);
  });

  it('keeps to one person and their ancestors when asked for a direct line', () => {
    const { places, unplaced, withoutPlace } = getBirthplaces(db, geocode, { focus: 'child', onlyLine: true })!;
    expect(places.flatMap(p => p.people.map(q => q.id)).sort()).toEqual(['child', 'father', 'mother']);
    expect(unplaced).toEqual([]);
    expect(withoutPlace).toBe(0);
  });

  it('knows nothing about a person who is not in the tree', () => {
    expect(getBirthplaces(db, geocode, { focus: 'nobody' })).toBeNull();
  });

  it('counts someone with two recorded births once', () => {
    db.insert(events).values({ ownerType: 'person', ownerId: 'child', type: 'BIRT', place: 'Timrå, Sverige' }).run();
    const ids = getBirthplaces(db, geocode)!.places.flatMap(p => p.people.map(q => q.id));
    expect(ids.filter(id => id === 'child')).toHaveLength(1);
  });

  describe('branches', () => {
    const family = (id: string, husbandId: string | null, wifeId: string | null, ...children: string[]) => {
      db.insert(families).values({ id, husbandId, wifeId }).run();
      children.forEach((childId, seq) => db.insert(familyChildren).values({ familyId: id, childId, seq }).run());
    };
    const branches = (focus: string) => new Map(getBirthplaces(db, geocode, { focus })!
      .places.flatMap(p => p.people.map(q => [q.id, q.branch] as const)));

    beforeEach(() => {
      for (const id of ['ff', 'fm', 'mf', 'mm', 'ffm', 'aunt', 'cousin', 'sibling', 'inlaw']) person(id, 'Alnö, Sverige');
      family('F2', 'ff', 'fm', 'father');
      family('F3', 'mf', 'mm', 'mother');
      family('F4', null, 'ffm', 'ff', 'aunt');
      family('F5', 'inlaw', 'aunt', 'cousin');
      db.insert(familyChildren).values({ familyId: 'F1', childId: 'sibling', seq: 1 }).run();
    });

    it('gives each ancestor the colour the direct line gives them', () => {
      const of = branches('child');
      expect(['child', 'father', 'mother', 'ff', 'fm', 'mf', 'mm', 'ffm'].map(id => of.get(id)))
        .toEqual(['focus', 'ff', 'mm', 'ff', 'fm', 'mf', 'mm', 'ff']);
    });

    it('takes relatives along with the ancestor they descend from', () => {
      expect(branches('child').get('aunt')).toBe('ff');
      expect(branches('child').get('cousin')).toBe('ff');
    });

    it('does not credit one line with somebody who belongs to several', () => {
      expect(branches('child').get('sibling')).toBe('focus');
    });

    it('leaves out who only married in', () => {
      expect(branches('child').get('inlaw')).toBeNull();
    });

    it('names the four grandparents for the legend, skipping the unknown', () => {
      const names = (focus: string) => getBirthplaces(db, geocode, { focus })!.grandparents.map(g => [g.branch, g.id]);
      expect(names('child')).toEqual([['ff', 'ff'], ['fm', 'fm'], ['mf', 'mf'], ['mm', 'mm']]);
      expect(names('father')).toEqual([['fm', 'ffm']]);
    });

    it('survives somebody recorded as their own ancestor', () => {
      family('F6', 'child', null, 'ffm');
      expect(branches('child').get('ff')).toBe('ff');
    });
  });
});
