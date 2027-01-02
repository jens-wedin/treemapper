// A whole copy of a live tree, made by SQLite itself: node snapshot.cjs <tree> <file>
const Database = require('/app/node_modules/better-sqlite3');
const [, , tree, out] = process.argv;
const live = new Database(`/data/trees/${tree}.db`, { fileMustExist: true });
live.backup(out).then(() => {
  live.close();
  const copy = new Database(out);
  copy.pragma('journal_mode=delete');
  if (copy.pragma('integrity_check', { simple: true }) !== 'ok') throw new Error('damaged copy');
  copy.close();
});
