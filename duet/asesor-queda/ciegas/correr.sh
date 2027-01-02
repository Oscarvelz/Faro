#!/bin/bash
# correr.sh ARBOL SALIDA — las frases selladas en los libros 1 (córdobas, noviembre) y 2 (dólares, diciembre). Z = carpeta del zip del libro 2 con personas nuevas.
T=$1; O=$2; Z=${Z:-/home/user/z/nuevas2}; D=$(cd $(dirname $0); pwd); rm -rf $O; mkdir -p $O; cp $Z/{corredor10.ts,hook10.mjs,libro.mjs,libro-1.json,libro-2.json} $O; cd $O; sed -i "s#/home/user/work/src#$T#g" *.ts *.mjs
python3 - $D <<'P'
import json,sys; sys.path.insert(0,sys.argv[1]); sys.dont_write_bytecode=True
from frases import QUEDA,VECINAS
M={"1":("noviembre","november","octubre","october"),"2":("diciembre","december","noviembre","november")}
for l,(mes,month,mesp,monthp) in M.items():
    json.dump([{"id":f"{l}{t[0]}{i}-{a}","tipo":t,"perfil":"c","lang":"en" if a=="en" else "es","turnos":[{"q":q.format(mes=mes,month=month,mesp=mesp,monthp=monthp)}]} for t,F in (("queda",QUEDA),("vecina",VECINAS)) for a,qs in F.items() for i,q in enumerate(qs)],open(f"h-{l}.json","w"),ensure_ascii=False)
P
for l in 1 2; do LIBRO_JSON=$O/libro-$l.json FARO_RAIZ=file://$T/ node --no-warnings --experimental-strip-types --import ./hook10.mjs corredor10.ts h-$l.json s-$l.jsonl v-$l.json > log-$l 2>&1 & done; wait; tail -qn1 log-*
