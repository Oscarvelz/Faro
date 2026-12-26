# `cortesia`: «hola Faro, una pregunta: …»

Motor **1.3.1085**, libros sintéticos, sobre `../rachas`.

## Veredicto
**Pasa en los dos idiomas.** En español es un pleno (34 de 34): **sospechoso**.

**El problema** es de todo el conjunto, no de una veta. Basta con «hola», «por favor» o «¿me puedes decir…?» para que la pieza que sabía contestar no reconozca la frase. Entonces contesta el motor, y casi siempre otra cosa.

**La pieza no contesta nada:** quita la cortesía y pregunta lo que queda.

| Misma respuesta que a la pregunta llana, de 34 por idioma | español | inglés |
|---|---|---|
| `../rachas` | 5 | 4 |
| **Esto** | **34** | **31** |
| Contesta otra cosa: `../rachas` · **esto** | 26 · **0** | 20 · **0** |
| Calla: `../rachas` · **esto** | 3 · **0** | 9 · **2** |
| A la llana tampoco se contesta (no cuenta): `../rachas` · **esto** | 0 · 0 | 1 · 1 |
| Trampas que cambian, de 28 | **0** | **0** |

El motor solo sale con 26 y 20 iguales, pero es otra medida: se compara con lo que él dice a la llana, que muchas veces es callar o dar otra cosa.

**Lo guardado:** cambian 3 de 14,104 filas, las tres de «mudo» a «bien», y 0 de 6,224 turnos. **Es poco porque el material guardado casi no saluda,** no porque la gente no salude. Por eso las demás cuentas del conjunto no veían el problema.

**La misma prueba con más frases:** 24 envoltorios sobre 802 preguntas de diez exámenes ya cerrados. Sin la pieza, 206 respuestas iguales; con ella, 790 (`salida-envoltorios-antes.txt` y `salida-envoltorios.txt`). Con esas preguntas se construyó: vale como comprobación, no como examen.

## Ejemplos
| Pregunta | Antes | Ahora |
|---|---|---|
| «hola, buenas tardes, ¿cuánto fue el último gasto en pan?» | «gastaste $606 en Pan», el total del mes | $153, ayer |
| «¿me podrías decir cuántos gastos de más de 100 tuve en octubre?» | el total de octubre | 12 gastos, de 15 |
| «hey there Faro, how much did I spend on my son in October?» | todo lo gastado en octubre | que el libro no guarda en quién se gasta |

## Lo que sale mal
- **«…, tell me how much I've spent on my truck»** detrás de «I have no idea» calla.
- **«…what my weekly spending on bread is?»** calla: al darle la vuelta, el verbo queda al final.
- A «buenos días» contesta «Hola.»; el motor devolvía el mismo saludo.
- **Bien aquí es «lo mismo que a la llana»,** no «correcto». «¿Cuánto gasté en octubre sin el pan?» da bien aunque la llana avisa de que en octubre no hay pan.

## Lo que hay que saber
- No quita «olvídalo» ni «forget it»: eso es de `../regresos`.
- Tras ver la sonda se añadieron el verbo al final de una frase corta, los rodeos con coma, el «¿» que queda detrás de un rodeo, «add up» y «am I ok».
- «Hola» sola estaba en el examen como trampa y en mi sonda. Se cambió en la sonda antes de correr; la trampa da igual con la pieza y sin ella.

## Contra el pronóstico
Dije 31 y 29, con 2 y 3 distintas y una trampa. Son 34 y 31, sin ninguna de las dos cosas. A `../rachas` le puse 12, y son 5 y 4.

## Rehacerlo
```
H="node --import ../lineas-2/hook.mjs --experimental-strip-types --no-warnings"
REPITE=1 $H corre.ts; CUENTA=1 $H corre.ts; VER=1 $H corre.ts; CHARLAS=1 $H corre.ts
for p in 0 1 2 3: FILAS=1 PARTE=$p TROZOS=<carpeta> $H corre.ts; FILAS=1 TROZOS=<carpeta> $H corre.ts
```
Las filas y las charlas se miden con el atajo de `../ha-subido`: donde la pieza no contesta, no se repite la cuenta.

Lo propuesto, junto: `junto.ts` (`junto77`, `Charla77`), con `../lineas-2/hook.mjs`.
