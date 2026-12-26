#!/bin/bash
# Corre las vetas que nacieron en la 1.3.1074 y en la 1.3.1075 en este árbol (una copia) y las compara. bash nuevas.sh
N="node --import ../asesor-libro-nuevo/hook.mjs --experimental-strip-types --no-warnings"; export N; AQUI=$PWD
A="vuelta vuelta-2 vuelta-3 vuelta-4 vuelta-5 pague pague-2 conjunto5 huecos huecos-2 huecos-3 huecos-4 huecos-5 huecos-6 huecos-7 ciego llanas llanas-2 conjunto6 me-mandan"; B="ciego-2 frenos ciego-3 dias dias-2 otra-cosa tramos tramos-2 tramos-3"
echo "$A $B" | tr ' ' '\n' | xargs -P 4 -I{} bash -c "cd $AQUI/../{} && $N corre.ts > /dev/null || echo '{}: FALLA'"
echo "# nacidas en la 1.3.1074"; VETAS="$A" ANTES=1.3.1074 $N nuevas.ts; echo "# nacidas en la 1.3.1075"; VETAS="$B" ANTES=1.3.1075 $N nuevas.ts
