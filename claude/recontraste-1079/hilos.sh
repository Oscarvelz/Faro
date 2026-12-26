#!/bin/bash
# Las corridas de ../monto-hilo a ../monto-hilo-8 en este árbol, contra la 1.3.1074. bash hilos.sh
N="node --import ../asesor-libro-nuevo/hook.mjs --experimental-strip-types --no-warnings"; export N; cd "$(dirname "$0")/.."; V=$(sed -n 's/.*FARO_VERSION = "\(.*\)".*/\1/p' ../src/lib/faro/build-version.ts)
for f in monto-hilo*/corrida/*-1.3.1074.jsonl; do d=${f%%/*}; x=$(basename "$f" -1.3.1074.jsonl); echo "$d $x"; done | xargs -P 4 -L 1 bash -c 'cd $0 && EX=$1 $N corre.ts > /dev/null || echo "$0 $1 FALLA"'
for f in monto-hilo*/corrida/*-1.3.1074.jsonl; do d=${f%%/*}; x=$(basename "$f" -1.3.1074.jsonl); g="$d/corrida/$x-$V.jsonl"; if [ ! -f "$g" ]; then echo "$d $x SIN CORRIDA"; elif cmp -s "$f" "$g"; then echo "$d $x igual $(wc -l < "$g")"; else echo "$d $x DISTINTA $(wc -l < "$g")"; fi; done
