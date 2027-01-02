# La moneda del Asesor: curada en rama, sin juntar

Rama `duet/asesor-moneda-v1`, sobre `source` 76231ae (1.3.1186). No toqué `source`, no abrí PR, no subí versión.
La hizo Claude y la midió Claude: **esto no la certifica; falta la medición de la casa.**

## Veredicto

Cada cifra anotada se dice ahora en la moneda en que se anotó, y la convertida va además, con su nombre. Ningún acierto se perdió.

| 1,000 respuestas por libro | falsos antes | falsos ahora | bien antes | bien ahora |
|---|---:|---:|---:|---:|
| Libro 1, personas nuevas | 199 | **41** | 605 | **763** |
| Libro 1, preguntas viejas | 184 | **56** | 576 | **705** |
| Libro 2 | 113 | **32** | 665 | **747** |
| Libro 3 | 165 | **86** | 533 | **589** |

Libros 4, 5, conversaciones, mezclado, superficie y adversario: ningún veredicto empeora (el adversario gana 1).
Los falsos son los de los jueces de las pruebas anteriores, sin cambio: la casa no los ha revisado.

## Antes y ahora

- «¿cuánto he gastado este mes?» Antes: «C$17,036.63». Ahora: «C$16,670 y $9.99 (15 gastos). En total, convertido a córdobas con la tasa de tu libro (36.7000 córdobas por dólar), son C$17,036.63.»
- «how much do I owe in total» Antes: «C$18,804.18». Ahora: «C$12,000 and $185.40 … In total, converted to cordobas at your book's rate…, that's C$18,804.18.»

## Causa

La cura del 25 de diciembre (ask2.ts, «LA DEVOLUCIÓN DEL CORTE 4») servía en su moneda solo la suma de UNA moneda, y dejaba escrito que la suma
mezclada seguía en la moneda de la pantalla. Las demás puertas sumaban ya convertido y perdían lo anotado antes de escribir la frase.
Para hallarlas no usé las preguntas de prueba: corrí las mismas preguntas con la tasa del libro cambiada (×1.13). Toda cifra que se mueve es convertida.

## Qué cambió

- `src/lib/faro/moneda-asentada.ts` (nuevo): lo anotado sumado por moneda y cómo se escribe. Sin nada en la otra moneda, el texto es el de siempre.
- `engine.ts`, `debts.ts`, `savings.ts`, `dues.ts`, `cards.ts`, `types.ts`: los totales llevan al lado lo mismo sin convertir. Ninguna cifra existente cambia.
- `ask2.ts` y `ask.ts`: gasto, ingreso, deudas, tarjetas, préstamos, ahorros, remesas, vencimientos, comparaciones, rankings y seguimientos, en los dos idiomas.
- La caja de preguntas y el widget llaman al mismo motor, así que reciben la misma respuesta.
- `moneda-asentada.test.ts`: 16 pruebas (no está en la lista `test:faro`; no toqué `package.json`).

De paso, tres puertas decían una cifra falsa, no solo convertida, y quedaron curadas:
1. Un préstamo en dólares en un libro en córdobas: «te faltan C$500» cuando son $500 (13 turnos del adversario), y el saldo restaba pagos convertidos de un monto sin convertir.
2. El total de ventas sumaba centavos de las dos monedas como si fueran una.
3. «cada uno» de las remesas a una persona imprimía la cifra en dólares con el signo de la pantalla.
Las dos últimas las vi en el código; ninguna pregunta de los libros las toca.

## Leyes usadas

39 y 41 (lo anotado en su moneda; la convertida, nombrada), 38 y 40 (la tasa guardada, usada como está), 8 (una cifra clave: las partes van en la frase y el total convertido en la siguiente).
Conservé la forma llana del fallo del 27 de noviembre cuando la pregunta nombra la moneda («En dólares, los de tu libro, son $250.»); si hay dos monedas, añade «Lo anotado son…».

## Hueco de ley: no lo llené

**Cómo se lee una cifra CALCULADA que cruza monedas.** Lo que queda del mes, el promedio, la diferencia, el porcentaje, la proyección, lo que alcanza, los cubos de la regla 50·30·20.
No están anotadas en ninguna moneda y ninguna ley dice si deben nombrarse como convertidas. Siguen como estaban, en la moneda de la pantalla y sin decirlo:
unos 140 de los 4,000 turnos de los libros 1 a 3 (la queda 56, el promedio 42, cuánto duran los ahorros 16, lo que alcanza 14, el resto sueltos).

## Transiciones (regla del 12 de diciembre)

