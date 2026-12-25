#!/bin/bash
# SELLA · sella.sh <veta> <letra> "<qué>" archivos… (desde claude/). Con letra C sella la carpeta entera menos el propio sello.
v="$1"; l="$2"; q="$3"; shift 3; cd "$(dirname "$0")/../$v" || exit 1
{ echo "# Sello $l · $(date -u +%FT%TZ) · $q"; if [ "$l" = C ]; then find . -type f ! -name SELLO-C.txt | sort | xargs sha256sum; else sha256sum "$@"; fi; } > "SELLO-$l.txt"; head -1 "SELLO-$l.txt"
