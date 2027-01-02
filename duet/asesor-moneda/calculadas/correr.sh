#!/bin/bash
# correr.sh ARBOL SALIDA — las frases selladas en los libros 1 y 2: vista C$ y $, con la tasa del libro (a), con otra tasa (b), y pasados a una sola moneda (u)
T=$1; O=$2; rm -rf $O; mkdir -p $O; cp -r /home/user/z/nuevas $O/m; cd $O/m; sed -i "s#/home/user/work/src#$T#g" corredor10.ts hook10.mjs
python3 /home/user/calc/arma.py $O > $O/arma.txt
for x in 1NIO 1USD 2NIO 2USD; do for t in a b u; do LIBRO_JSON=$O/l-$x$t.json node --no-warnings --experimental-strip-types --import ./hook10.mjs corredor10.ts $O/h.json $O/s-$x$t.jsonl $O/v-$x$t.json > $O/log-$x$t.txt 2>&1 & while [ $(jobs -rp | wc -l) -ge 4 ]; do wait -n; done; done; done; wait; tail -qn1 $O/log-*.txt | sort | uniq -c | head
