# `cada-semana-2`: cuánto por semana y por quincena

Motor **1.3.1085**, libros sintéticos, sobre `../kilos-5`. Sustituye a `../cada-semana`, abandonada.

## Veredicto
**Pasa la puerta en los dos idiomas, y es casi un pleno: sospechoso.** Hay tres motivos para fiarse menos de este examen que de otros (abajo).

| De 20 por idioma | español | inglés |
|---|---|---|
| Bien: motor · `../kilos-5` · **esto** | 0 · 0 · **20** | 0 · 0 · **19** |
| Falsos: motor · **esto** | 5 · **0** | 5 · **0** |
| Trampas que cambian, de 22 | **0** | **0** |

**Lo guardado:** cambian 7 de 14,104 filas, de buena a buena y con la misma cifra. No cambia ninguno de 6,224 turnos.

## Qué hace
«¿Cuánto gasto en gasolina a la semana?» el motor lo entiende como «esta semana»: $933, o cero si esta semana no hubo. La pieza da la media, dice de qué sale y pone al lado lo que va de esta semana:

> En «Gasolina» gastas C$568.34 a la semana, en promedio: C$36,942 entre las 65 semanas de tu libro, con el primer mes y este a medias. Esta semana, desde el lunes, van C$933.

- **Sin período:** el promedio mensual de la ley 5, por 12 y entre 52. Es la cuenta que ya usa el motor, y da su misma cifra.
- **Con período** («por semana en septiembre»): lo del período entre sus días, por siete.
- **Quincena:** la mitad del mes. **«Every two weeks»:** dos semanas. No son lo mismo, y salen cifras distintas.

## Por qué fiarse menos
1. La pieza de `../cada-semana` **ya existía** cuando escribí las frases.
2. **El primer examen (sello E, `examen/`) no vale:** partía entre 64 semanas de calendario, y el motor lo hace entre 65. `examen-b/` (sello F) lleva las mismas frases con las claves corregidas. El primero no se corrió.
3. **Cuatro de las 44 trampas estaban en mi sonda.** Las cambié antes del sello B, pero ya las había visto pasar. Sin ellas quedan 40, y tampoco cambia ninguna.

## Lo que falla
- Calla con «how much comes in a week?».
- **«En febrero» cuando es el mes en curso** no se lee como período y sigue en el motor.

## No está probado
Libros con pocas semanas, donde partir entre 52/12 engaña más. Falta ronda ciega.

## Rehacerlo
```
H="node --import ../lineas-2/hook.mjs --experimental-strip-types --no-warnings"
REPITE=1 $H corre.ts; CUENTA=1 $H corre.ts; VER=1 $H corre.ts; CHARLAS=1 $H corre.ts
for p in 0 1 2 3: FILAS=1 PARTE=$p TROZOS=<carpeta> $H corre.ts; FILAS=1 TROZOS=<carpeta> $H corre.ts
```
Lo propuesto, junto: `junto.ts` (`junto54`, `Charla54`), con `../lineas-2/hook.mjs`.