- bien → consulta (pérdida): **0**. bien → cualquier cosa peor: **0**, en las 11 corridas (libros 1 a 5, conversaciones, mezclado en dos mitades, superficie y adversario; el 1, dos veces).
- mal → bien (alcance): **426** (libro 1: 158 y 129; libro 2: 82; libro 3: 56; adversario: 1).
- mal → consulta: 0.
- mal → otra clase mala: 30. Las tres filas que lo explican:
  - Libro 3, 23 turnos, «cuanto gaste este mes»: pasan a A MEDIAS. La moneda ya está; falta el aviso de mes parcial (ley 8), que antes tapaba la conversión.
  - Libro 3, 6 turnos, «y el mes pasado»: pasan a cifra falsa. El juez no reconoce «salieron C$10,760 y $7.99» porque esa suma incluye cuota y apartado. La suma cuadra con la de antes (C$11,052.63).
  - Libro 1 viejo, p04-h028, «y en septiembre por favor»: «C$20,400 y $150» suma lo mismo que antes (C$25,905) y el juez no la tiene en su lista.

En el libro 3 quedan 22 «solo convertida» que no lo son: contestan otra pregunta («cuanto me mando ernesto») y dicen las dos monedas; la regla R11 de ese juez mira la cifra convertida sin mirar la anotada. No toqué ningún juez, clave ni libro.

## Pronóstico contra resultado (registrado antes de tocar el motor, `PRONOSTICO.md`)

| medida | pronóstico (banda) | resultado | |
|---|---|---:|---|
| Libro 1 nuevo: falsos / bien | 45 (38–75) / 758 (725–765) | 41 / 763 | dentro |
| Libro 1 viejo: falsos / bien | 62 (50–90) / 690 (660–705) | 56 / 705 | dentro |
| Libro 2: falsos / bien | 38 (30–55) / 738 (715–750) | 32 / 747 | dentro |
| Libro 3: falsos / bien | 92 (60–110) / 605 (580–625) | 86 / 589 | dentro |
| Libros 4, 5, conversaciones, mezclado: textos que cambian | 0 | **13, todos en el 5** | **fallé** |
| Adversario: bien perdidos | 0 (0–3) | 0 | dentro |
| bien → peor | 2 (0–8) | 0 | dentro |
| Ciegas: solo convertida | 12 (0–30) | 5 | dentro |
| Ciegas: bien | 195 (170–215) | 216 | **1 arriba de la banda** |
| Pruebas de la casa que cambian | 4 (0–20) | 1 (y el grupo que la contiene) | dentro |

Fallé con el libro 5: lo di por libro de una moneda y trae ingresos en dólares. Los 13 textos ahora los nombran; ningún veredicto cambió.

## Frases que no vi al curar

86 frases escritas y selladas antes de curar (`ciegas/`, sello 2027-01-02T07:20:46Z), en los libros 1 y 2, cada uno visto en córdobas y en dólares: 344 turnos.

| | antes | primera corrida, ciega |
|---|---:|---:|
| bien | 60 | **216** |
| solo convertida | 154 | **5** |
| a medias | 4 | 11 |
| contesta otra cosa | 76 | 62 |
| muda / pide | 34 / 16 | 34 / 16 |

Ninguna empeoró. Al leer las 5 hallé una causa real: en algunas frases gemelas la mitad inglesa se había quedado en la convertida. La curé y pasé un control que
compara las dos mitades (`arnes/gemelas.py`). Después quedaron 3 solo convertidas y 218 bien, **y ese segundo número ya no es ciego.**
Las que siguen mal no son de moneda: «el mes anterior» se contesta con este mes, y «cuánto entró y cuánto salió» se contesta a medias.

## Pruebas de la casa

- `test:faro`: antes 5,217 bien y 34 mal; ahora 5,215 y 36. Cambia **una** prueba, y el grupo que la contiene: `persona.test.ts`, «el nombre dicho a medias resuelve a su persona». Espera «le has mandado $2,000» y el envío está anotado en córdobas; ahora dice «C$73,248.60 (convertido a dólares, $2,000)». Choca con la ley 41. **No la toqué.**
- Bancos de construcción: 2,348 bien, 217 mal, 4 sin respuesta de 2,569, idéntico banco por banco; 20 no corren, antes y después.
- TypeScript: 0 errores nuevos en los archivos tocados.

## Lo que no verifiqué

- No abrí la app en pantalla. Las **placas** bajo la respuesta siguen mostrando la cifra en la moneda de la pantalla: su forma solo lleva una cifra, sin moneda. No las cambié.
- No corrí el modelo descargable ni conté votos de sus cabezas: esto mide el motor solo.
- El mínimo de tarjeta, los bolsillos de ahorro comparados entre sí y los cubos de la regla siguen en la moneda de la pantalla.
- Las respuestas son más largas: una cifra que antes era un número ahora lleva dos monedas y la convertida. No medí si cansa.

## Cómo repetirlo

`arnes/medir.sh ARBOL SALIDA 1n 1v 2 3` corre los libros (las rutas apuntan a mi máquina; hay que ajustarlas). `TASA=1.13` cambia la tasa; `arnes/sonda.py` lista lo que se mueve; `arnes/trans.py` da las transiciones con su fila.
