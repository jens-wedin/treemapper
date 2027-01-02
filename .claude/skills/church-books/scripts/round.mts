/**
 * Saves one round of finds in a tree, through the app's own mutations, so that
 * every change is in `audit_log`. Run by `save-round.sh`, first on a copy.
 *
 *   node --import tsx round.mts <database> <finds.mts> <pictures.tsv> <app folder>
 *
 * The finds file has one default export, a function that gets the kit below.
 * A guard that fails stops the round: `need(condition, 'what was expected')`.
 */
import fs from 'node:fs';
import path from 'node:path';

const [, , file, finds, pictureList, app] = process.argv;
const { createDb } = await import(path.join(app, 'db/client.ts'));
const { detectIssues } = await import(path.join(app, 'lib/issues.ts'));
const M = await import(path.join(app, 'lib/mutations.ts'));

const db = createDb(path.resolve(file));
const sql = (db as any).$client;
const TABLES = ['persons', 'families', 'family_children', 'events', 'sources', 'citations', 'media', 'audit_log'];
const counts = () => TABLES.map(t => `${t} ${sql.prepare(`select count(*) n from ${t}`).get().n}`).join(', ');
const issues = () =>
  new Map<string, string>(detectIssues(db).map((i: any) => [i.fingerprint, `${i.severity} ${i.code} ${i.personIds} ${JSON.stringify(i.params)}`]));

const need = (ok: unknown, expected: string) => {
  if (!ok) throw new Error(`guard: ${expected}`);
};
const done = (r: any) => {
  if (r?.error || r?.ok === false) throw new Error(JSON.stringify(r));
  return r?.data;
};
const events = (owner: string): any[] => sql.prepare('select * from events where owner_id=? order by id').all(owner);
const only = (owner: string, type: string) => {
  const all = events(owner).filter(e => e.type === type);
  need(all.length === 1, `exactly one ${type} on ${owner}, found ${all.length}`);
  return all[0];
};
const pictures: string[] = [];

const kit = {
  db, sql, M, need, done, events, only,

  /** A source with its transcription, and who it is about: [id, what it says about them, quality 0-3]. */
  source(
    s: { title: string; parish: string; ref: string; volume: string; image: number; page: string; text: string; pictures?: string[] },
    ...about: [string, string, number][]
  ) {
    const { id } = done(M.createSource(db, {
      title: s.title,
      author: `${s.parish} kyrkoarkiv`,
      publication: `Riksarkivet, ${s.ref}`,
      note: `https://sok.riksarkivet.se/bildvisning/${s.volume}_${String(s.image).padStart(5, '0')}`,
      transcription: s.text,
    }));
    console.log('source', id, s.title);
    const page = `${s.page}, bild ${s.image}`;
    for (const [person, says, quality] of about) {
      kit.cite(person, { id, page }, says, quality);
      for (const p of s.pictures ?? []) pictures.push([id, person, p, s.title].join('|'));
    }
    return { id, page };
  },
  cite(person: string, s: { id: string; page: string }, text: string, quality: number) {
    need(sql.prepare('select 1 from persons where id=?').get(person), `person ${person}`);
    done(M.addCitation(db, { ownerType: 'person', ownerId: person, sourceId: s.id, page: s.page, quality, text }));
  },
  /** A source that is already in the tree, to cite again. */
  known(id: string) {
    const x = sql.prepare('select page from citations where source_id=? limit 1').get(id);
    need(x, `source ${id}`);
    return { id, page: x.page as string };
  },

  /** Fills in what is empty on the one event of this type. Never overwrites. */
  fill(person: string, type: string, o: { dateRaw?: string; place?: string }) {
    const e = only(person, type);
    need(!o.dateRaw || !e.date_raw, `${person} ${type} without a date, has ${e.date_raw}`);
    need(!o.place || !e.place, `${person} ${type} without a place, has ${e.place}`);
    done(M.updateEvent(db, e.id, o));
  },
  /** Changes a fact the owner has said yes to. `was` is what stands there now, and exactly one event must match it. */
  change(owner: string, type: string, was: { dateRaw?: string; place?: string }, o: { dateRaw?: string; place?: string | null }) {
    const hit = (sql.prepare('select id, date_raw, place from events where owner_id=? and type=?').all(owner, type) as any[])
      .filter(e => (!('dateRaw' in was) || e.date_raw === was.dateRaw) && (!('place' in was) || e.place === was.place));
    need(hit.length === 1, `exactly one ${type} on ${owner} with ${JSON.stringify(was)}, found ${hit.length}`);
    done(M.updateEvent(db, hit[0].id, o));
  },
  add: (owner: string, type: string, o: object) =>
    done(M.createEvent(db, { ownerType: owner.startsWith('F') ? 'family' : 'person', ownerId: owner, type, ...o })),
  note(person: string, text: string) {
    const old = sql.prepare('select note n from persons where id=?').get(person).n;
    done(M.updatePerson(db, person, { note: old ? `${old}\n\n${text}` : text }));
  },

  /** New people only after the owner's yes. `dead` marks someone who must have died, without a date. */
  person(givenName: string, surname: string, sex: 'M' | 'F', facts: [string, object][], dead = true) {
    const { id } = done(M.createPerson(db, { givenName, surname, sex }));
    for (const [type, o] of facts) kit.add(id, type, o);
    if (dead) kit.add(id, 'DEAT', { description: 'Y' });
    console.log('person', id, givenName, surname);
    return id as string;
  },
  couple: (a: string, b: string) => done(M.addRelation(db, { type: 'spouse', personId: a, relativeId: b })).familyId as string,
  child(family: string, parent: string, child: string) {
    const r = done(M.addRelation(db, { type: 'child', personId: parent, relativeId: child, familyId: family }));
    need(r.familyId === family, `child ${child} in ${family}, landed in ${r.familyId}`);
  },
  withoutParents: (person: string) =>
    need(!sql.prepare('select 1 from family_children where child_id=?').get(person), `${person} without parents`),
};
export type Kit = typeof kit;

const before = issues();
console.log(counts());
await (await import(path.resolve(finds))).default(kit);
for (const t of ['events', 'citations', 'media']) {
  const lost = sql.prepare(`select 1 from ${t} x where owner_type='person' and not exists (select 1 from persons p where p.id=x.owner_id)`).get();
  need(!lost, `every row in ${t} to have its person`);
}
console.log(counts());
const after = issues();
for (const [k, v] of before) if (!after.has(k)) console.log('- ' + v);
for (const [k, v] of after) if (!before.has(k)) console.log('+ ' + v);
need(sql.pragma('integrity_check', { simple: true }) === 'ok' && !sql.pragma('foreign_key_check').length, 'a whole database');
fs.writeFileSync(pictureList, pictures.map(p => p + '\n').join(''));
console.log('ROUND OK');
