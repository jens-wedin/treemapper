import { readFileSync } from 'node:fs';
import { sql } from 'drizzle-orm';
import { z } from 'zod';
import type { Db } from '../db/client';
import type { Branch } from '../src/lib/ahnentafel';
import { MONTH_TAGS } from './gedcomDate';
import { relatives } from './birthplaces';
import { yearRange } from './dates';
import type { Geocoder } from './geocode';

export interface JourneyPerson {
  /** Both null for somebody who may be alive. */
  id: string | null; name: string | null;
  year: number; lat: number; lon: number; place: string | null;
  branch: Branch | null;
  /** An ancestor whose year or place was missing and is taken from the child. */
  guessed: boolean;
}
export interface JourneyData {
  /** In order of birth. */
  people: JourneyPerson[];
  /** Ancestors to their children, as positions in `people`. */
  threads: [parent: number, child: number][];
  /** Position of the person it is about. */
  focus: number | null;
  /** The four the colours stand for; a living one without a name is left out. */
  grandparents: { branch: Branch; name: string }[];
}

const chapterSchema = z.object({
  year: z.number().int(), title: z.string().min(1), text: z.string().min(1),
  lat: z.number(), lon: z.number(),
  person: z.string().optional(), media: z.number().int().optional(), caption: z.string().optional(),
});
const storySchema = z.object({ person: z.string(), chapters: z.array(chapterSchema) });
export type Chapter = z.infer<typeof chapterSchema>;
export type Story = z.infer<typeof storySchema>;

/** Nobody is assumed dead before this age without a recorded death. */
const LIFETIME = 110;
/** How much older than the child a parent of unknown age is drawn. */
const GENERATION = 30;
/** Nobody is counted as a parent before this age when working out who may still be alive. */
const YOUNGEST_PARENT = 14;

export function parseStory(raw: unknown): Story | null {
  const parsed = storySchema.safeParse(raw);
  if (!parsed.success) return null;
  return { ...parsed.data, chapters: [...parsed.data.chapters].sort((a, b) => a.year - b.year) };
}

/** The story is family history and sits beside the database, never in the repo. */
export function readStory(file: string): Story | null {
  let text: string;
  try { text = readFileSync(file, 'utf8'); } catch { return null; }
  try { return parseStory(JSON.parse(text)); } catch { return null; }
}

interface Row { id: string; name: string; year: number | null; place: string | null; dead: boolean; latest: number | null }

const DATE = String.raw`(?:(?:\d{1,2} )?(?:${MONTH_TAGS.join('|')}) )?\d{4}`;
/** Only the forms that say where they end. */
const CLOSED = new RegExp(`^(?:(?:ABT|CAL|EST|BEF|TO) )?${DATE}$|^BET ${DATE} AND ${DATE}$|^FROM ${DATE} TO ${DATE}$`);

/**
 * The latest year a birth date allows. Anything open or unfamiliar ("AFT 1900",
 * "1900-talet") gets a century on top of its last year, so that a spelling nobody
 * thought of hides a name rather than showing one.
 */
function latestYear(raw: string, now: number): number {
  const s = raw.trim().toUpperCase().replace(/\s+/g, ' ');
  if (CLOSED.test(s)) return yearRange(s).end ?? now;
  if (/\d{5}/.test(s)) return now; // "010145" is a date, but 0101 is not its year
  const years = (s.match(/\d{4}/g) ?? []).map(Number).filter(y => y >= 1000);
  return years.length ? Math.min(now, Math.max(...years) + 100) : now;
}

