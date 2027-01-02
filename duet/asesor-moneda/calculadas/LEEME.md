# La cifra calculada dice que está convertida

Rama `duet/asesor-moneda-v1`, commit nuevo sobre 857ca86, que queda igual para quien ya lo esté midiendo. Parte de `source` 76231ae (1.3.1186).
Ley de Oscar del 2 de enero de 2027, «Sí, que lo diga». No autoriza juntar ni publicar. **La hizo y la midió Claude: falta la casa.**

## Veredicto

Toda cifra calculada que cruza monedas lo dice ya, y ningún acierto se perdió.

| | 857ca86 | ahora |
|---|---:|---:|
| Libros 1, 2 y 3: turnos con una cifra calculada que calla | 240 | **0** |
| 67 frases selladas × 4 vistas (268 turnos): cifra calculada que calla | 159 | **0** |
| Aviso donde ninguna cifra cruza monedas | – | **0** |
| bien → consulta | – | **0** |
| bien → cualquier cosa peor, 11 corridas | – | **0** |

Medida con preguntas y juez de otra sesión (libro 2, 1,000 preguntas nuevas): promedios sin avisar, de 31 a **0**; bien, de 567 a **593**; falsos, 58 y 58. Ese material lo abrí con las frases selladas ya corridas; la corrida la hice yo.

Los 142 del LEEME anterior y del pronóstico contaban la respuesta entera; los 240 cuentan cada cifra, también la que calla junto a otra que sí lo dice.
Pruebas de la casa: 5,215 bien y 36 mal, las mismas. Bancos: 2,348 bien de 2,569, iguales uno por uno.

## Cómo suena

- «¿cuánto me queda?» → «Te quedan C$7,898.45 para cerrar el mes. **Calculado con todo convertido a córdobas.**»
- «how long would my savings last» → «…it lasts about 22 days. **Worked out with everything converted to cordobas.**»
- **Porcentajes y días** no tienen moneda. Decir «5.9% convertido a córdobas» suena raro, así que el aviso habla de la cuenta y no de la cifra: «tu tasa de ahorro es el 5.9%. Calculado con todo convertido a córdobas.» Por eso es la misma frase para todas.
- Va tras la última frase que lleva una cifra así, una vez por respuesta.

## Causa y cura

La cifra calculada salía ya convertida, y quien escribía la frase no sabía que había cruzado monedas. Hay cientos de puertas así. En vez de tocarlas una por una, el aviso se pone a la salida (`moneda-calculada.ts`):
la misma pregunta se contesta otra vez con la tasa movida; **la cifra que cambia depende de la tasa, y la que no cambia, no**. Si la frase ya la nombra como convertida, no se repite.
Cubre por eso puertas que no conozco. No cambia ninguna cifra. El conversor queda fuera: su respuesta ya es la conversión pedida.

**Lo que cuesta:** una segunda vuelta. En un libro con dos monedas la respuesta tarda 1.7 veces lo de antes (de 119 a 202 ms en mi máquina; no lo medí en un teléfono). Un libro de una sola moneda no la paga, salvo que la pregunta nombre la otra.

## Faltaba de la primera cura (ley 41)

Cinco puertas daban lo anotado solo convertido, y el aviso nuevo lo habría tapado. Ahora dicen lo anotado en su moneda: la comparación de una cosa entre dos meses, la diferencia y el «cuántas veces» entre dos cosas, «¿es el doble?», el segundo o tercer gasto, y lo que costó el mes en «¿cuánto debería ganar?».
Las seis filas de ley 41 que la otra sesión halló eran de la primera. Siguen mal por otro motivo: «cuanto gastamos entre octubre y diciembre» contesta con una sola categoría, «Gastos hormiga». No es moneda; no la toqué.

## Transiciones sobre 857ca86

