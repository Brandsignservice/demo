#!/usr/bin/env bash
# Usage: scripts/art-fetch.sh <name> <result-url> [<name> <url> ...]   — pulls generated originals into art/raw/
set -u
cd "$(dirname "$0")/.."
mkdir -p art/raw
while [ $# -ge 2 ]; do
  name="$1"; url="$2"; shift 2
  for i in 1 2 3; do
    code=$(curl -sS -m 180 -o "art/raw/$name.png" -w "%{http_code}" "$url" 2>/dev/null)
    [ "$code" = "200" ] && [ -s "art/raw/$name.png" ] && break
    sleep 4
  done
  echo "$name $code $(stat -c %s "art/raw/$name.png" 2>/dev/null)"
  printf "%s\t%s\n" "$name" "$url" >> art/sources.tsv
done
