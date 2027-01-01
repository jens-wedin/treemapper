import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { zipSync, strToU8 } from 'fflate';
import { media, persons, rawRecords, treeMeta } from '../db/schema';
import { createDb } from '../db/client';
import { TreeNotFound, closeTrees, createEmptyTree, createTree, defaultTreeId, deleteTree, infoFor, listTrees, mediaDirFor, openTree, renameTree, setTreeFormat, storyFileFor } from './trees';
import { SAFE_ENV } from '../vitest.setup';

const MINI = path.resolve('lib/gedcom/fixtures/mini.ged');

let workDir: string;

beforeEach(() => {
  workDir = fs.mkdtempSync(path.join(os.tmpdir(), 'wedin-trees-'));
  process.env.TREEMAPPER_DB = path.join(workDir, 'wedin.db');
  process.env.TREEMAPPER_TREES_DIR = path.join(workDir, 'trees');
  process.env.TREEMAPPER_MEDIA_DIR = path.join(workDir, 'media');
  closeTrees();
  giveThemADefaultTree();
});

/**
 * The state Jens's own machine is in: `wedin.db` exists, because an import once
 * made it. Most of this file is about that installation. A fresh clone has no
 * such file, and gets its own describe block below.
 */
function giveThemADefaultTree() {
  createDb(process.env.TREEMAPPER_DB!).$client.close();
}

afterEach(() => {
  closeTrees();
  fs.rmSync(workDir, { recursive: true, force: true });
  // Restored, not deleted: unsetting them would let lib/trees.ts fall back
  // to the real wedin.db for any test file sharing this worker.
  Object.assign(process.env, SAFE_ENV);
});

describe('a fresh clone, with no family tree at all', () => {
  beforeEach(() => {
    closeTrees();
    for (const suffix of ['', '-wal', '-shm']) {
      fs.rmSync(`${process.env.TREEMAPPER_DB}${suffix}`, { force: true });
    }
  });

  it('has no family trees', () => {
    expect(listTrees()).toEqual([]);
  });

  it('writes no database merely because something asked whether one exists', () => {
    // The bug this replaces: `wedin.db` appeared as a side effect of listing,
    // so a stranger who cloned the repo was handed an empty tree named after
    // somebody else's family. Asserted on the file, because the damage was
    // never visible in the return value.
    listTrees();
    defaultTreeId();
    expect(fs.existsSync(process.env.TREEMAPPER_DB!)).toBe(false);
  });

  it('refuses to open a tree that is not there, default or not', () => {
    expect(() => openTree('default')).toThrow(TreeNotFound);
    expect(fs.existsSync(process.env.TREEMAPPER_DB!)).toBe(false);
  });

  it('names the first tree after itself', () => {
    const tree = createEmptyTree('Mormors släkt');
    expect(tree).toMatchObject({ id: 'mormors-slakt', name: 'Mormors släkt', isDefault: false });
    expect(fs.existsSync(path.join(process.env.TREEMAPPER_TREES_DIR!, 'mormors-slakt.db'))).toBe(true);
    expect(fs.existsSync(process.env.TREEMAPPER_DB!)).toBe(false);
    expect(listTrees().map(t => t.id)).toEqual(['mormors-slakt']);
  });

  it('knows who the tree is about once a story says so', () => {
    const tree = createEmptyTree('Mormors släkt');
    expect(infoFor(tree.id).about).toBeNull();
    fs.writeFileSync(storyFileFor(tree.id), JSON.stringify({ person: 'I7', chapters: [] }));
    expect(infoFor(tree.id).about).toBe('I7');
  });

  it('lets the first tree be deleted again, having nothing to protect', () => {
    const tree = createEmptyTree('Mormors släkt');
    expect(() => deleteTree(tree.id)).not.toThrow();
    expect(listTrees()).toEqual([]);
  });
});

describe('the default tree', () => {
  it('is listed once its file exists, named after that file', () => {
    const trees = listTrees();
    expect(trees).toHaveLength(1);
    expect(trees[0]).toMatchObject({ id: 'wedin', name: 'wedin', isDefault: true, persons: 0 });
  });

  it('cannot be deleted — the CLI scripts own that file', () => {
    openTree('default');
    expect(() => deleteTree('default')).toThrow();
    expect(fs.existsSync(process.env.TREEMAPPER_DB!)).toBe(true);
  });

  it('can be renamed, and the name survives a reopen', () => {
    renameTree('default', 'Wedin släktträd');
    closeTrees();
    expect(listTrees()[0]!.name).toBe('Wedin släktträd');
  });
});

