#!/bin/bash
# di.sh ARBOL LIBRO(1|2) < frases (prefijo "en:" para app en inglés) — qué contesta cada frase
T=$1; B=$2; M=$(mktemp -d /home/user/o/diXXXX); cp /home/user/z/nuevas2/{corredor10.ts,hook10.mjs,libro.mjs,libro-1.json,libro-2.json} $M; cd $M; sed -i "s#/home/user/work/src#$T#g" corredor10.ts hook10.mjs
python3 -c "
import sys,json
json.dump([{'id':str(i),'perfil':'x','lang':'en' if q.startswith('en:') else 'es','turnos':[{'q':t.strip()} for t in q.replace('en:','').strip().split('>>')]} for i,q in enumerate(l for l in sys.stdin if l.strip())],open('h.json','w'))"
LIBRO_JSON=$M/libro-$B.json FARO_SRC=$T FARO_RAIZ=file://$T/ node --no-warnings --experimental-strip-types --import ./hook10.mjs corredor10.ts h.json s.jsonl v.json >log 2>&1 || tail -5 log
python3 -c "
import json
for l in open('s.jsonl'):
  o=json.loads(l); print(f\"{o['q']}  ⇒ [{o['via'][:4]}·{o.get('fam')}] {(o.get('v') or o.get('q2') or '')[:int('${3:-170}')]}\")"
