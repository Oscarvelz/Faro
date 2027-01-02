#!/bin/bash
# vecinos.sh ARBOL_A ARBOL_B LIBRO SALIDA — todas las frases de los bancos de la casa en un libro; lista los textos que cambian
A=$1; B=$2; L=$3; O=$4; mkdir -p $O
python3 - $O <<'P'
import json,sys,glob
V=set(); H={"es":[],"en":[]}
for f in sorted(glob.glob("/home/user/work/mon/regla50-familias/banco-*.json")+glob.glob("/home/user/work/mon/regla50/banco-*.json")):
    d=json.load(open(f))
    for x in d if isinstance(d,list) else []:
        for l in ("es","en"):
            q=x.get(l)
            if isinstance(q,str) and (l,q) not in V: V.add((l,q)); H[l].append({"id":f"{l}{len(V)}","perfil":"b","lang":l,"turnos":[{"q":q}]})
for l in H: json.dump(H[l],open(f"{sys.argv[1]}/h-{l}.json","w"),ensure_ascii=False)
print({l:len(h) for l,h in H.items()})
P
for t in A B; do T=${!t}; M=$O/m$t; rm -rf $M; mkdir $M; cp /home/user/z/nuevas2/{corredor10.ts,hook10.mjs,libro.mjs,libro-1.json,libro-2.json} $M; sed -i "s#/home/user/work/src#$T#g" $M/*.ts $M/*.mjs
for l in es en; do (cd $M; LIBRO_JSON=$M/libro-$L.json FARO_RAIZ=file://$T/ node --no-warnings --experimental-strip-types --import ./hook10.mjs corredor10.ts $O/h-$l.json $O/s$t-$l.jsonl v-$l.json >log-$l 2>&1) & done; done; wait
python3 - $O <<'P'
import json,sys
O=sys.argv[1]; n=0
for l in("es","en"):
  for a,b in zip(open(f"{O}/sA-{l}.jsonl"),open(f"{O}/sB-{l}.jsonl")):
    a,b=json.loads(a),json.loads(b)
    if (a.get('v'),a['via'],a.get('fam'))!=(b.get('v'),b['via'],b.get('fam')): n+=1; print(l,a['q'],'\n   -',a['via'],a.get('fam'),(a.get('v')or'')[:130],'\n   +',b['via'],b.get('fam'),(b.get('v')or'')[:130])
print(n)
P
