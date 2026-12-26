# `dejar-2`: cuánto se ahorra al dejar un pago mensual, con la media del libro nombrada

Motor **1.3.1076**, libros y frases sintéticos. No certifico mi trabajo: la casa reproduce y adjudica.

## Veredicto
**Pasa su puerta en los dos idiomas** y **sustituye a `../dejar`**. Lo propuesto junto pasa a ser **`./junto.ts`** (`junto22`, `Charla22`).

| De 16 por idioma | español | | inglés | |
|---|---|---|---|---|
| | bien | falso | bien | falso |
| Motor solo | 0 | 12 | 0 | 12 |
| Todo lo mío junto (`../dejar/junto.ts`) | 0 | 7 | 0 | 9 |
| **Con `dejar-2`** | **16** | 0 | **11** | 3 |

- Los 3 falsos en inglés son del motor, en frases que la pieza no toca.
- **El 0 de `../dejar` es por el juez**: aquí se exige la media del libro, que `../dejar` no nombra. No es que diera mal lo que se paga.
- **Pleno en español: sospechoso.** Es la misma mano la que escribe frases y pieza.
- De las 10 que no deben cambiar, 0 cambios por idioma.

## Qué contesta (libro de prueba `K1`)
«Si dejas «Internet», te ahorras $32 al mes: $384 en un año. Cuento con lo que pagas hoy: en tu libro van $192 en 6 pagos, desde agosto de 2026, y por eso la media de los 15 meses del libro es otra, $12.80 al mes.»

## Lo que salió mal
- Nace para corregir `../dejar`, que prometía nombrar la media y no lo hacía. Ahora una prueba saca la media de los hechos y la compara.
- «paid» quedó en la lista sellada de palabras que la hacen callar: pierde «if I no longer paid…» y «if we never paid…».
- No lee «a whole year», y le falta «am» en el vocabulario («how much am I charged…»).

## Lo guardado
Respecto a `../dejar`, de 14,104 filas cambian 2, ninguna a peor según las leí yo. De 6,224 turnos, 0.

## Para la casa
Sigue abierta la pregunta 13: ¿lo que se ahorra es lo que se paga hoy o la media del libro? La pieza da la primera como principal y nombra la segunda.

## Lo que no hace
Solo pagos mensuales programados. No sabe si cancelar cuesta algo, y no lo dice.

## Pronóstico contra resultado
Dije 13 y 11; salió 16 y 11. Motor, 0 y 0: igual.

```
$N corre.ts; CUENTA=1 $N corre.ts; REPITE=1 $N corre.ts; CHARLAS=1 REPITE=1 $N corre.ts
for p in 0 1 2 3; do FILAS=1 PARTE=$p TROZOS=<carpeta> $N corre.ts & done; wait; FILAS=1 REPITE=1 TROZOS=<carpeta> $N corre.ts
```
