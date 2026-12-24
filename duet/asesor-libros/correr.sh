#!/bin/sh
# correr.sh <n_libro> : corre las preguntas del libro n por el motor de esta rama y las juzga.
# Desde la raíz del repo. Escrito por Claude el 2026-12-24.
set -e
N=$1; D=duet/asesor-libros
LIBRO=$PWD/$D/libro.mjs LIBRO_JSON=$PWD/$D/libro-$N.json FARO_SRC=$PWD \
  node --import ./tools/ts-hook.mjs --experimental-strip-types $D/motor.mjs $D/preguntas-libro-$N.json $D/resultados/salida-libro-$N.jsonl
python3 $D/juez.py $D/preguntas-libro-$N.json $D/resultados/salida-libro-$N.jsonl $D/resultados/juicio-libro-$N.json $D/resultados/tablas-libro-$N.md $D/libro-$N.json $D/ajustes-aviso.json