- bien → consulta: 0. mal → consulta: 0. mal → bien: 0 en mis 11 corridas; 26 en la de la otra sesión.
- Otras en la de la otra sesión, 11 filas: 5 promedios pasan a «otra pregunta» porque esa revisión pide las palabras «en promedio» y la respuesta dice «Normalmente se te va…» (la cifra es la misma y es el promedio); 6 pasan de «solo convertida» a «cifra que el libro no tiene» (la clave de esa pregunta no trae C$280 ni C$150, que sí están anotados). No toqué ese juez.

## Largo

Las 240 respuestas que cambian en los libros 1 a 3 crecen 43 letras, de 201 a 244 en promedio. Sobre todas las respuestas de esos libros: +3.1 %.

## Pronóstico contra resultado

| medida | pronóstico (banda) | resultado | |
|---|---|---:|---|
| Calculada sin avisar, libros 1 a 3 | 0 (0–8) | 0 | dentro |
| Textos que cambian, libros 1 a 3 | 230 (142–400) | 240 | dentro |
| bien → consulta / bien → peor | 0 (0–2) / 2 (0–10) | 0 / 0 | dentro |
| mal → bien | 0 (0–10) | 0 | dentro |
| Libros 4, conversaciones, mezclado: textos | 0 | 0 | dentro |
| Libro 5: textos | 12 (0–50) | 33 | dentro |
| Libros 1 y 2 a una sola moneda: textos | 0 | **1** | **fallé** |
| Letras de más, con aviso / todas | 42 (30–55) / +2 % (0–5) | 43 / +3.1 % | dentro |
| Pruebas de la casa, bien a mal | 10 (0–60) | 0 | dentro |
| Bancos: veredictos que cambian | 2 (0–20) | 0 | dentro |
| Selladas: calla / aviso de más | 0 % (0–5) / 0 (0–5) | 0 % / 0 | dentro |
| Tiempo | 2 veces (1.6–2.3) | 1.7 | dentro |

El que fallé: en un libro todo en córdobas, «spent 20 dollars on gas?» trae dólares en la pregunta, y la diferencia sí cruza monedas. Pasa igual con 6 de las frases selladas. El aviso es cierto ahí y lo dejé.
No pronostiqué la superficie (64 textos cambian) ni el adversario (0).

## Placas

El aviso no llega a las placas de abajo: llevan una cifra y un rótulo, sin lugar para decirlo. Sería un cambio de diseño, y no lo hice.

## Lo que no verifiqué, o queda

- La app en pantalla, el tiempo en un teléfono y el modelo descargable.
- Con el modelo cargado, una segunda vuelta puede sumar votos de sus cabezas al contador de la casa.
- «¿los C$3,670 son cada semana, cada mes, o una sola vez?» (la persona dijo $100) no avisa: es una pregunta de vuelta, no una cifra calculada. 9 turnos de 12,000 en las frases de la casa.
- Un turno que sigue a otro recibe de él cifras ya calculadas. En los libros con hilos salió bien; no lo probé aparte.
- Hallado y no tocado: «if I buy a 300 dollar phone» en un libro en córdobas toma C$300, no $300.
- `persona.test.ts`, «el nombre dicho a medias resuelve a su persona», sigue fallando por la ley 41. No la toqué.
- Corregí dos veces mi propio juez y el motor leyendo frases de la casa, antes de correr las selladas sobre la cura. Las selladas corrieron con el motor ya cerrado, y las cinco puertas de arriba son posteriores; volví a correrlas después y dieron lo mismo.

## Cómo repetirlo

`correr.sh ARBOL SALIDA` y `juez.py SALIDA ver` (las rutas apuntan a mi máquina). Pruebas propias: `moneda-calculada.test.ts`, 20, fuera de la lista `test:faro`.

## Después del juicio de la casa (2 de enero de 2027)

El tiempo con su guion, los votos de las cabezas y de dónde sale cada conteo del libro 2: `../medidas/LEEME.md`. El resto de este documento queda como la casa lo juzgó. El arreglo de los votos entró después, en efe063e, y no cambia ninguna respuesta.
