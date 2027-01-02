#!/bin/bash
# estados.sh ARBOL SALIDA — vuelca cada libro a JSON plano {id,today,key,state}
T=$1; O=$2; mkdir -p $O; W=$(mktemp -d); ln -s $T $W/src
d(){ L=$1; dir=$2; cor=$3; lib=$4; M=$W/$L; cp -r /home/user/z/$dir $M; cd $M; grep -rl "/home/user/work/src" . --include=*.ts --include=*.mjs --include=*.mts | xargs sed -i "s#/home/user/work/src#$T#g"
 sed -i "0,/^const \[, , inFile/s##writeFileSync(\"$O/$L.json\", JSON.stringify({ id: \"$L\", today: HOY, state: libro.fixture() })); process.exit(0);\n&#" $cor
 H=hook.mjs; [ -f $H ] || H=hook10.mjs
 LIBRO_JSON=${lib:+$M/$lib} FARO_SRC=$T FARO_RAIZ=file://$T/ node --no-warnings --experimental-strip-types --import ./$H $cor x y z $5 2>&1 | tail -3; }
d libro1 nuevas2 corredor10.ts libro-1.json; d libro2 nuevas2 corredor10.ts libro-2.json
d libro3 libro3-10perfiles-2026-12-30 corredor3.ts ""; d libro4 libro4-10perfiles-2026-12-31 corredor4.ts ""; d libro5 libro5-10perfiles-2026-12-31 corredor5.ts ""
d libro6 conversaciones-10perfiles-2026-12-31 corredor6.ts ""; d libro7A mezclado-10perfiles-2026-12-31 corredor7.ts "" A; d libro7B mezclado-10perfiles-2026-12-31 corredor7.ts "" B
d libro8 superficie-10perfiles-2026-12-31 corredor8.ts ""; d libro9 adversario-moneda-10perfiles-2026-12-31 corredor9.ts ""
