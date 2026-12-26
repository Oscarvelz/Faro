# `mayores`: los N gastos más grandes, el segundo, y los de más de una cifra

Motor **1.3.1085**, libros sintéticos, sobre `../menos-eso`.

## Veredicto
**El español pasa la puerta. El inglés no, por un falso que ya daba el motor.**

| De 22 por idioma | español | inglés |
|---|---|---|
| Bien: motor · `../menos-eso` · **esto** | 0 · 0 · **20** | 1 · 1 · **20** |
| **Falsos:** motor · **esto** | 9 · **0** | 7 · **1** |
| Da uno solo donde se piden varios: motor · **esto** | 7 · **1** | 7 · **1** |
| Trampas que cambian, de 22 | **0** | **0** |

**Lo guardado:** cambian 4 de 14,104 filas, las cuatro a mejor, y ninguno de 6,224 turnos.

## Qué hace

| Pregunta | Motor | Con esto |
|---|---|---|
| «¿cuáles fueron mis 3 gastos más grandes de octubre?» | uno, o una suma | los tres, con cifra y fecha, y cuánto suman |
| «¿cuál fue el segundo gasto más grande de octubre?» | la segunda categoría, u otra cosa | En octubre de 2026, tu segundo gasto más grande es «Gasolina», C$1,069, el 17 de octubre. El primero es «Alquiler»… |
| «¿cuántos gastos de más de 100 tuve en octubre?» | todos los del mes | En octubre de 2026 hay 12 gastos de más de $100, de 15: suman $2,153. Los cinco mayores: … |
| «¿en qué tres cosas gasto más?» | una y la siguiente | Este mes, hasta hoy, las 3 categorías en las que más gastas: … |

## Lo que salió mal
- **«What's the second most expensive payment this month?»**: la pieza no entiende «what's» y calla; con «what is» contesta bien. El motor contesta el primero.
- **«¿Cuáles han sido mis 5 mayores gastos?»** y «what have been my 5 biggest…?»: no entiende «han sido» ni «have been». El motor da uno solo.
- **«¿Cuáles son las 2 categorías en las que más gasto?»**, en un libro con dos categorías «Transporte»: calla por la ley 16. El motor las junta y nombra dos, y mi juez lo cuenta como que falta una; la respuesta es defendible.
- **Mi primera versión estropeaba dos filas:** a «what was my biggest income in August?» daba cinco. Lo corregí antes del sello B y repetí la medida entera.

## Sin probar
- Empates en la cifra: la pieza los avisa, pero ningún libro del examen los trae.
- Ninguna de las 22 trae moneda ajena; con «de más de 50 dólares» calla.

## Lo que sigue
«What's», «han sido» y «have been», en una versión 2, con otras formas de la misma pregunta.

## Rehacerlo
```
H="node --import ../lineas-2/hook.mjs --experimental-strip-types --no-warnings"
REPITE=1 $H corre.ts; CUENTA=1 $H corre.ts; VER=1 $H corre.ts; CHARLAS=1 $H corre.ts
for p in 0 1 2 3: FILAS=1 PARTE=$p TROZOS=<carpeta> $H corre.ts; FILAS=1 TROZOS=<carpeta> $H corre.ts
```
Lo propuesto, junto: `junto.ts` (`junto61`, `Charla61`), con `../lineas-2/hook.mjs`.
