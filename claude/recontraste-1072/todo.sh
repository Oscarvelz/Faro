#!/bin/bash
# TODO · recontrasta el conjunto en el árbol donde está esta carpeta, contra lo guardado de la versión anterior. Uso: TROZOS=<carpeta> bash todo.sh   (unos tres minutos con cuatro núcleos)
# Sale una línea por medida, con el sha256 de lo que dio esta versión y «igual» o «DISTINTA». Para la próxima versión vale tal cual, o cambiando ANTES.
cd "$(dirname "$0")/.." || exit 1; R="node --import ../asesor-libro-nuevo/hook.mjs --experimental-strip-types --no-warnings"; export TROZOS="${TROZOS:?}" ANTES="${ANTES:-1.3.1071}"; V=$(sed -n 's/.*FARO_VERSION = "\(.*\)".*/\1/p' ../src/lib/faro/build-version.ts); echo "# motor $V contra $ANTES"; mal=0
(cd conjunto2; seq 0 15 | xargs -P 4 -I{} bash -c "PARTES=16 PARTE={} $R corre.ts" > /dev/null; cd ../recontraste-1071; PARTES=16 $R compara.ts) || mal=1
uno() { if cmp -s "$2" "$3"; then q=igual; else q=DISTINTA; mal=1; fi; echo "$(sha256sum < "$2" | cut -c1-64) $1 $(wc -l < "$2") $q"; }
(cd especimenes-2; $R especimenes.ts | tail -n +2 | grep .) > "$TROZOS/esp"; tail -n +2 recontraste-1071/especimenes.txt | grep . > "$TROZOS/esp0"; uno especimenes "$TROZOS/esp" "$TROZOS/esp0"
(cd ley-ocho; $R ley-ocho.ts | grep -v "$V" | grep .) > "$TROZOS/l8"; grep -v "$ANTES" ley-ocho/salida-$ANTES.txt | grep . > "$TROZOS/l80"; uno ley-ocho "$TROZOS/l8" "$TROZOS/l80"
for x in "metas-6 examen" "metas-6 ajenas" "veto-historia-2 examen" "oido-chico-2 oido-chico-2" "oido-chico-2 candidatas-2" "oido-chico-2 veto-historia-2" "oido-chico-2 oido-chico" "oido-chico-2 ajenas"; do set -- $x; s=$1/corrida/$V-$2.jsonl; for p in 0 1 2 3; do (cd $1; QUE=$2 PARTES=4 PARTE=$p $R corre.ts) & done; wait; rm -f "$s"; (cd $1; QUE=$2 PARTES=4 JUNTA=1 $R corre.ts); uno "$1/$2" "$s" "$1/corrida/$ANTES-$2.jsonl"; [ "$V" = "$ANTES" ] || rm -f "$s"; done
exit $mal