describe('a tree is addressed by a stable slug', () => {
  /**
   * The slug is what appears in the URL — `/wedin/personer`. It comes from the
   * database's filename, never from the display name, because a URL somebody
   * saved has to outlive them renaming the tree.
   */
  it('gives the default tree a real id rather than the word "default"', () => {
    expect(listTrees()[0]).toMatchObject({ id: 'wedin', isDefault: true });
  });

  it('still answers to "default", so saved links and stored state keep working', () => {
    expect(openTree('default')).toBe(openTree('wedin'));
  });

  it('keeps the id when the tree is renamed', () => {
    renameTree('wedin', 'Släkten Wedin');
    closeTrees();
    expect(listTrees()[0]).toMatchObject({ id: 'wedin', name: 'Släkten Wedin' });
  });

  /**
   * The alias is the trap: the "cannot be deleted" guard used to compare the
   * literal string `default`, which a second name for the same file walks
   * straight past. It compares the resolved file now.
   */
  it('will not let either name delete the family database', () => {
    openTree('wedin');
    const file = process.env.TREEMAPPER_DB!;

    expect(() => deleteTree('wedin')).toThrow();
    expect(() => deleteTree('default')).toThrow();

    expect(fs.existsSync(file)).toBe(true);
  });

  it('will not hand a new tree the default tree\'s id', () => {
    expect(createTree('Wedin', MINI, 'x.ged').tree.id).toBe('wedin-2');
  });
});

describe('the default database living inside the trees directory', () => {
  // Every family database now lives in one folder: the default at
  // trees/wedin.db, alongside the imported ones. The listing must show it once
  // — as the default — and not a second time as a tree the scan happened to
  // find sitting in that same directory.
  beforeEach(() => {
    closeTrees();
    for (const suffix of ['', '-wal', '-shm']) {
      fs.rmSync(`${path.join(workDir, 'wedin.db')}${suffix}`, { force: true });
    }
    process.env.TREEMAPPER_DB = path.join(workDir, 'trees', 'wedin.db');
    fs.mkdirSync(path.join(workDir, 'trees'), { recursive: true });
    createDb(process.env.TREEMAPPER_DB!).$client.close();
  });

  it('lists the default tree once, not again as an imported tree', () => {
    expect(listTrees().map(t => t.id)).toEqual(['wedin']);
    expect(listTrees()[0]).toMatchObject({ id: 'wedin', isDefault: true });
  });

  it('keeps the default first, the imported ones after, with no duplicate', () => {
    createTree('Larsson', MINI, 'x.ged');
    expect(listTrees().map(t => t.id)).toEqual(['wedin', 'larsson']);
  });
});

