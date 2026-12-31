import { and, asc, eq, inArray, or } from 'drizzle-orm';
import type { Db } from '../db/client';
import { persons, families, familyChildren, media, events } from '../db/schema';
import { countryFromPlace } from './places';

export interface TreePerson {
  id: string;
  givenName: string;
  surname: string;
  birthYear: number | null;
  deathYear: number | null;
  /** The raw date behind `deathYear`; "AFT 1864" is a limit, not a year. */
  deathYearDate?: string | null;
  /** Raw GEDCOM dates, for views that show more than the year. */
  birthDate: string | null;
  deathDate: string | null;
  sex: 'M' | 'F' | 'U';
  /** Downloaded photo to show on the chart card, if the person has one. */
  photoId: number | null;
  /** Country of birth, only when the birth place explicitly names one. */
  country: string | null;
}
export interface AncestorNode {
  person: TreePerson;
  parents: AncestorNode[];
  /**
   * True when the chart stopped here but the database holds parents further
   * back — lets a view offer "continue from this person" instead of implying
   * the line ends.
   */
  hasMoreAncestors?: boolean;
}
export interface DescendantNode {
  person: TreePerson;
  /** Partners shown beside the person; their shared children hang below. */
  spouses: TreePerson[];
  children: DescendantNode[];
  /** The chart stopped here, but the person has children on record. */
  hasMoreDescendants?: boolean;
  /**
   * Which of the parent's families this person came from (index into the
   * parent's `spouses`). Keeps children of a second marriage hanging from the
   * right couple instead of the first one.
   */
  familyIndex: number;
}
export interface TreeData { focus: TreePerson; ancestors: AncestorNode; descendants: DescendantNode }

type Dates = Pick<TreePerson, 'birthYear' | 'birthDate' | 'deathYear' | 'deathDate' | 'deathYearDate'>;

/**
 * Birth and death per person, read in one pass. As subqueries on each person
 * they scanned the whole events table five times over for everyone in the chart.
 */
function fetchDates(db: Db, ids: string[]): Map<string, Dates> {
  const rows = db.select({ ownerId: events.ownerId, type: events.type, year: events.dateYear, raw: events.dateRaw })
    .from(events)
    .where(and(eq(events.ownerType, 'person'), inArray(events.ownerId, ids), inArray(events.type, ['BIRT', 'DEAT'])))
    .orderBy(asc(events.id))
    .all();

  const byPerson = new Map<string, Dates>();
  // An exact date beats a limit in the same year, as in deathYearDateSql.
  const isLimit = (raw: string | null) => /^(AFT|BEF) /i.test(raw ?? '');
  for (const { ownerId, type, year, raw } of rows) {
    const d = byPerson.get(ownerId)
      ?? { birthYear: null, birthDate: null, deathYear: null, deathDate: null, deathYearDate: null };
    byPerson.set(ownerId, d);
    if (type === 'BIRT') {
      d.birthDate ??= raw;
      if (year != null && (d.birthYear == null || year < d.birthYear)) d.birthYear = year;
      continue;
    }
    d.deathDate ??= raw;
    if (year == null) continue;
    const better = d.deathYear == null || year < d.deathYear
      || (year === d.deathYear && isLimit(d.deathYearDate ?? null) && !isLimit(raw));
    if (better) { d.deathYear = year; d.deathYearDate = raw; }
  }
  return byPerson;
}

/**
 * Picks one photo per person for the chart: MyHeritage's primary photo
 * (`_PRIM Y`, kept in raw_tags) when there is one, otherwise the first
 * downloaded photo. Photos that never downloaded are skipped.
 */
