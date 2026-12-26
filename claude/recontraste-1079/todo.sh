# TODO contra la versión de este árbol. En una COPIA (escribe corridas): cp -r claude/. <árbol de la versión>/claude/ y, allí, desde recontraste-1079: TROZOS=<carpeta> bash todo.sh
# Compara cada corrida nueva con la última guardada de cada carpeta. Diez minutos con cuatro núcleos. Sin borrar nada.
N="node --import ../asesor-libro-nuevo/hook.mjs --experimental-strip-types --no-warnings"; export N TROZOS="${TROZOS:?falta TROZOS}" PARTES=16; AQUI=$PWD; V=$($N -e 'import("@/lib/faro/build-version.ts").then((m)=>console.log(m.FARO_VERSION))' 2>/dev/null || grep -oE '1\.3\.[0-9]+' ../../src/lib/faro/build-version.ts | head -1); echo "# motor $V"
dice() { [ "$2" = "$3" ] && echo "$1: igual ($4 filas)" || echo "$1: DISTINTA ($4 filas)"; }
gz() { zcat "$1" | sha256sum | cut -c1-64; }; en() { cd "$AQUI/../$1"; }
en recontraste-1072 && bash todo.sh | grep -vE "^#"
en conjunto3 && seq 0 15 | xargs -P 4 -I{} env PARTE={} $N corre.ts && JUNTA=1 $N corre.ts >/dev/null && dice conjunto3 "$(gz corrida/$V.jsonl.gz)" "$(gz corrida/1.3.1078.jsonl.gz)" "$(zcat corrida/$V.jsonl.gz | wc -l)"
en espanol-3 && for q in examen segunda primera ajenas; do export QUE=$q; seq 0 15 | xargs -P 4 -I{} env PARTE={} $N corre.ts; REPITE=1 $N corre.ts; done; unset QUE
en hilo-3 && for q in nuevo repaso; do export EX=$q; seq 0 15 | xargs -P 4 -I{} env PARTE={} $N viejos.ts; JUNTA=1 $N viejos.ts >/dev/null; dice "hilo-3 $q" "$(gz corrida/$V-${q}2.jsonl.gz)" "$(gz ../recontraste-1075/corrida/1.3.1075-${q}2.jsonl.gz)" "$(zcat corrida/$V-${q}2.jsonl.gz | wc -l)"; done; for x in a b; do for p in 1 2; do EX=$x PIEZA=$p $N corre.ts >/dev/null; dice "hilo-3 $x$p" "$(gz corrida/$V-$x$p.jsonl.gz)" "$(gz ../recontraste-1075/corrida/1.3.1075-$x$p.jsonl.gz)" "$(zcat corrida/$V-$x$p.jsonl.gz | wc -l)"; done; done; unset EX
en dictado && $N corre.ts >/dev/null; dice dictado "$(sha256sum < corrida/$V.jsonl)" "$(sha256sum < corrida/1.3.1073.jsonl)" "$(wc -l < corrida/$V.jsonl)"
en monto-4 && for x in examen primera segunda tercera; do EX=$x $N corre.ts >/dev/null; dice "monto-4 $x" "$(sha256sum < corrida/$x-$V.jsonl)" "$(sha256sum < corrida/$x-1.3.1074.jsonl)" "$(wc -l < corrida/$x-$V.jsonl)"; done