describe('importing a tree', () => {
  it('creates a separate database and leaves the default tree alone', () => {
    const { tree, summary } = createTree('Släkten Larsson', MINI, 'larsson.ged');

    expect(tree.id).toBe('slakten-larsson');
    expect(tree.persons).toBe(3);
    expect(tree.sourceFile).toBe('larsson.ged');
    expect(summary.inserted).toMatchObject({ persons: 3, families: 1, sources: 1, media: 1 });
    expect(fs.existsSync(path.join(workDir, 'trees', 'slakten-larsson.db'))).toBe(true);

    const trees = listTrees();
    expect(trees.map(t => t.id)).toEqual(['wedin', 'slakten-larsson']);
    expect(trees[0]!.persons).toBe(0);   // the tree that already existed is untouched
  });

  it('counts photos that have no file yet', () => {
    const { tree } = createTree('Foton', MINI, 'x.ged');
    expect(tree.photosPending).toBe(1);
  });

  it('folds Swedish letters into the id', () => {
    expect(createTree('Åsa Öberg Ängsö', MINI, 'x.ged').tree.id).toBe('asa-oberg-angso');
  });

  it('gives the second tree of the same name its own id', () => {
    expect(createTree('Larsson', MINI, 'x.ged').tree.id).toBe('larsson');
    expect(createTree('Larsson', MINI, 'x.ged').tree.id).toBe('larsson-2');
    expect(createTree('Larsson', MINI, 'x.ged').tree.id).toBe('larsson-3');
    expect(listTrees()).toHaveLength(4);
  });

  it('never allocates the reserved id', () => {
    expect(createTree('default', MINI, 'x.ged').tree.id).toBe('default-2');
  });

  it('falls back to a usable id when the name has no letters', () => {
    expect(createTree('***', MINI, 'x.ged').tree.id).toBe('slakt');
  });

  it('will not take an id the router needs for a page', () => {
    // `/personer` has to mean the People page, so a tree cannot be `personer`.
    expect(createTree('Personer', MINI, 'x.ged').tree.id).toBe('personer-2');
    expect(createTree('Träd', MINI, 'x.ged').tree.id).toBe('trad-2');
  });

  it('leaves nothing behind when the import fails', () => {
    expect(() => createTree('Trasig', path.join(workDir, 'finns-inte.ged'), 'x.ged')).toThrow();
    expect(listTrees().map(t => t.id)).toEqual(['wedin']);
    expect(fs.existsSync(path.join(workDir, 'trees', 'trasig.db'))).toBe(false);
  });

  it('preserves foreign records and the SCHMA map through import', () => {
    const ged = path.join(process.env.TREEMAPPER_TREES_DIR!, 'foreign.ged');
    fs.mkdirSync(path.dirname(ged), { recursive: true });
    fs.writeFileSync(ged, ['0 HEAD', '1 GEDC', '2 VERS 7.0', '1 SCHMA', '2 TAG _LOC http://ex/loc',
      '0 @I1@ INDI', '1 NAME A /B/', '1 SNOTE @N1@', '0 @N1@ SNOTE Shared', '0 TRLR'].join('\n'), 'utf-8');
    const { tree } = createTree('Utländsk', ged, 'foreign.ged');
    const db = openTree(tree.id);
    expect(db.select().from(rawRecords).all().some(r => r.tag === 'SNOTE')).toBe(true);
    expect(JSON.parse(db.select().from(treeMeta).all()[0]!.schemaJson!)._LOC).toBe('http://ex/loc');
  });

  it('imports a .gdz: extracts the bundled photo into the tree media folder', () => {
    const ged = '0 HEAD\n1 GEDC\n2 VERS 7.0\n0 @I1@ INDI\n1 NAME A /B/\n1 OBJE @O1@\n0 @O1@ OBJE\n1 FILE 1.jpg\n2 FORM image/jpeg\n0 TRLR';
    const zip = zipSync({ 'gedcom.ged': strToU8(ged), '1.jpg': new Uint8Array([1, 2, 3]) });
    const gdz = path.join(workDir, 'in.gdz');
    fs.writeFileSync(gdz, zip);
    const { tree } = createTree('Zippad', gdz, 'in.gdz');
    const db = openTree(tree.id);
    const rows = db.select().from(media).all();
    expect(rows).toHaveLength(1);
    expect(rows[0]!.downloadStatus).toBe('done');
    expect(fs.existsSync(rows[0]!.localPath!)).toBe(true);                 // extracted to disk
    expect([...fs.readFileSync(rows[0]!.localPath!)]).toEqual([1, 2, 3]);
  });

  it('a crafted GEDZIP FORM cannot escape the tree media folder (zip-slip)', () => {
    // FORM is attacker-controlled in a foreign .gdz; a "../" one must not steer
    // the extracted file out of the tree's own media folder, nor crash the import.
    const ged = ['0 HEAD', '1 GEDC', '2 VERS 7.0',
      '0 @I1@ INDI', '1 NAME A /B/', '1 OBJE @M1@',
      '0 @M1@ OBJE', '1 FILE evil.jpg', '2 FORM ../../../../pwned',
      '0 TRLR'].join('\n');
    const zip = zipSync({ 'gedcom.ged': strToU8(ged), 'evil.jpg': new Uint8Array([6, 6, 6]) });
    const gdz = path.join(workDir, 'evil.gdz');
    fs.writeFileSync(gdz, zip);
    const { tree } = createTree('Ondska', gdz, 'evil.gdz');   // must not throw
    const db = openTree(tree.id);
    const root = path.resolve(mediaDirFor(tree.id)) + path.sep;
    for (const r of db.select().from(media).all()) {
      if (r.localPath) expect(path.resolve(r.localPath).startsWith(root)).toBe(true);
    }
  });
});

