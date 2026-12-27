# `huecos-8`: lo ahorrado en una fecha, el último ingreso y ahorrar tanto durante «año y medio»

Motor **1.3.1085**, libros sintéticos, sobre `../regresos-2`. Sin moldes de la frase entera, como `../huecos-7`, y sin la parte del «rojo», que era la que fallaba.

## Veredicto
**Pasa la puerta en los dos idiomas** (pedía 27 de 45 y 0 falsos donde habla la pieza).

| De 45 por idioma | español | inglés |
|---|---|---|
| Bien: motor · `../regresos-2` · **esto** | 8 · 11 · **36** | 6 · 6 · **40** |
| Falsos: motor · `../regresos-2` · **esto** | 25 · 23 · **5** | 26 · 24 · **3** |
| De fuera que cambian, de 45 | **0** | **0** |

**Los ocho falsos que quedan son del motor,** en frases donde la pieza calla. Leídas todas: donde habla no hay ninguno.

| Bien, de 15 | español | inglés |
|---|---|---|
| Lo ahorrado en una fecha | 13 | 14 |
| El último ingreso | 13 | 13 |
| Ahorrar tanto al mes, «N años y medio» | 10 | 13 |

**Lo guardado:** 20 de 14,104 filas y 0 de 6,224 turnos; ninguna a peor.
**El cruce, antes de sellar la pieza:** ninguna pregunta de otros exámenes que `../regresos-2` tuviera bien se pierde. En los siete exámenes `../huecos`… `../huecos-7`, cuyas piezas no están en `../regresos-2`, se contestaban bien 202 preguntas y ahora son 786; las suyas propias llegaban a 709. Hay 129 que ellas tenían bien y siguen perdidas: 124 son del «rojo», que esta pieza deja fuera a propósito, y las otras 5 son maneras que no coge («the last deposit I got»).

## Qué contesta
| Se pregunta | Antes | Ahora |
|---|---|---|
| ¿con cuánto contaba yo en ahorros en octubre? | En ahorros tienes C$25,958 *(lo de hoy)* | A fin de octubre de 2026 llevabas C$7,086 en ahorros, sumando lo que apartaste en tu libro. Hoy son C$25,958. |
| ¿qué día recibí mi último pago? | Esto fue el último pago: «Café», C$145 | Lo último que te entró fue el 16 de febrero de 2027, ayer: «Clases», C$4,962. |
| calcúlame año y medio de ahorrar 130 al mes | *(no lo entiende)* | Si apartaras $130 cada mes, en 18 meses tendrías $3,588 en ahorros: hoy constan $1,248 guardados… |

## Lo que salió mal
- **La primera versión rompía tres preguntas inglesas:** «when do I get paid?», «on what date do I get paid?» y «last month, how much was I able to save?». Las enseñaron las filas guardadas, antes del sello B; las frené y repetí las filas y el cruce. Las charlas son de la versión sin esos frenos: los frenos solo la hacen callar más, y no cambiaba ningún turno.
- **«Si todos los meses aparto 400…», «supón que ahorro 400…», «quiero ahorrar 60 cada mes por…»** no las coge en español, y el motor contesta otra cosa: el promedio de lo que se aparta, o cinco años en vez de cinco y medio.
- **«Piggy bank» y «pocket some money»** no estaban en las palabras selladas de esa pregunta: calla.
- El pronóstico era 40 y 37: el español quedó por debajo y el inglés por encima.

## Lo que hay que saber
- **Lo ahorrado en una fecha es lo que suma el libro hasta ese día,** y así se dice (ley 14). Si se sacó dinero sin anotarlo, no lo sabe.
- «En octubre», sin día, se lee «a fin de octubre».
- El examen y la pieza son de la misma mano.

## Lo que no se ha probado
- Libros con ahorros que bajan, o con lo ahorrado en una cuenta declarada.
- Seguir la conversación después («¿y en noviembre?»).

## Preguntas aparcadas
- «¿Cuánto tenía ahorrado en octubre?», sin día: ¿el último día del mes, como aquí, u otro?

## Lo que sigue
`../las-tres` la junta con `../compra-3` y `../oido-3`.

## Rehacerlo
```
H="node --import ../lineas-2/hook.mjs --experimental-strip-types --no-warnings"
REPITE=1 $H corre.ts; CUENTA=1 $H corre.ts; VER=1 $H corre.ts; CHARLAS=1 $H corre.ts
for p in 0 1 2 3: FILAS=1 PARTE=$p TROZOS=<carpeta> $H corre.ts; FILAS=1 TROZOS=<carpeta> $H corre.ts
```
Las filas y las charlas se miden con el atajo de `../ha-subido`: donde la pieza no contesta, no se repite la cuenta.
