#!/bin/bash
# Corre las vetas que nacieron en la 1.3.1074, la 1.3.1075, la 1.3.1076 y la 1.3.1077 en este árbol (una copia) y las compara. bash nuevas.sh
N="node --import ../asesor-libro-nuevo/hook.mjs --experimental-strip-types --no-warnings"; export N; AQUI=$PWD
A="vuelta vuelta-2 vuelta-3 vuelta-4 vuelta-5 pague pague-2 conjunto5 huecos huecos-2 huecos-3 huecos-4 huecos-5 huecos-6 huecos-7 ciego llanas llanas-2 conjunto6 me-mandan"; B="ciego-2 frenos ciego-3 dias dias-2 otra-cosa tramos tramos-2 tramos-3"; C="ventana ventana-2 ventana-3 porvenir ciego-4 con-fecha dejar dejar-2 frenos-2 porvenir-2"; D="porvenir-3 ciego-5 frenos-3 cada-mes"
echo "$A $B $C $D" | tr ' ' '\n' | xargs -P 4 -I{} bash -c "cd $AQUI/../{} && $N corre.ts > /dev/null || echo '{}: FALLA'"
echo "# nacidas en la 1.3.1074"; VETAS="$A" ANTES=1.3.1074 $N nuevas.ts; echo "# nacidas en la 1.3.1075"; VETAS="$B" ANTES=1.3.1075 $N nuevas.ts; echo "# nacidas en la 1.3.1076"; VETAS="$C" ANTES=1.3.1076 $N nuevas.ts; echo "# nacidas en la 1.3.1077"; VETAS="$D" ANTES=1.3.1077 $N nuevas.ts
