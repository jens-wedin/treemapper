#!/bin/bash
# Reach the master copy of the trees, on the server.
#   bash master.sh run '<sh command>'     in the app's container; stdin goes along
#   bash master.sh copy <tree> <file>     a fresh copy of a tree, for looking things up
#   bash master.sh pages <tree> <ids...>  open people's pages, count pictures, list errors
# TREEMAPPER_HOST is the ssh name of the server. It is not in the repo: ask the owner.
set -euo pipefail
: "${TREEMAPPER_HOST:?set it to the ssh name of the server}"
here=$(cd "$(dirname "$0")" && pwd)
docker='export DOCKER_HOST=unix://$HOME/.colima/mackie/docker.sock; d=$HOME/.mackie/bin/docker'
run() {
  ssh -o BatchMode=yes "$TREEMAPPER_HOST" "$docker; c=\$(\$d ps --format '{{.Names}}' | grep '^mackie-treemapper-[0-9]*\$' | head -1); [ -n \"\$c\" ] || { echo 'the app is not running' >&2; exit 1; }; \$d exec -i \$c sh -c $(printf %q "$1")"
}
case ${1:-} in
  run) run "$2" ;;
  copy)
    [[ $2 =~ ^[a-z0-9-]+$ ]] || { echo "not a tree: $2" >&2; exit 1; }
    run "cat > /tmp/snapshot.cjs && node /tmp/snapshot.cjs $2 /tmp/copy-$2.db && cat /tmp/copy-$2.db && rm /tmp/copy-$2.db" < "$here/snapshot.cjs" > "$3.part"
    [ "$(sqlite3 "$3.part" 'pragma integrity_check')" = ok ] || { echo 'the copy is damaged' >&2; exit 1; }
    mv "$3.part" "$3" ;;
  pages)
    port=$(ssh -o BatchMode=yes "$TREEMAPPER_HOST" "$docker; \$d ps --format '{{.Names}} {{.Ports}}'" | grep '^mackie-treemapper-' | sed -E 's/.*:([0-9]+)->3001.*/\1/' | head -1)
    ssh -o BatchMode=yes -o ExitOnForwardFailure=yes -N -L "5444:127.0.0.1:$port" "$TREEMAPPER_HOST" & tunnel=$!
    trap 'kill $tunnel' EXIT; sleep 1.5
    node "$here/pages.mjs" http://localhost:5444 "${@:2}" ;;
  *) sed -n '2,7p' "$0"; exit 1 ;;
esac
