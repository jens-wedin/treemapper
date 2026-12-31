import { and, asc, gte, lt, ne } from 'drizzle-orm';
import type { Db } from '../db/client';
import { auditLog, families, persons } from '../db/schema';
import { describeAudit, sourceTitles, type AuditRow, type IssueLogEntry } from './issueLog';

/**
 * What has been done to the tree, day by day. Derived from `audit_log` at read
 * time like the rest of the change log; nothing here is stored.
 */

export interface HistoryDay {
  /** `2026-12-31`, where the server runs. */
  date: string;
  added: number;
  merged: number;
  sources: number;
  pictures: number;
  facts: number;
  /** Everything not counted above, so that a day always adds up. */
  other: number;
  /** Changes a script made in bursts, reported as one figure. */
  bulk: number;
  /** How many people `buildHistoryDay` lists. */
  people: number;
}

export interface HistoryPerson {
  id: string;
  name: string;
  /** False when the record is gone and there is no page to link to. */
  exists: boolean;
  entries: IssueLogEntry[];
}

export interface HistorySearch {
  days: { date: string; people: HistoryPerson[] }[];
  truncated: boolean;
}

/** This many changes of one kind without a minute's pause is a script, not a person. */
const BULK = 100;
const RUN_GAP_MS = 60_000;
const MAX_HITS = 100;

type Row = AuditRow & { id: number };
type Json = Record<string, unknown>;

const pad = (n: number) => String(n).padStart(2, '0');

