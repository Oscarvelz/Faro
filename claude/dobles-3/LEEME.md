# `dobles-3`: dos preguntas en una, cuando una la contesta una pieza nueva

Motor **1.3.1085**, libros sintéticos, sobre `../mayores`.

## Veredicto
**Pasa la puerta en los dos idiomas.**

| De 20 por idioma | español | inglés |
|---|---|---|
| Las dos mitades bien: motor · `../mayores` · **esto** | 2 · 7 · **17** | 1 · 3 · **14** |
| Una sola mitad: motor · **esto** | 16 · **3** | 17 · **6** |
| Falsos: motor · **esto** | 2 · **0** | 2 · **0** |
| Trampas que cambian, de 16 | **0** | **0** |

**Lo guardado:** no cambia ninguna de 14,104 filas ni de 6,224 turnos. En lo guardado no hay preguntas así.

## Qué hace
Usa el corte de `../dobles-2`, y a cada mitad la contesta todo lo propuesto. Solo entra si alguna mitad es de una pieza posterior a `../dobles-2`.

| Pregunta | Contesta |
|---|---|
| «¿cuánto gasté en octubre y cuánto es la mitad de lo que gasté en septiembre?» | En octubre de 2026 gastaste $2,288 (15 gastos). En septiembre de 2026 gastaste $1,511; la mitad son $755.50. |
| «¿cuándo y cuánto fue lo último que pagué de luz?» | Lo último en «Luz» fue el 8 de noviembre de 2026, hace 11 días: C$1,034. |
| «¿cuánto gasté en taxi en septiembre y cuánto en mi camioneta?» | En septiembre de 2026 gastaste C$439 en Taxi (3 gastos). No tengo nada anotado como «camioneta»… |

## Lo que salió mal
De 40, nueve se quedan en media respuesta, y ninguna de las nueve la contesta esta pieza:
- **En inglés, cuatro con otra persona o con quién:** «how much does my neighbor make and how much did I spend on beer in October?». `../dobles-2` da una mitad y de la otra dice «I can't answer the other part… from your book». Es honesto, pero mi juez pide que nombre a la persona. En español salen bien.
- **Dos, una por idioma, con «y cuánto en total»:** «¿cuánto gasto en taxi a la semana y cuánto en total?». No se parten.
- **«¿Cuánto fue lo último que pagué de cine y cuánto gasté en total en octubre?»:** `../dobles-2` le presta «en octubre» a la primera mitad, y deja de ser lo último.
- **«¿Hace cuánto no compro pan y cuánto gasté en pan en octubre?»** y «how much was the last thing I paid for movies and how much…»: contesta el motor, con lo del mes.

Las de «cuánto en total» y «hace cuánto no» ya las conocía por la sonda y estaban en el pronóstico.

## Por qué fiarse menos
Las mitades de este examen son de familias para las que hice piezas. Con mitades de otras, la pieza no entra.

## Lo que sigue
Que `../dobles-2` no le preste el período a «lo último».

## Rehacerlo
```
H="node --import ../lineas-2/hook.mjs --experimental-strip-types --no-warnings"
REPITE=1 $H corre.ts; CUENTA=1 $H corre.ts; VER=1 $H corre.ts; CHARLAS=1 $H corre.ts
for p in 0 1 2 3: FILAS=1 PARTE=$p TROZOS=<carpeta> $H corre.ts; FILAS=1 TROZOS=<carpeta> $H corre.ts
```
Lo propuesto, junto: `junto.ts` (`junto62`, `Charla62`), con `../lineas-2/hook.mjs`.
