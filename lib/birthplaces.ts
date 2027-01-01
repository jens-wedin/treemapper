import { sql } from 'drizzle-orm';
import type { Db } from '../db/client';
import type { Branch } from '../src/lib/ahnentafel';
import type { Geocoder, NotPlaced } from './geocode';

export interface BornPerson {
  id: string; givenName: string | null; surname: string | null; birthYear: number | null;
  /** Which grandparent's line they belong to; 'focus' for several, null for none. */
  branch: Branch | null;
}
export interface Grandparent { id: string; branch: Branch; givenName: string | null; surname: string | null }
export interface Birthplace { name: string; lat: number; lon: number; people: BornPerson[] }
export interface UnplacedBirths { place: string; reason: NotPlaced; people: BornPerson[] }
export interface BirthplaceData {
  places: Birthplace[];
  unplaced: UnplacedBirths[];
  /** How many people have no birthplace written at all. */
  withoutPlace: number;
  /** The four whose lines the colours stand for, as far as they are known. */
  grandparents: Grandparent[];
}

const LINES = ['ff', 'fm', 'mf', 'mm'] as const;

/**
 * Everybody related to one person, by the grandparent it goes through.
 *
 * Ancestors get the branch the ancestor charts give them. Everyone else who
 * descends from an ancestor follows that ancestor, and a sibling, who descends
 * from all four, belongs to none of them in particular.
 */
export function relatives(db: Db, focus: string) {
  type Parents = { father: string | null; mother: string | null };
  const parents = new Map<string, Parents[]>();
  const children = new Map<string, string[]>();
  const rows = db.all<Parents & { child: string }>(sql`
    SELECT fc.child_id AS child, f.husband_id AS father, f.wife_id AS mother
    FROM family_children fc JOIN families f ON f.id = fc.family_id`);
  for (const { child, father, mother } of rows) {
    parents.set(child, [...parents.get(child) ?? [], { father, mother }]);
    for (const p of [father, mother]) if (p) children.set(p, [...children.get(p) ?? [], child]);
  }

  const branch = new Map<string, Branch>([[focus, 'focus']]);
  const grandparents: { id: string; branch: Branch }[] = [];
  let generation = [focus];
  for (let depth = 1; generation.length; depth++) {
    const next: string[] = [];
    for (const id of generation) {
      const own = branch.get(id)!;
      for (const { father, mother } of parents.get(id) ?? []) {
        for (const [parent, isMother] of [[father, false], [mother, true]] as const) {
          if (!parent || branch.has(parent)) continue;
          // The parents stand for their own outer line, as in the charts.
          const line: Branch = depth === 1 ? (isMother ? 'mm' : 'ff')
            : depth === 2 ? (own === 'ff' ? (isMother ? 'fm' : 'ff') : (isMother ? 'mm' : 'mf'))
              : own;
          branch.set(parent, line);
          if (depth === 2) grandparents.push({ id: parent, branch: line });
          next.push(parent);
        }
      }
    }
    generation = next;
  }
  const line = new Set(branch.keys());

  const through = new Map<string, Set<Branch>>();
  for (const { id: grandparent, branch: b } of grandparents) {
    const ancestors = [grandparent];
    const above = new Set(ancestors);
    for (const id of ancestors) {
      for (const { father, mother } of parents.get(id) ?? []) {
        for (const p of [father, mother]) if (p && !above.has(p)) { above.add(p); ancestors.push(p); }
      }
    }
    const below = new Set(above);
    for (const id of below) for (const child of children.get(id) ?? []) below.add(child);
    for (const id of below) through.set(id, (through.get(id) ?? new Set()).add(b));
  }
  for (const [id, lines] of through) {
    if (!line.has(id)) branch.set(id, lines.size === 1 ? [...lines][0]! : 'focus');
  }
  grandparents.sort((a, b) => LINES.indexOf(a.branch as 'ff') - LINES.indexOf(b.branch as 'ff'));
  return { line, branch, grandparents };
}

/** Where people were born, one entry for each point on the map. */
export function getBirthplaces(
  db: Db, geocode: Geocoder, { focus, onlyLine }: { focus?: string; onlyLine?: boolean } = {},
): BirthplaceData | null {
  if (focus !== undefined && !db.get(sql`SELECT 1 FROM persons WHERE id = ${focus}`)) return null;
  const family = focus === undefined ? null : relatives(db, focus);
  const line = onlyLine ? family?.line : null;

  // The first birth that names a place speaks for the person.
  const rows = db.all<Omit<BornPerson, 'branch'> & { place: string | null }>(sql`
    SELECT p.id, p.given_name AS givenName, p.surname, e.date_year AS birthYear, trim(e.place) AS place
    FROM persons p
    LEFT JOIN events e ON e.owner_type = 'person' AND e.owner_id = p.id AND e.type = 'BIRT'
    ORDER BY (trim(coalesce(e.place, '')) = ''), e.id`);

  const seen = new Set<string>();
  const places = new Map<string, Birthplace>();
  const unplaced = new Map<string, UnplacedBirths>();
  let withoutPlace = 0;

  for (const { place, ...row } of rows) {
    if (seen.has(row.id) || (line && !line.has(row.id))) continue;
    seen.add(row.id);
    const person: BornPerson = { ...row, branch: family?.branch.get(row.id) ?? null };
    if (!place) { withoutPlace++; continue; }

    const found = geocode(place);
    if ('reason' in found) {
      const entry = unplaced.get(place) ?? { place, reason: found.reason, people: [] };
      entry.people.push(person);
      unplaced.set(place, entry);
    } else {
      const key = `${found.lat},${found.lon}`;
      const entry = places.get(key) ?? { ...found, people: [] };
      entry.people.push(person);
      places.set(key, entry);
    }
  }

  const byYear = (a: BornPerson, b: BornPerson) => (a.birthYear ?? Infinity) - (b.birthYear ?? Infinity) || 0;
  for (const entry of [...places.values(), ...unplaced.values()]) entry.people.sort(byYear);
  return {
    places: [...places.values()]
      .sort((a, b) => b.people.length - a.people.length || a.name.localeCompare(b.name, 'sv')),
    unplaced: [...unplaced.values()]
      .sort((a, b) => b.people.length - a.people.length || a.place.localeCompare(b.place, 'sv')),
    withoutPlace,
    grandparents: (family?.grandparents ?? []).flatMap(g => {
      const name = db.get<{ givenName: string | null; surname: string | null }>(
        sql`SELECT given_name AS givenName, surname FROM persons WHERE id = ${g.id}`);
      return name ? [{ ...g, ...name }] : [];
    }),
  };
}
