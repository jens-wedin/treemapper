import Database from 'better-sqlite3';

/**
 * Invented people with deliberate errors, added to the suite's own copy.
 *
 * The issues tests used to lean on whatever was wrong in the real tree, so they
 * broke as the family was cleaned up — which is what the queue is for. These
 * records never leave `.e2e/`, and their ids sit far above any real xref.
 */
export const FATHER = { id: 'I990001', name: 'Testfar Exempelsson', died: 1840 };
const CHILD_BIRTHS = [1842, 1844, 1846, 1848];

export function addFixtures(file: string) {
  // The one line that keeps this off the real database, whoever calls it.
  if (!file.startsWith('.e2e/')) throw new Error(`Refusing to add test people to ${file}`);

  const db = new Database(file, { fileMustExist: true });
  const now = new Date().toISOString();
  const person = db.prepare(
    'insert into persons (id, given_name, surname, sex, created_at, updated_at) values (?, ?, ?, ?, ?, ?)');
  const event = db.prepare(
    "insert into events (owner_type, owner_id, type, date_raw, date_year) values ('person', ?, ?, ?, ?)");
  const add = (id: string, given: string, birth: number, death: number) => {
    person.run(id, given, 'Exempelsson', 'M', now, now);
    event.run(id, 'BIRT', String(birth), birth);
    event.run(id, 'DEAT', String(death), death);
  };

  db.transaction(() => {
    // "Child born after a parent died", four times over on one person's page.
    add(FATHER.id, 'Testfar', 1800, FATHER.died);
    db.prepare('insert into families (id, husband_id) values (?, ?)').run('F990001', FATHER.id);
    CHILD_BIRTHS.forEach((year, i) => {
      const id = `I99001${i}`;
      add(id, `Testbarn ${'ABCD'[i]}`, year, year + 60);
      db.prepare('insert into family_children (family_id, child_id, seq) values (?, ?, ?)').run('F990001', id, i);
    });
    // "Death before birth": two, so one can be dismissed and one is left.
    add('I990021', 'Testperson E', 1850, 1830);
    add('I990022', 'Testperson F', 1860, 1835);
  })();
  db.close();
}
