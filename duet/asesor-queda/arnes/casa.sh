#!/bin/bash
# casa.sh ARBOL SALIDA — la lista test:faro en 4 tandas
cd $1; mkdir -p $2; node -e "const s=require('./package.json').scripts['test:faro'];console.log(s.split(' ').filter(x=>x.endsWith('.test.ts')).join('\n'))" > $2/l; split -n r/4 $2/l $2/p.
for p in $2/p.*; do node --import ./tools/ts-hook.mjs --experimental-strip-types --no-warnings --test --test-reporter=tap $(cat $p) > $p.tap 2>&1 & done; wait
grep -hE "^\s*(not )?ok " $2/p.*.tap | sed -E 's/^\s*//; s/(ok) [0-9]+ - /\1 /; s/ # .*//' | sort > $2/r; grep -c "^ok" $2/r; grep -c "^not ok" $2/r
