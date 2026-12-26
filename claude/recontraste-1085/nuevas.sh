#!/bin/bash
# Corre las vetas nacidas desde la 1.3.1074 en este árbol (una copia) y las compara, fila a fila, con la versión anterior. bash nuevas.sh
N="node --import ../asesor-libro-nuevo/hook.mjs --experimental-strip-types --no-warnings"; export N; AQUI=$PWD
A="vuelta vuelta-2 vuelta-3 vuelta-4 vuelta-5 pague pague-2 conjunto5 huecos huecos-2 huecos-3 huecos-4 huecos-5 huecos-6 huecos-7 ciego llanas llanas-2 conjunto6 me-mandan"; B="ciego-2 frenos ciego-3 dias dias-2 otra-cosa tramos tramos-2 tramos-3"; C="ventana ventana-2 ventana-3 porvenir ciego-4 con-fecha dejar dejar-2 frenos-2 porvenir-2"; D="porvenir-3 ciego-5 frenos-3 cada-mes"; E="entera parte ciego-6 frenos-4 primera cuando cuando-2 ciego-7 frenos-5 cuando-hilo en-que en-que-2"; F="en-que-3 suelto suelto-2 suelto-3 entro entro-2"
T="$A $B $C $D $E $F"; echo "$T" | tr ' ' '\n' | xargs -P 4 -I{} bash -c "cd $AQUI/../{} && $N corre.ts > /dev/null || echo '{}: FALLA'"
G="lineas-3 kilos kilos-2 ciego-8 kilos-3 ciego-9"; for v in $G; do (cd $AQUI/../$v; node --import ../lineas-2/hook.mjs --experimental-strip-types --no-warnings corre.ts > /dev/null || echo "$v: FALLA"); done
VETAS="$T $G" ANTES=1.3.1084 $N nuevas.ts
