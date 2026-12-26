# `quien-paga`: de dónde sale lo que entra

Motor **1.3.1085**, libros sintéticos, sobre `../mayores-2`.

## Veredicto
**Gana de largo en los dos idiomas, pero no cumple la letra de la puerta,** que pedía 0 falsos: quedan 1 y 2.

| De 24 por idioma | español | inglés |
|---|---|---|
| Bien: motor · `../mayores-2` · **esto** | 3 · 6 · **21** | 1 · 5 · **19** |
| Falsos: motor · `../mayores-2` · **esto** | 12 · 9 · **1** | 12 · 11 · **2** |
| Trampas que cambian, de 22 | **0** | **0** |

**Los tres falsos, uno a uno:**
- «¿Cuánto me entró fijo en enero?» y «how much fixed income came in in January?»: la pieza no las coge y el motor da todo lo que entró. Ya pasaba antes.
- «How much guaranteed income do I have?» → «there is no income recorded as fixed: the C$298,156 that came in is recorded as variable». **Es cierto y es lo pedido: se equivoca mi juez,** que en inglés no conoce «there is no». Está sellado y no lo cambio; la cuenta queda como sale. Leído a mano serían 20 bien y 1 falso.

**Lo guardado:** cambian 6 de 14,104 filas, todas «¿quién me paga más?», que antes callaba, y 0 de 6,224 turnos.

## Qué hace
| Pregunta | Motor | Con esto |
|---|---|---|
| «¿de dónde sale mi dinero?» | calla | Cada ingreso, con su suma y su parte. |
| «¿cuántas veces me han pagado este año?» | — | 12 veces, y suman $2,516. «Propinas» 8 veces y «Clases» 4. |
| «¿cuánto gané trabajando en enero?» | todo junto | $1,698 sin contar remesas; aparte, $174 en remesas. |
| «¿dependo de un solo ingreso?» | — | Cuántas fuentes hay y cuánto pesa cada una. |
| «¿cuánto es mi ingreso fijo al mes?» | — | El promedio de lo anotado como fijo; si no hay, lo dice. |

## Lo que hay que saber
- **«¿Quién me paga más?» se contesta con el nombre del ingreso,** avisando de que el libro no guarda quién paga (pregunta aparcada 25).
- **«¿Qué trabajo me deja más?» no se toca:** `../ranking` ya contesta, con lo de este mes. El nombre es el bueno en las tres del examen, pero la cifra es de otro tiempo que la que da esta pieza: a la misma duda, dos alcances.
- «¿Quién me pagó?», sin «más», se queda como estaba.
- En español «seguro» no se lee como fijo; en inglés «guaranteed», sí.

## Lo que salió mal
- **Las filas se midieron tres veces.** La primera vez la pieza pasaba por encima de lo que ya contestaban bien `../ranking` y `../frecuencia`: 11 filas de «bien» a «otra pregunta». El primer arreglo no servía: no miraba cuando esas piezas devuelven una pregunta para el motor en vez de la respuesta. Lo vi al leer el segundo resultado, idéntico al primero. Hay una prueba para eso.
- Tres trampas del examen habían salido en la sonda previa: «¿cuánto gano al mes?», «¿ya me cayó el sueldo?» y «how much do I make a month?». No cambian, pero no prueban nada.
- «Did any money come in in November?» y «how much is my fixed income a month?» callan; en español, sus iguales no.

## Contra el pronóstico
Dije 19 y 17, con un falso por idioma. Son 21 y 19, con 1 y 2.

## Rehacerlo
```
H="node --import ../lineas-2/hook.mjs --experimental-strip-types --no-warnings"
REPITE=1 $H corre.ts; CUENTA=1 $H corre.ts; VER=1 $H corre.ts; CHARLAS=1 $H corre.ts
for p in 0 1 2 3: FILAS=1 PARTE=$p TROZOS=<carpeta> $H corre.ts; FILAS=1 TROZOS=<carpeta> $H corre.ts
```
Las filas y las charlas se miden con el atajo de `../ha-subido`: donde la pieza no contesta, no se repite la cuenta.

Lo propuesto, junto: `junto.ts` (`junto75`, `Charla75`), con `../lineas-2/hook.mjs`.