/** Everybody as a light in time and space, and the lines that lead to one of them. */
export function getJourney(db: Db, geocode: Geocoder, focus: string, now = new Date().getFullYear()): JourneyData | null {
  if (!db.get(sql`SELECT 1 FROM persons WHERE id = ${focus}`)) return null;
  const { line, branch, grandparents } = relatives(db, focus);

  // One pass over the events: asking per person took twelve seconds.
  const rows = new Map<string, Row>();
  for (const p of db.all<{ id: string; name: string }>(sql`
    SELECT id, trim(coalesce(given_name, '') || ' ' || coalesce(surname, '')) AS name FROM persons`)) {
    rows.set(p.id, { ...p, year: null, place: null, dead: false, latest: null });
  }
  for (const e of db.all<{ owner: string; type: string; year: number | null; raw: string | null; place: string | null }>(sql`
    SELECT owner_id AS owner, type, date_year AS year, date_raw AS raw, trim(coalesce(place, '')) AS place
    FROM events WHERE owner_type = 'person' AND type IN ('BIRT', 'DEAT') ORDER BY id`)) {
    const row = rows.get(e.owner);
    if (!row) continue;
    if (e.type === 'DEAT') row.dead = true;
    else {
      const { start, end } = yearRange(e.raw);
      // `BET 1600 AND 1699` says which century, not which year; 1600 would make a mother of 137.
      row.year ??= start !== null && end !== null && end - start > 20 ? null : e.year;
      row.place ||= e.place || null;
      const latest = e.raw ? latestYear(e.raw, now) : e.year;
      if (latest !== null) row.latest = Math.max(row.latest ?? latest, latest);
    }
  }

  const spots = new Map<string, JourneyPerson>();
  const latestBirth = new Map<JourneyPerson, number>();
  const place = (row: Row, child?: JourneyPerson) => {
    const found = row.place ? geocode(row.place) : null;
    const at = found && !('reason' in found) ? found : null;
    const year = row.year ?? (child ? child.year - GENERATION : null);
    const spot = at ?? child;
    if (year === null || !spot) return;
    // Whoever can be alive is treated as alive: not the year shown, but the latest it can have been.
    const latest = Math.min(row.latest ?? now, child ? latestBirth.get(child)! - YOUNGEST_PARENT : now);
    const hidden = row.id !== focus && !row.dead && latest > now - LIFETIME;
    const person: JourneyPerson = {
      id: hidden ? null : row.id, name: hidden ? null : row.name || null,
      year, lat: spot.lat, lon: spot.lon, place: at?.name ?? null,
      branch: branch.get(row.id) ?? null, guessed: row.year === null || !at,
    };
    spots.set(row.id, person);
    latestBirth.set(person, latest);
  };

  // From the focus upwards, so that a child is placed before its parents are.
  const parents = new Map<string, Set<string>>();
  for (const { child, father, mother } of db.all<{ child: string; father: string | null; mother: string | null }>(sql`
    SELECT fc.child_id AS child, f.husband_id AS father, f.wife_id AS mother
    FROM family_children fc JOIN families f ON f.id = fc.family_id`)) {
    for (const p of [father, mother]) if (p) parents.set(child, (parents.get(child) ?? new Set()).add(p));
  }
  const links: [string, string][] = [];
  const queue = [focus];
  const seen = new Set(queue);
  place(rows.get(focus)!);
  for (const child of queue) {
    for (const parent of parents.get(child) ?? []) {
      links.push([parent, child]);
      if (seen.has(parent)) continue;
      seen.add(parent);
      queue.push(parent);
      place(rows.get(parent)!, spots.get(child));
    }
  }
  for (const row of rows.values()) if (!line.has(row.id)) place(row);

  const order = [...spots.entries()].sort(([, a], [, b]) => a.year - b.year);
  const index = new Map(order.map(([id], i) => [id, i]));
  return {
    people: order.map(([, p]) => p),
    threads: links.flatMap(([a, b]): [number, number][] =>
      (index.has(a) && index.has(b) ? [[index.get(a)!, index.get(b)!]] : [])).sort((a, b) => a[0] - b[0]),
    focus: index.get(focus) ?? null,
    grandparents: grandparents.flatMap(g => {
      const name = spots.get(g.id)?.name;
      return name ? [{ branch: g.branch, name }] : [];
    }),
  };
}