/** The day by the clock on the wall, not in UTC: 00:30 is already tomorrow. */
function localDay(iso: string): string {
  const d = new Date(iso);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function parse(json: string | null): Json | null {
  if (!json) return null;
  try {
    return JSON.parse(json) as Json;
  } catch {
    return null;
  }
}

const fullName = (p: Json | undefined | null): string =>
  [p?.givenName, p?.surname].filter(Boolean).join(' ').trim();

function readRows(db: Db, date?: string): Row[] {
  const imported = ne(auditLog.action, 'import');
  if (!date) return db.select().from(auditLog).where(imported).orderBy(asc(auditLog.id)).all();
  const from = new Date(`${date}T00:00:00`);
  const to = new Date(from);
  to.setDate(to.getDate() + 1);
  return db.select().from(auditLog)
    .where(and(imported, gte(auditLog.timestamp, from.toISOString()), lt(auditLog.timestamp, to.toISOString())))
    .orderBy(asc(auditLog.id)).all();
}

/** The rows a script wrote in a burst. Merges, pictures and citations never count. */
function bulkRows(rows: Row[]): Set<number> {
  // A run lasts for as long as the same kind of change keeps coming, so a
  // script that takes ten minutes is one clean-up and not ten.
  const open = new Map<string, { last: number; ids: number[] }>();
  const runs: number[][] = [];
  for (const row of rows) {
    if (row.action === 'merge' || row.entityType === 'media' || row.entityType === 'citation') continue;
    const kind = `${localDay(row.timestamp)} ${row.action} ${row.entityType}`;
    const at = Date.parse(row.timestamp);
    const run = open.get(kind);
    if (run && at - run.last <= RUN_GAP_MS) {
      run.last = at;
      run.ids.push(row.id);
    } else {
      const ids = [row.id];
      open.set(kind, { last: at, ids });
      runs.push(ids);
    }
  }
  return new Set(runs.filter(ids => ids.length >= BULK).flat());
}

/** Who is who, including the records that are no longer there. */
function directory(db: Db) {
  const names = new Map<string, string>(
    db.select().from(persons).all().map(p => [p.id, fullName(p)]),
  );
  const living = new Set<string>(names.keys());
  const couples = new Map<string, string[]>(
    db.select().from(families).all().map(f => [f.id, [f.husbandId, f.wifeId].filter((id): id is string => !!id)]),
  );
  const keptAs = new Map<string, string>();

  const gone = db.select().from(auditLog).where(ne(auditLog.entityType, 'event')).orderBy(asc(auditLog.id)).all();
  for (const row of gone) {
    if (row.action === 'merge') {
      const duplicate = parse(row.before)?.duplicate as Json | undefined;
      const id = duplicate?.id as string | undefined;
      if (!id || living.has(id)) continue;
      keptAs.set(id, row.entityId);
      names.set(id, fullName(duplicate));
    } else if (row.action === 'delete' && row.entityType === 'person' && !living.has(row.entityId)) {
      const before = parse(row.before);
      names.set(row.entityId, fullName((before?.person as Json | undefined) ?? before));
    } else if (row.action === 'delete' && row.entityType === 'family' && !couples.has(row.entityId)) {
      const before = parse(row.before);
      const family = (before?.family as Json | undefined) ?? before;
      couples.set(row.entityId, [family?.husbandId, family?.wifeId].filter((id): id is string => typeof id === 'string'));
    }
  }

  /** The record that is left after any number of merges. */
  const resolve = (id: string): string => {
    const seen = new Set<string>();
    let at = id;
    while (!living.has(at) && keptAs.has(at) && !seen.has(at)) {
      seen.add(at);
      at = keptAs.get(at)!;
    }
    return at;
  };
  const nameOf = (id: string): string =>
    couples.has(id)
      ? couples.get(id)!.map(p => names.get(resolve(p)) || p).join(' & ') || id
      : names.get(id) || id;

  return { living, couples, resolve, nameOf };
}

type Directory = ReturnType<typeof directory>;

/** The people one change is about: the owner, both partners, or the child. */
function peopleOf(row: Row, who: Directory): string[] {
  const partners = (id: string) => who.couples.get(id) ?? [];
  let ids: string[] = [];
  if (row.entityType === 'person') ids = [row.entityId];
  else {
    const snapshot = parse(row.after) ?? parse(row.before);
    const owner = snapshot?.ownerId ?? snapshot?.owner_id ?? snapshot?.childId;
    if (typeof owner === 'string') ids = who.couples.has(owner) ? partners(owner) : [owner];
  }
  return [...new Set(ids.map(who.resolve))];
}

export function buildHistoryDays(db: Db): HistoryDay[] {
  const rows = readRows(db);
  const bulk = bulkRows(rows);
  const who = directory(db);
  const days = new Map<string, HistoryDay & { ids: Set<string> }>();

  for (const row of rows) {
    const date = localDay(row.timestamp);
    let day = days.get(date);
    if (!day) {
      day = { date, added: 0, merged: 0, sources: 0, pictures: 0, facts: 0, other: 0, bulk: 0, people: 0, ids: new Set() };
      days.set(date, day);
    }
    if (bulk.has(row.id)) {
      day.bulk++;
      continue;
    }
    if (row.action === 'merge') day.merged++;
    else if (row.entityType === 'event') day.facts++;
    else if (row.action === 'create' && row.entityType === 'person') day.added++;
    else if (row.action === 'create' && row.entityType === 'source') day.sources++;
    else if (row.action === 'create' && row.entityType === 'media') day.pictures++;
    else day.other++;
    for (const id of peopleOf(row, who)) day.ids.add(id);
  }

  return [...days.values()]
    .sort((a, b) => b.date.localeCompare(a.date))
    .map(({ ids, ...day }) => ({ ...day, people: ids.size }));
}

/** Newest change first within a person; people by name. */
function groupByPerson(rows: Row[], who: Directory, titleOf: (id: string) => string, wanted?: Set<string>): HistoryPerson[] {
  const people = new Map<string, HistoryPerson>();
  for (const row of [...rows].reverse()) {
    for (const id of peopleOf(row, who)) {
      if (wanted && !wanted.has(id)) continue;
      let person = people.get(id);
      if (!person) {
        person = { id, name: who.nameOf(id), exists: who.living.has(id), entries: [] };
        people.set(id, person);
      }
      person.entries.push({
        at: row.timestamp, kind: 'changed', ...describeAudit(row, who.nameOf, titleOf),
        personId: id, severity: null, note: null,
      });
    }
  }
  return [...people.values()].sort((a, b) => a.name.localeCompare(b.name, 'sv') || a.id.localeCompare(b.id));
}

export function buildHistoryDay(db: Db, date: string): HistoryPerson[] {
  const rows = readRows(db, date);
  const bulk = bulkRows(rows);
  return groupByPerson(rows.filter(row => !bulk.has(row.id)), directory(db), sourceTitles(db));
}

/** Every day a matching person was touched. Looks inside the clean-ups too. */
export function searchHistory(db: Db, query: string): HistorySearch {
  const words = query.toLocaleLowerCase('sv').split(/\s+/).filter(Boolean);
  if (!words.length) return { days: [], truncated: false };

  const who = directory(db);
  const rows = readRows(db);
  const matches = new Set<string>();
  let truncated = false;
  const byDay = new Map<string, Row[]>();
  for (const row of [...rows].reverse()) {
    const hit = peopleOf(row, who).filter(id => {
      const name = who.nameOf(id).toLocaleLowerCase('sv');
      return words.every(word => name.includes(word));
    });
    let kept = false;
    for (const id of hit) {
      if (!matches.has(id) && matches.size >= MAX_HITS) {
        truncated = true;
        continue;
      }
      matches.add(id);
      kept = true;
    }
    if (!kept) continue;
    const date = localDay(row.timestamp);
    const day = byDay.get(date);
    if (day) day.push(row); else byDay.set(date, [row]);
  }

  const titleOf = sourceTitles(db);
  return {
    days: [...byDay].sort(([a], [b]) => b.localeCompare(a))
      .map(([date, dayRows]) => ({ date, people: groupByPerson(dayRows.reverse(), who, titleOf, matches) })),
    truncated,
  };
}
