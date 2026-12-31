import { describe, it, expect, beforeEach } from 'vitest';
import { createDb, type Db } from '../db/client';
import { auditLog, families, persons } from '../db/schema';
import { buildHistoryDay, buildHistoryDays, searchHistory } from './history';

let db: Db;

/** Noon-ish local time, so the day is the same wherever the test runs. */
const at = (day: string, time = '12:00:00') => new Date(`${day}T${time}`).toISOString();

const log = (
  day: string, action: 'create' | 'update' | 'delete' | 'merge' | 'import', entityType: string, entityId: string,
  before: unknown, after: unknown, time?: string,
) => db.insert(auditLog).values({
  timestamp: at(day, time), action, entityType, entityId,
  before: before ? JSON.stringify(before) : null, after: after ? JSON.stringify(after) : null,
}).run();

const birth = (ownerId: string, dateRaw: string | null) => ({ ownerType: 'person', ownerId, type: 'BIRT', dateRaw });

beforeEach(() => {
  db = createDb(':memory:');
  db.insert(persons).values([
    { id: 'I1', givenName: 'Jonas', surname: 'Larsson', sex: 'M' },
    { id: 'I2', givenName: 'Anna', surname: 'Berg', sex: 'F' },
  ]).run();
  db.insert(families).values({ id: 'F1', husbandId: 'I1', wifeId: 'I2' }).run();
});

describe('buildHistoryDays', () => {
  it('sums each day up, newest first', () => {
    log('2026-12-28', 'create', 'person', 'I1', null, { id: 'I1' });
    log('2026-12-30', 'merge', 'person', 'I1', { duplicate: { id: 'I9' } }, {});
    log('2026-12-30', 'create', 'source', 'S1', null, { id: 'S1' });
    log('2026-12-30', 'create', 'media', '1', null, { ownerId: 'I2' });
    log('2026-12-30', 'update', 'event', '1', birth('I2', null), birth('I2', '1890'));
    log('2026-12-30', 'create', 'citation', '1', null, { ownerId: 'I2' });
    expect(buildHistoryDays(db)).toEqual([
      { date: '2026-12-30', added: 0, merged: 1, sources: 1, pictures: 1, facts: 1, other: 1, bulk: 0, people: 2 },
      { date: '2026-12-28', added: 1, merged: 0, sources: 0, pictures: 0, facts: 0, other: 0, bulk: 0, people: 1 },
    ]);
  });

  it('puts work done just after midnight on the new day', () => {
    log('2026-12-30', 'create', 'person', 'I1', null, { id: 'I1' }, '23:59:00');
    log('2026-12-31', 'create', 'person', 'I2', null, { id: 'I2' }, '00:01:00');
    expect(buildHistoryDays(db).map(d => d.date)).toEqual(['2026-12-31', '2026-12-30']);
  });

  it('counts a hundred of the same change in a minute as one clean-up, not as people', () => {
    for (let i = 0; i < 100; i++) log('2026-12-30', 'update', 'event', String(i), birth('I1', null), birth('I1', '1800'));
    log('2026-12-30', 'update', 'event', '999', birth('I2', null), birth('I2', '1890'), '15:00:00');
    expect(buildHistoryDays(db)[0]).toMatchObject({ bulk: 100, facts: 1, people: 1 });
  });

  it('sees one clean-up when a script runs across several minutes', () => {
    for (let i = 0; i < 120; i++) {
      const time = `12:0${Math.floor(i / 30)}:${String((i % 30) * 2).padStart(2, '0')}`;
      log('2026-12-30', 'update', 'event', String(i), birth('I1', null), birth('I1', '1800'), time);
    }
    expect(buildHistoryDays(db)[0]).toMatchObject({ bulk: 120, facts: 0, people: 0 });
  });

  it('never folds merges away, however many there are', () => {
    for (let i = 0; i < 120; i++) log('2026-12-30', 'merge', 'person', 'I1', { duplicate: { id: `I${i + 10}` } }, {});
    expect(buildHistoryDays(db)[0]).toMatchObject({ bulk: 0, merged: 120 });
  });

  it('leaves the import out: it is the starting point, not a change', () => {
    log('2026-08-06', 'import', 'gedcom', 'x', null, null);
    expect(buildHistoryDays(db)).toEqual([]);
  });
});

