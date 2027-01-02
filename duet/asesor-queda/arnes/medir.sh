#!/bin/bash
# medir.sh ARBOL SALIDA [libros...] — corre los libros existentes contra un árbol de Faro.
T=$1; O=$2; shift 2; LS=${@:-"1n 1v 2n 2 3 4 5 6 7A 7B 8 9"}
Z=/home/user/z
declare -A D=([1n]=nuevas [1v]=nuevas [2n]=nuevas2 [2]=libro2-10perfiles-2026-12-30 [3]=libro3-10perfiles-2026-12-30 [4]=libro4-10perfiles-2026-12-31 [5]=libro5-10perfiles-2026-12-31 [6]=conversaciones-10perfiles-2026-12-31 [7A]=mezclado-10perfiles-2026-12-31 [7B]=mezclado-10perfiles-2026-12-31 [8]=superficie-10perfiles-2026-12-31 [9]=adversario-moneda-10perfiles-2026-12-31)
mkdir -p $O/log; ln -sfn $T $O/src
N="node --experimental-strip-types --no-warnings"
uno(){ L=$1; W=$O/w-$L; rm -rf $W; cp -r $Z/${D[$L]} $W; cd $W
 grep -rl "/home/user/work/src" . --include=*.ts --include=*.mjs --include=*.mts | xargs sed -i "s#/home/user/work/src#$T#g"
 P="python3 -I"
 if [ -n "$TASA" ]; then sed -i 's#new Caja(libro.fixture()#new Caja(((l: any) => { l.settings.rateE4 = Math.round(l.settings.rateE4 * Number(process.env.TASA)); return l; })(libro.fixture())#' corredor*.ts; grep -q "process.env.TASA" corredor*.ts || { echo SIN TASA; exit 3; }; P="true"; fi
 case $L in
 1n) $N --import ./hook10.mjs corredor10.ts preguntas-10.json $W/sal.jsonl v.json && $P juez10.py preguntas-10.json sal.jsonl j0.json && $P revision.py j0.json jui.json;;
 1v) $N --import ./hook10.mjs corredor10.ts preguntas.json $W/sal.jsonl v.json && $P juez10.py preguntas.json sal.jsonl j0.json && $P revision.py j0.json jui.json;;
 2n) export LIBRO_JSON=$W/libro-2.json LIBRO=libro-2.json; $N --import ./hook10.mjs corredor10.ts preguntas-11.json $W/sal.jsonl v.json && $P juez11.py preguntas-11.json sal.jsonl j0.json && $P revision2.py preguntas-11.json j0.json a.json && $P revision2b.py a.json b.json && $P revision11.py b.json jui.json;;
 2) export LIBRO_JSON=$W/libro-2.json LIBRO=libro-2.json; $N --import ./hook.mjs corredor.ts preguntas-2.json $W/sal.jsonl v.json && $P juez2.py preguntas-2.json sal.jsonl j0.json && $P revision2.py preguntas-2.json j0.json j1.json && $P revision2b.py j1.json jui.json;;
 3) $N --import ./hook.mjs corredor3.ts preguntas-3.json sal.jsonl v.json && $P juez3.py preguntas-3.json sal.jsonl j0.json && $P revision3.py preguntas-3.json j0.json j1.json && $P revision3b.py preguntas-3.json j1.json jui.json;;
 4) $N --import ./hook.mjs corredor4.ts preguntas-4.json sal.jsonl v.json && $P juez4.py preguntas-4.json sal.jsonl j0.json && LIBRO=libro-4-hechos.json $P revision3.py preguntas-4.json j0.json j1.json && $P revision4b.py j1.json jui.json;;
 5) $N --import ./hook.mjs corredor5.ts preguntas-5.json salida-5.jsonl v.json && $P juez5.py preguntas-5.json salida-5.jsonl juicio-5.json && $P revision5.py && cp juicio-5-v2.json jui.json && cp salida-5.jsonl sal.jsonl;;
 6) $N --import ./hook.mjs corredor6.ts preguntas-6.json salida-6.jsonl v.json && $P juez6.py preguntas-6.json salida-6.jsonl juicio-6.json && $P revision6.py && cp juicio-6-v2.json jui.json && cp salida-6.jsonl sal.jsonl;;
 7?) M=${L#7}; $N --import ./hook.mjs corredor7.ts preguntas-7$M.json salida-7$M.jsonl v.json $M && LIBRO=libro-7$M-hechos.json $P juez6.py preguntas-7$M.json salida-7$M.jsonl juicio-7$M.json && cp juicio-7$M.json jui.json && cp salida-7$M.jsonl sal.jsonl;;
 8) $N --import ./hook.mjs corredor8.ts preguntas-8.json salida-8.jsonl v.json && $P juez8.py preguntas-8.json salida-8.jsonl juicio-8.json && $P revision8.py && cp juicio-8-v2.json jui.json && cp salida-8.jsonl sal.jsonl;;
 9) $N --import ./hook.mjs corredor9.ts preguntas-9.json salida-9.jsonl v.json && $P juez9.py preguntas-9.json salida-9.jsonl juicio-9.json && $P revision9.py && cp juicio-9-v2.json jui.json && cp salida-9.jsonl sal.jsonl;;
 esac
}
export -f uno; export O T N Z; 
for L in $LS; do ( uno $L > $O/log/$L.txt 2>&1; echo "$L fin $?" ) & while [ $(jobs -rp | wc -l) -ge 4 ]; do wait -n; done; done; wait
