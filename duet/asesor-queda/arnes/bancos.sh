#!/bin/bash
# bancos.sh ARBOL SALIDA — los bancos de construcción de la casa, 4 a la vez
cd $1; mkdir -p $2; rm -f $2/*.b
ls regla50-familias/banco-*.json | sed 's#.*/banco-##; s#.json##' | xargs -P4 -I{} sh -c "node --import ./tools/ts-hook.mjs --experimental-strip-types --no-warnings regla50-familias/corredor-familias.mjs {} > $2/{}.b 2>&1"
cat $2/*.b | wc -l
