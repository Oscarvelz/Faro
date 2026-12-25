#!/bin/bash
# Corre las vetas que nacieron en la 1.3.1074 en este árbol (una copia) y las compara. TROZOS=<carpeta> bash nuevas.sh
N="node --import ../asesor-libro-nuevo/hook.mjs --experimental-strip-types --no-warnings"; export N; AQUI=$PWD
echo "vuelta vuelta-2 vuelta-3 vuelta-4 vuelta-5 pague pague-2 conjunto5 huecos huecos-2 huecos-3 huecos-4 huecos-5 huecos-6 huecos-7 ciego llanas llanas-2 conjunto6 me-mandan" | tr ' ' '\n' | xargs -P 4 -I{} bash -c "cd $AQUI/../{} && $N corre.ts > /dev/null || echo '{}: FALLA'"
$N nuevas.ts