function fetchPhotoIds(db: Db, ids: string[]): Map<string, number> {
  const rows = db.select({ id: media.id, ownerId: media.ownerId, rawTags: media.rawTags })
    .from(media)
    .where(and(
      eq(media.ownerType, 'person'),
      eq(media.downloadStatus, 'done'),
      inArray(media.ownerId, ids),
    ))
    .orderBy(asc(media.id))
    .all();

  const best = new Map<string, { id: number; primary: boolean }>();
  for (const row of rows) {
    const primary = /"_PRIM"/.test(row.rawTags ?? '') && /"value"\s*:\s*"Y"/.test(row.rawTags ?? '');
    const current = best.get(row.ownerId);
    if (!current || (primary && !current.primary)) {
      best.set(row.ownerId, { id: row.id, primary });
    }
  }
  return new Map([...best].map(([ownerId, v]) => [ownerId, v.id]));
}

/**
 * Country per person, from the birth place only — christening and baptism
 * count as birth-locale events when there is no birth place. Later events
 * (residence, death) are deliberately ignored: they can name a different
 * country than the person was born in.
 */
const BIRTH_LOCALE_TAGS = ['BIRT', 'CHR', 'BAPM'];

function fetchCountries(db: Db, ids: string[]): Map<string, string> {
  const rows = db.select({ ownerId: events.ownerId, type: events.type, place: events.place })
    .from(events)
    .where(and(
      eq(events.ownerType, 'person'),
      inArray(events.ownerId, ids),
      inArray(events.type, BIRTH_LOCALE_TAGS),
    ))
    .orderBy(asc(events.id))
    .all();

  const byPerson = new Map<string, string>();
  for (const tag of BIRTH_LOCALE_TAGS) {
    for (const row of rows) {
      if (row.type !== tag || byPerson.has(row.ownerId)) continue;
      const country = countryFromPlace(row.place);
      if (country) byPerson.set(row.ownerId, country);
    }
  }
  return byPerson;
}

function fetchPersons(db: Db, ids: string[]): Map<string, TreePerson> {
  if (!ids.length) return new Map();
  const rows = db.select({
    id: persons.id, givenName: persons.givenName, surname: persons.surname,
    sex: persons.sex,
  }).from(persons).where(inArray(persons.id, ids)).all();
  const dates = fetchDates(db, ids);
  const photos = fetchPhotoIds(db, ids);
  const countries = fetchCountries(db, ids);
  return new Map(rows.map(r => [r.id, {
    ...r,
    birthYear: null, birthDate: null, deathYear: null, deathDate: null, deathYearDate: null,
    ...dates.get(r.id),
    photoId: photos.get(r.id) ?? null,
    country: countries.get(r.id) ?? null,
  }]));
}

/** Everyone's parents, father first within a family, in two queries however many are asked for. */
function parentIdsOfAll(db: Db, ids: string[]): Map<string, string[]> {
  const parents = new Map<string, string[]>(ids.map(id => [id, []]));
  if (!ids.length) return parents;
  const links = db.select().from(familyChildren).where(inArray(familyChildren.childId, ids)).all();
  if (!links.length) return parents;
  const fams = db.select().from(families).where(inArray(families.id, [...new Set(links.map(l => l.familyId))])).all();
  const familiesByChild = new Map<string, Set<string>>();
  for (const l of links) familiesByChild.set(l.childId, (familiesByChild.get(l.childId) ?? new Set()).add(l.familyId));
  for (const [child, own] of familiesByChild) {
    parents.set(child, fams.filter(f => own.has(f.id))
      .flatMap(f => [f.husbandId, f.wifeId]).filter((x): x is string => !!x));
  }
  return parents;
}

/** Each family the person is a spouse in: the partner and that family's children. */
function familiesOf(db: Db, id: string): { spouseId: string | null; childIds: string[] }[] {
  const fams = db.select().from(families)
    .where(or(eq(families.husbandId, id), eq(families.wifeId, id))).all()
    .sort((a, b) => a.id.localeCompare(b.id));
  if (!fams.length) return [];
  const links = db.select().from(familyChildren).where(inArray(familyChildren.familyId, fams.map(f => f.id))).all();
  return fams.map(f => {
    const spouseId = f.husbandId === id ? f.wifeId : f.husbandId;
    return {
      spouseId: spouseId && spouseId !== id ? spouseId : null,
      childIds: links.filter(l => l.familyId === f.id).sort((a, b) => a.seq - b.seq).map(l => l.childId),
    };
  });
}

