# una.sh ARBOL SALIDA: las preguntas de los libros 1 y 2 sobre esos libros pasados a una sola moneda (la de su pantalla)
T=$1; O=$2; rm -rf $O; mkdir -p $O; cp -r /home/user/z/nuevas $O/m; cd $O/m; sed -i "s#/home/user/work/src#$T#g" corredor10.ts hook10.mjs
U=/home/user/run/kd
LIBRO_JSON=$U/l-1NIOu.json node --no-warnings --experimental-strip-types --import ./hook10.mjs corredor10.ts /home/user/z/nuevas/preguntas-10.json $O/1.jsonl $O/v1.json > $O/log1 2>&1 &
LIBRO_JSON=$U/l-2USDu.json node --no-warnings --experimental-strip-types --import ./hook10.mjs corredor10.ts /home/user/z/libro2-10perfiles-2026-12-30/preguntas-2.json $O/2.jsonl $O/v2.json > $O/log2 2>&1 &
wait; tail -qn1 $O/log1 $O/log2
