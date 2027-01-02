#!/bin/bash
# correr.sh ARBOL SALIDA — las frases ciegas en los libros 1 y 2, cada uno con vista en córdobas y en dólares
T=$1; O=$2; mkdir -p $O; cp -r /home/user/z/nuevas $O/m; cd $O/m; sed -i "s#/home/user/work/src#$T#g" corredor10.ts hook10.mjs
python3 - $O <<'P'
import json,sys
O=sys.argv[1]; Q=json.load(open("/home/user/ciegas/preguntas.json"))
LB={"1":"/home/user/z/nuevas/libro-1.json","2":"/home/user/z/libro2-10perfiles-2026-12-30/libro-2.json"}
for b in "12":
  for d in ("NIO","USD"):
    B=json.load(open(LB[b])); B["display"]=d; json.dump(B,open(f"{O}/libro-{b}{d}.json","w"),ensure_ascii=False)
    json.dump([{"id":f"{i}","perfil":"c","lang":q["lang"],"turnos":[{"q":q["q"]}]} for i,q in enumerate(Q) if q["libro"]==b and q["display"]==d],open(f"{O}/h-{b}{d}.json","w"),ensure_ascii=False)
P
for x in 1NIO 1USD 2NIO 2USD; do LIBRO_JSON=$O/libro-$x.json node --no-warnings --experimental-strip-types --import ./hook10.mjs corredor10.ts $O/h-$x.json $O/s-$x.jsonl $O/v-$x.json > $O/log-$x.txt 2>&1 & done; wait; tail -qn1 $O/log-*.txt