describe('a tree started from nothing', () => {
  it('is created empty, named, and ready to be added to', () => {
    const tree = createEmptyTree('Mormors släkt');

    expect(tree).toMatchObject({ id: 'mormors-slakt', name: 'Mormors släkt', persons: 0, sourceFile: null });
    expect(listTrees().map(t => t.id)).toEqual(['wedin', 'mormors-slakt']);
    // The migrations have run, so the tables are there — it simply has no rows.
    expect(openTree('mormors-slakt').select().from(persons).all()).toEqual([]);
  });

  it('shares the naming rules with an imported one', () => {
    createTree('Larsson', MINI, 'x.ged');
    expect(createEmptyTree('Larsson').id).toBe('larsson-2');
  });

  it('defaults a new tree to GEDCOM 7.0 and lets it be switched to 5.5.1', () => {
    const info = createEmptyTree('Formats');
    expect(info.gedcomFormat).toBe('7.0');
    expect(setTreeFormat(info.id, '5.5.1').gedcomFormat).toBe('5.5.1');
    expect(infoFor(info.id).gedcomFormat).toBe('5.5.1');
  });

  it("sets a new tree to the imported file's version (7.0)", () => {
    const ged = path.join(process.env.TREEMAPPER_TREES_DIR!, 'in.ged');
    fs.mkdirSync(path.dirname(ged), { recursive: true });
    fs.writeFileSync(ged, '0 HEAD\n1 GEDC\n2 VERS 7.0\n0 @I1@ INDI\n1 NAME A /B/\n0 TRLR', 'utf-8');
    const { tree } = createTree('Sjunde', ged, 'in.ged');
    expect(tree.gedcomFormat).toBe('7.0');

    const ged55 = path.join(process.env.TREEMAPPER_TREES_DIR!, 'in55.ged');
    fs.writeFileSync(ged55, '0 HEAD\n1 GEDC\n2 VERS 5.5.1\n1 CHAR UTF-8\n0 @I1@ INDI\n1 NAME A /B/\n0 TRLR', 'utf-8');
    expect(createTree('Femma', ged55, 'in55.ged').tree.gedcomFormat).toBe('5.5.1');   // fails today (defaults to 7.0)
  });

  it('a GEDCOM 5.5 import exports as 5.5.1 (the closest supported format)', () => {
    const ged = path.join(process.env.TREEMAPPER_TREES_DIR!, 'in5.ged');
    fs.mkdirSync(path.dirname(ged), { recursive: true });
    fs.writeFileSync(ged, '0 HEAD\n1 GEDC\n2 VERS 5.5\n1 CHAR UTF-8\n0 @I1@ INDI\n1 NAME A /B/\n0 TRLR', 'utf-8');
    expect(createTree('Femmafem', ged, 'in5.ged').tree.gedcomFormat).toBe('5.5.1');
  });
});

describe('a tree id is not a path', () => {
  /**
   * The whole reason ids are validated: `DELETE /api/trees/..%2Fwedin` used to
   * answer 200 and take the family database with it, past the guard that only
   * ever compared against the literal `default`.
   */
  const escapes = ['../wedin', '../../etc/passwd', 'a/../../b', './x', 'x/y', '..', '', 'Trad', 'träd', 'x\u0000y'];

  it('refuses anything that could climb out of the trees directory', () => {
    for (const id of escapes) {
      expect(() => openTree(id), id).toThrow(TreeNotFound);
      expect(() => deleteTree(id), id).toThrow(TreeNotFound);
    }
  });

  it('leaves the family database alone when asked to delete ../wedin', () => {
    openTree('default');
    const wedin = process.env.TREEMAPPER_DB!;
    expect(fs.existsSync(wedin)).toBe(true);

    expect(() => deleteTree('../wedin')).toThrow(TreeNotFound);

    expect(fs.existsSync(wedin)).toBe(true);
  });

  it('still accepts the ids it makes itself', () => {
    const { tree } = createTree('Åsa Öberg', MINI, 'x.ged');
    expect(() => openTree(tree.id)).not.toThrow();
  });
});

describe('opening and deleting', () => {
  it('reads only the tree that was asked for', () => {
    createTree('Larsson', MINI, 'x.ged');
    expect(openTree('larsson').$client.name).toContain('larsson.db');
    expect(openTree('default').$client.name).toContain('wedin.db');
  });

  it('refuses an unknown id without creating a database for it', () => {
    expect(() => openTree('finns-inte')).toThrow(TreeNotFound);
    expect(fs.existsSync(path.join(workDir, 'trees', 'finns-inte.db'))).toBe(false);
  });

  it('removes the database and its photos', () => {
    const { tree } = createTree('Larsson', MINI, 'x.ged');
    const photoDir = path.join(workDir, 'media', tree.id);
    fs.mkdirSync(photoDir, { recursive: true });
    fs.writeFileSync(path.join(photoDir, '1.jpg'), 'x');

    deleteTree(tree.id);

    expect(listTrees().map(t => t.id)).toEqual(['wedin']);
    expect(fs.existsSync(path.join(workDir, 'trees', 'larsson.db'))).toBe(false);
    expect(fs.existsSync(photoDir)).toBe(false);
    expect(() => openTree(tree.id)).toThrow(TreeNotFound);
  });
});
