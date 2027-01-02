#!/bin/bash
# descubre.sh ARBOL SALIDA — las frases de los bancos de la casa sobre los libros 1 (C$) y 2 ($), con dos tasas: halla toda puerta que convierte
T=$1; O=$2; mkdir -p $O; rm -rf $O/m; cp -r /home/user/z/nuevas $O/m; cd $O/m; sed -i "s#/home/user/work/src#$T#g" corredor10.ts hook10.mjs
python3 - $O <<'P'
import json,sys,glob
O=sys.argv[1]; LB={"1":"/home/user/z/nuevas/libro-1.json","2":"/home/user/z/libro2-10perfiles-2026-12-30/libro-2.json"}
V=set(); H={"es":[],"en":[]}
for f in sorted(glob.glob("/home/claude/faro/regla50-familias/banco-*.json")+glob.glob("/home/claude/faro/regla50/banco-*.json")):
    d=json.load(open(f))
    for x in d if isinstance(d,list) else []:
        for l in ("es","en"):
            q=x.get(l)
            if isinstance(q,str) and (l,q) not in V: V.add((l,q)); H[l].append({"id":f"{l}{len(V)}","perfil":"b","lang":l,"turnos":[{"q":q}]})
for l in H: json.dump(H[l],open(f"{O}/h-{l}.json","w"),ensure_ascii=False)
print({l:len(h) for l,h in H.items()})
for b in "12":
    for t,k in (("a",1),("b",1.13)):
        B=json.load(open(LB[b])); B["rateE4"]=round(B["rateE4"]*k); json.dump(B,open(f"{O}/l{b}{t}.json","w"),ensure_ascii=False)
P
for b in 1 2; do for t in a b; do for l in es en; do LIBRO_JSON=$O/l$b$t.json node --no-warnings --experimental-strip-types --import ./hook10.mjs corredor10.ts $O/h-$l.json $O/s-$b$t$l.jsonl $O/v.json > $O/log-$b$t$l 2>&1 & while [ $(jobs -rp | wc -l) -ge 4 ]; do wait -n; done; done; done; done; wait; tail -qn1 $O/log-*
for x in 1es 1en 2es 2en; do mkdir -p $O/a/w-$x $O/b/w-$x; ln -sf $O/s-${x:0:1}a${x:1}.jsonl $O/a/w-$x/sal.jsonl; ln -sf $O/s-${x:0:1}b${x:1}.jsonl $O/b/w-$x/sal.jsonl; done