describe('buildHistoryDay', () => {
  it('lists the people of that day only, by name, with what changed', () => {
    log('2026-12-29', 'update', 'event', '1', birth('I1', null), birth('I1', '1700'));
    log('2026-12-30', 'update', 'event', '1', birth('I1', '1700'), birth('I1', '1701'));
    log('2026-12-30', 'create', 'person', 'I2', null, { id: 'I2' });
    const people = buildHistoryDay(db, '2026-12-30');
    expect(people.map(p => p.name)).toEqual(['Anna Berg', 'Jonas Larsson']);
    expect(people[0]!.entries.map(e => e.code)).toEqual(['log.personAdded']);
    expect(people[1]!.entries[0]!.changes).toEqual([{ field: 'dateRaw', before: '1700', after: '1701' }]);
  });

  it('lists a marriage under both partners, by name', () => {
    log('2026-12-30', 'create', 'event', '5', null, { ownerType: 'family', ownerId: 'F1', type: 'MARR' });
    const people = buildHistoryDay(db, '2026-12-30');
    expect(people.map(p => p.id)).toEqual(['I2', 'I1']);
    expect(people[0]!.entries[0]!.params.name).toBe('Jonas Larsson & Anna Berg');
  });

  it('lists changes to a merged-away record under the one that was kept', () => {
    log('2026-12-30', 'update', 'event', '1', birth('I9', null), birth('I9', '1700'), '10:00:00');
    log('2026-12-30', 'merge', 'person', 'I1', { duplicate: { id: 'I9', givenName: 'Jon', surname: 'L' } }, {}, '11:00:00');
    const people = buildHistoryDay(db, '2026-12-30');
    expect(people).toHaveLength(1);
    expect(people[0]).toMatchObject({ id: 'I1', exists: true });
    expect(people[0]!.entries).toHaveLength(2);
  });

  it('keeps the name of a removed person but says the page is gone', () => {
    log('2026-12-30', 'delete', 'person', 'I7', { person: { id: 'I7', givenName: 'Per', surname: 'Olsson' } }, null);
    expect(buildHistoryDay(db, '2026-12-30')).toMatchObject([
      { id: 'I7', name: 'Per Olsson', exists: false, entries: [{ code: 'log.personRemoved', params: { name: 'Per Olsson' } }] },
    ]);
  });

  it('says a child was linked to or unlinked from the parents, in both ways it is logged', () => {
    log('2026-12-30', 'create', 'family_child', 'F1:I2', null, { familyId: 'F1', childId: 'I2' }, '10:00:00');
    log('2026-12-30', 'delete', 'familyChild', 'F1/I2', { familyId: 'F1', childId: 'I2' }, null, '11:00:00');
    expect(buildHistoryDay(db, '2026-12-30')[0]!.entries.map(e => e.code)).toEqual(['log.childUnlinked', 'log.childLinked']);
  });

  it('survives a snapshot it cannot read', () => {
    db.insert(auditLog).values({ timestamp: at('2026-12-30'), action: 'update', entityType: 'event', entityId: '1', before: '{', after: '{' }).run();
    expect(buildHistoryDays(db)[0]).toMatchObject({ facts: 1, people: 0 });
    expect(buildHistoryDay(db, '2026-12-30')).toEqual([]);
  });
});

describe('searchHistory', () => {
  it('finds a person on every day, also inside a clean-up', () => {
    log('2026-12-28', 'create', 'person', 'I2', null, { id: 'I2' });
    for (let i = 0; i < 100; i++) log('2026-12-30', 'update', 'event', String(i), birth(i ? 'I1' : 'I2', null), birth(i ? 'I1' : 'I2', '1800'));
    const found = searchHistory(db, 'berg ANNA');
    expect(found.days.map(d => d.date)).toEqual(['2026-12-30', '2026-12-28']);
    expect(found.days.flatMap(d => d.people.map(p => p.id))).toEqual(['I2', 'I2']);
    expect(found.truncated).toBe(false);
  });

  it('finds nothing for an empty search', () => {
    log('2026-12-28', 'create', 'person', 'I2', null, { id: 'I2' });
    expect(searchHistory(db, '  ').days).toEqual([]);
  });
});
