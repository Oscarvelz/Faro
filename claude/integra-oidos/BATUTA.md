# Batuta para Muse · sustituye a la de `lista-limpia-2`

## Una corrección
El encargo dice que cada oído «solo habla cuando todo lo demás calla». **Es cierto para el de `oido-4`, no para el de `oido-chico-2`:** ese habla antes que el motor, solo en cuatro familias (pagado, exportar, disponible y ahorro a futuro). Si se pone al final, casi todo lo que acierta se pierde, porque el motor ya habrá contestado otra cosa.

## Reproducir, desde un clon limpio
En `dos-oidos-2`, con `H="node --import ./hook.mjs --import ./oidos.mjs --experimental-strip-types --no-warnings"`. `corre.ts` no pisa lo que ya hay: dale otro `SAL`.

| Corrida | Variables |
|---|---|
| mudos | `LLANA=1 OIDO2=mudo OIDO3=mudo FRENO=0 VIGIA=0` |
| solo2 / solo4 | `OIDO3=mudo VIGIA=0` / `OIDO2=mudo VIGIA=0` |
| sinfreno | `FRENO=0 VIGIA=0` |
| ambos | `VIGIA=0` |
| todo | ninguna |

`EX=examen/examen.jsonl SAL=corrida/x-ambos.jsonl VIGIA=0 $H corre.ts`, y las cuentas con `EX=examen/examen.jsonl P=n $H cuenta.ts`.

## Meterlo en la app
1. En `claude/integra-oidos`: `node prepara.mjs <árbol de la app>`. Comprueba los sha256 y escribe seis archivos nuevos. No pisa ninguno.
2. En el árbol: `git apply <rama>/claude/integra-oidos/cambios-app.patch`. Está hecho contra `45a3cb0b`, 1.3.1134.
3. Lo de siempre de la casa: versión, notas y publicación.

| Archivo de la app | Qué cambia |
|---|---|
| `src/components/faro/ask-box.tsx` | la llamada al banco pasa por `conOidos`. No toca los seguimientos ni las fichas elegidas |
| `src/lib/faro/cabezas-carga.ts` | dos filas más en la lista que ya carga las otras cabezas |
| `build.sh` | las dos carpetas quedan fuera de la descarga inicial, como las otras cabezas. **Sin esto, cada instalación bajaría 9 MB de golpe** |

No se tocan `ask.ts`, `ask2.ts` ni ninguna pieza del motor. Sin sus pesos, los oídos callan y la app contesta como hoy. Para apagarlos, basta quitar las dos filas de `cabezas-carga.ts`.

## Cuidado
- `examen` de `dos-oidos` y de `dos-oidos-2` están corridos: no juzgan nada nuevo.
- `ciego-15` sigue sellado y sin correr. Se leyó solo para quitar de mis exámenes las frases que coincidían. `fijos` sigue abierto.
- El vigía viaja dentro del módulo, apagado. No lo enciendas: no pasó.
- Los pesos viejos con wordfreq no se sirven. `prepara.mjs` solo acepta los limpios.