/**
 * The most ancestor places one chart may hold. Depth alone is no limit: with
 * siblings marrying in every generation, each one doubles the answer. A chart
 * that would pass this ends a whole generation early, on both sides alike.
 */
export const MAX_ANCESTORS = 20_000;

/**
 * Assembles the chart payload: ancestors up and descendants down from the
 * focus person. Cycle guard: a person already on the current path is not
 * expanded again (self-ancestry exists as a Konsekvens category in the data —
 * this must never hang).
 */
export function getTree(db: Db, id: string, up = 3, down = 3): TreeData | null {
  const focus = fetchPersons(db, [id]).get(id);
  if (!focus) return null;

  // Gathered a generation at a time before anything is assembled: asking for
  // each person separately took over two seconds for a line of sixteen.
  const parentsOf = new Map<string, string[]>();
  // How many places each person holds in the generation, not just who is in it:
  // where relatives marry, few people can still fill an endless chart.
  let level = new Map<string, number>([[id, 1]]);
  let total = 1;
  let depthShown = 0;
  while (level.size) {
    const found = parentIdsOfAll(db, [...level.keys()].filter(p => !parentsOf.has(p)));
    for (const [child, parents] of found) parentsOf.set(child, parents);
    if (depthShown >= up) break;
    const next = new Map<string, number>();
    for (const [child, places] of level) {
      for (const p of parentsOf.get(child) ?? []) next.set(p, (next.get(p) ?? 0) + places);
    }
    for (const places of next.values()) total += places;
    if (total > MAX_ANCESTORS) break;
    level = next;
    depthShown += 1;
  }
  const people = fetchPersons(db, [...parentsOf.keys()]);

  const ancestors = (person: TreePerson, depth: number, pathIds: Set<string>): AncestorNode => {
    const ids = (parentsOf.get(person.id) ?? []).filter(p => !pathIds.has(p));
    if (depth <= 0) return { person, parents: [], hasMoreAncestors: ids.length > 0 };
    return {
      person,
      parents: ids.map(pid => people.get(pid)).filter((p): p is TreePerson => !!p)
        .map(p => ancestors(p, depth - 1, new Set([...pathIds, person.id]))),
    };
  };
  const descendants = (person: TreePerson, depth: number, pathIds: Set<string>, familyIndex = 0): DescendantNode => {
    // Partners are shown beside a person we are expanding — at the deepest
    // generation we stop, otherwise the chart doubles in width for no gain.
    if (depth <= 0) {
      const beyond = familiesOf(db, person.id).flatMap(f => f.childIds).filter(c => !pathIds.has(c));
      return { person, spouses: [], children: [], familyIndex, hasMoreDescendants: beyond.length > 0 };
    }

    const fams = familiesOf(db, person.id);
    const childIds = fams.flatMap(f => f.childIds).filter(c => !pathIds.has(c));
    const spouseIds = fams.map(f => f.spouseId).filter((s): s is string => !!s);
    const byId = fetchPersons(db, [...childIds, ...spouseIds]);
    const nextPath = new Set([...pathIds, person.id]);

    const children: DescendantNode[] = [];
    fams.forEach((fam, i) => {
      for (const cid of fam.childIds) {
        const child = pathIds.has(cid) ? undefined : byId.get(cid);
        if (child) children.push(descendants(child, depth - 1, nextPath, i));
      }
    });

    return {
      person,
      spouses: fams.map(f => (f.spouseId ? byId.get(f.spouseId) : undefined))
        .filter((s): s is TreePerson => !!s),
      children,
      familyIndex,
    };
  };

  return {
    focus,
    ancestors: ancestors(focus, depthShown, new Set([id])),
    descendants: descendants(focus, down, new Set([id])),
  };
}
