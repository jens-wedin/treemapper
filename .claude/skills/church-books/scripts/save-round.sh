#!/bin/bash
# Save a round of finds to the master:
#   bash save-round.sh <name> <finds.mts> <pictures folder> <tree> [--live]
# Without --live it only rehearses, on a copy on the server. With it: rehearse,
# keep a copy of the tree in backups/, run, compare with the rehearsal, upload the pictures.
set -euo pipefail
name=$1 finds=$2 shots=$3 tree=$4 live=${5:-}
[[ $name =~ ^[a-z0-9-]+$ && $tree =~ ^[a-z0-9-]+$ ]] || { echo 'name and tree: only a-z, 0-9 and -' >&2; exit 1; }
here=$(cd "$(dirname "$0")" && pwd); repo=$(cd "$here/../../../.." && pwd)
there=/tmp/round-$name; tmp=$(mktemp -d); trap 'rm -r "$tmp"' EXIT
master() { bash "$here/master.sh" run "$1"; }
cp "$finds" "$tmp/finds.mts"; cp "$here"/{round.mts,snapshot.cjs,upload-pictures.mjs} "$tmp/"
(cd "$tmp" && COPYFILE_DISABLE=1 tar --format=ustar -cf - finds.mts round.mts snapshot.cjs upload-pictures.mjs) |
  master "rm -rf $there && mkdir -p $there/pictures && tar -xf - -C $there && cd /app && node $there/snapshot.cjs $tree $there/copy.db && cp $there/copy.db $there/before.db"
step() { master "cd /app && node --import tsx $there/round.mts $1 $there/finds.mts $there/$2.tsv /app 2>&1" | tee "$tmp/$2.log"; tail -1 "$tmp/$2.log" | grep -q '^ROUND OK$'; }
echo '== rehearsal'; step "$there/copy.db" rehearsal || { master "rm -r $there"; echo 'STOPPED: nothing was changed' >&2; exit 1; }
master "cat $there/rehearsal.tsv" > "$tmp/list"
cut -d'|' -f3 "$tmp/list" | sort -u > "$tmp/files"
while read -r f; do [ -f "$shots/$f" ] || { echo "STOPPED: no picture $f" >&2; exit 1; }; done < "$tmp/files"
[ "$live" = --live ] || { master "rm -r $there"; echo 'rehearsed only; add --live to save'; exit 0; }
backup=$repo/backups/$tree.db.before-$name
[ ! -e "$backup" ] || { echo "STOPPED: $backup is there already" >&2; exit 1; }
mkdir -p "$repo/backups"; master "cat $there/before.db" > "$backup"
[ "$(sqlite3 "$backup" 'pragma integrity_check')" = ok ] || { echo 'STOPPED: the backup is damaged' >&2; exit 1; }
echo '== live'; step "/data/trees/$tree.db" live > /dev/null || { cat "$tmp/live.log"; echo "FAILED HALFWAY: compare with $backup" >&2; exit 1; }
cmp "$tmp/rehearsal.log" "$tmp/live.log" && echo 'same as the rehearsal' || echo 'DIFFERS from the rehearsal: look before going on'
if [ -s "$tmp/files" ]; then
  (cd "$shots" && COPYFILE_DISABLE=1 tar --format=ustar -cf - -T "$tmp/files") | master "tar -xf - -C $there/pictures && cd /app && node $there/upload-pictures.mjs $tree $there/live.tsv $there/pictures"
fi
master "rm -r $there"
