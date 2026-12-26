# `lo-mio`: lo gastado en mi carro, y hace cuánto no compro café

Motor **1.3.1085**, libros sintéticos, sobre `../ritmo`.

## Veredicto
**No pasa su puerta: cambia 1 trampa por idioma, y la regla decía ninguna. Los dos cambios son a mejor. Lo demás es un pleno, 22 y 22 de 22: sospechoso.**

| De 22 por idioma | español | inglés |
|---|---|---|
| Bien: motor · `../ritmo` · **esto** | 0 · 0 · **22** | 2 · 2 · **22** |
| Falsos: motor · **esto** | 7 · **0** | 3 · **0** |
| Contesta otra pregunta: motor · **esto** | 9 · **0** | 5 · **0** |
| Trampas que cambian, de 22 | **1** | **1** |

**Las dos trampas** son «¿cuánto gasté en mis medicinas?» y «how much did I spend on my medicine?». Las puse creyendo que el libro tenía medicinas. No las tiene: el motor daba todo lo del mes, y la pieza dice que no hay nada con ese nombre. El error es de mi examen. La puerta estaba escrita, y no la cambio.

**Lo guardado:** cambian 2 de 14,104 filas, las dos a mejor. No cambia ninguno de 6,224 turnos.

## Qué hace
Con «el carro», el motor dice bien que no tiene nada con ese nombre. **Con «mi carro», da todo lo gastado en el mes.**

- **«En mi X»,** si el libro no nombra X: se pregunta al motor sin el «mi». Si aun así da el total, la pieza calla.
- **«¿Hace cuánto no compro X?»** se contesta con la última vez de X:

> Lo último en «Gimnasio» fue el 16 de noviembre de 2026, hace 3 días: $87.

## Lo que se arregló por el camino
«¿Desde cuándo **pago** Vidora?» pide la primera vez, y la pieza daba la última. Lo enseñó una fila guardada, antes del sello B. Ahora calla en presente y sin «no». La medida se repitió entera.

## Lo que no hace
- «How long has it been since I bought clothes?» falló en `../ciego-11`, que se corrió con lo propuesto hasta `../con-quien`. No se ha vuelto a correr con esta pieza.
- Personas y mascotas son de `../con-quien`.

## Rehacerlo
```
H="node --import ../lineas-2/hook.mjs --experimental-strip-types --no-warnings"
REPITE=1 $H corre.ts; CUENTA=1 $H corre.ts; VER=1 $H corre.ts; CHARLAS=1 $H corre.ts
for p in 0 1 2 3: FILAS=1 PARTE=$p TROZOS=<carpeta> $H corre.ts; FILAS=1 TROZOS=<carpeta> $H corre.ts
```
Lo propuesto, junto: `junto.ts` (`junto59`, `Charla59`), con `../lineas-2/hook.mjs`.
