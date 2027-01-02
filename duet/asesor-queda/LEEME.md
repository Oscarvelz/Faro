# «Lo que me queda»: curado en rama, sin juntar

Rama `duet/asesor-queda-v1`, **encima de `857ca86`** (la moneda asentada, la parte que la casa integra). No trae la moneda calculada (`e5c5208`) ni la necesita.
No toqué `source` ni `main`, no abrí PR, no subí versión.
Sobre `857ca86`: 7 commits; **2 archivos existentes tocados** (`src/lib/faro/ask2.ts` y `src/lib/faro/ask.ts`) y 2 nuevos del motor (`queda-oido.ts` y su prueba `lo-que-queda.test.ts`). Lo demás es `duet/asesor-queda/`.
La hizo Claude y la midió Claude, con jueces de Claude: **esto no la certifica; falta la medición de la casa.**

## Veredicto

«¿Cuánto me queda este mes?» acertaba 15 de 194 veces en los libros. Ahora acierta las 194. Ninguna respuesta buena se perdió.

| 1,000 respuestas por libro | falsos antes | falsos ahora | bien antes | bien ahora | «queda» bien antes | «queda» bien ahora |
|---|---:|---:|---:|---:|---:|---:|
| Libro 1, personas nuevas | 41 | **20** | 763 | **792** | 0 de 29 | **29** |
| Libro 1, preguntas viejas | 56 | **39** | 705 | **734** | 0 de 29 | **29** |
| Libro 2, personas nuevas | 58 | **50** | 567 | **634** | 0 de 67 | **67** |
| Libro 2, preguntas viejas | 32 | **3** | 747 | **778** | 0 de 31 | **31** |
| Libro 3 | 86 | **61** | 589 | **610** | 0 de 21 | **21** |
| Libro 4 | 10 | 10 | 626 | **628** | 15 de 17 | **17** |

«Antes» es `857ca86`; «ahora» es esta rama. Son 1,000 preguntas por libro. Libro 5, conversaciones, mezclado, superficie y adversario: ningún veredicto cambia.

**Aviso que va con el veredicto:** 27 filas de los bancos de la casa pasan de bien a mal; 26 porque esperan la cifra de antes de la ley 43. No las toqué. Una por una en `FILAS-DE-LA-CASA.md`.

## Antes y ahora (libro 2, dólares, diciembre)

- Antes, según cómo se preguntara: «-$3.58» o «-$53.58» por el mismo mes; y «cuánto nos queda para terminar diciembre» recibía otra respuesta.
- Ahora, siempre: «Te quedan $96.42 para terminar el mes. Entraron $960 y salieron $809.48 y C$150 (en total, convertido a dólares, $813.58): la resta del mes va en $146.42, y ya le quité $50 de pagos que faltan este mes (Visa Oro, $35; Mastercard, $15). No resté lo que moviste a tu ahorro ($150): sigue siendo tuyo. Central cuenta distinto y marca -$53.58.»
- El mes cerrado: «me quedó» decía $244.87 y «me sobró» $394.87 por el mismo noviembre. Ahora las dos dicen $394.87.

## Causas: eran dos

1. **No reconocía la pregunta.** Cada puerta tenía su lista de frases; lo que no estaba en la lista caía en otra respuesta o en nada.
2. **La cuenta salía mal donde sí la reconocía.** Cuatro puertas daban cifras distintas: restaban lo movido al ahorro propio (ley 43), contaban como entrada lo sacado de un bolsillo propio (leyes 9 y 43; C$1,000 en el libro 3), y solo una restaba la cuota sin pagar (ley 12).

## Qué cambió

- `src/lib/faro/queda-oido.ts` (nuevo): oye la pregunta por partes (cuánto + queda + el mes en curso) en español, inglés y mezcla, con hasta una letra errada por palabra. Solo pasa si entiende la frase entera; si sobra una palabra, no la toca.
- `src/lib/faro/ask2.ts`: una sola cuenta (`loQueQueda`) para todas esas puertas, y la misma para el mes cerrado.
- `src/lib/faro/ask.ts`: una marca para distinguir la pregunta del año.
- `src/lib/faro/lo-que-queda.test.ts` (nuevo): 9 pruebas. No está en la lista `test:faro`; no toqué `package.json`.
- La Queda de Central (`queda.ts`), su tarjeta y el widget **no cambian**.

La cuenta: lo que entró, menos lo que salió (sin lo apartado a lo propio), menos los pagos con fecha que faltan, menos lo que reservan los presupuestos, menos la cuota de préstamo del mes sin pagar.

## Leyes usadas

43, 12, 18, 10, 9 y 41 (cada parte en su moneda; la suma de las dos, convertida y con su nombre).

## Cuando entre la moneda calculada

Lo probé juntando `e5c5208` a esta rama: se junta sin choques, 0 errores de tipos, 45 de 45 pruebas propias (9 de esta cura, 36 de la moneda).
- **Qué cambia:** la respuesta gana una frase al final, una sola vez: «Calculado con todo convertido a dólares.» Ninguna cifra de «lo que me queda» cambia.
- **Mientras no entre:** la suma entre monedas sí dice que está convertida, pero la cifra principal («Te quedan $96.42») no lo dice por sí misma. La ley del 2 de enero queda cumplida a medias en esta respuesta hasta ese día.
- **Las mismas medidas con ella dentro:** las mismas 179 a bien, 0 perdidas, las mismas 27 filas, las mismas pruebas de la casa.

## Decide Oscar

La ley 43 dice que lo apartado no sale de «lo que me queda». Central todavía lo resta. El 11 de diciembre pediste una sola Queda en toda la app; hoy el Asesor y Central dan cifras distintas, y la respuesta lo dice. **¿Central también deja de restar lo apartado?** No lo toqué porque cambia la pantalla.

## Huecos de ley, nombrados y sin llenar

- **H7, el mínimo de la tarjeta:** se resta, como ya se hacía, con su nombre; la respuesta dice también la resta sin él. Mis jueces aceptan las dos lecturas.
- **H11, el abono a la tarjeta:** no se resta, como ya se hacía.
- **Presupuestos:** lo reservado se sigue restando (11 de diciembre). La ley 43, leída a la letra, solo resta lo que se debe a otros: choca, y no lo decidí.

## Transiciones (regla del 12 de diciembre), las 12 corridas

- bien → consulta (pérdida): **0**. bien → cualquier cosa peor: **0**.
- mal → bien (alcance): **179** (29, 29, 67, 31, 21 y 2, en el orden de la tabla).
- mal → consulta: 0.
- mal → otra clase mala: 9.
  - Libro 1 viejo, p03-h054 y p08-h070, «y el mes pasado»: ahora el juez las cuenta falsas. Dicen C$7,818.37, que es lo que da la ley 43; el juez solo conoce C$6,318.37, la cifra de antes de la ley. **No cambié el juez.**
  - Libro 2 nuevo, q07-b2h071, «y cuanto gasto normalmente al mes pues»: de «promedio sin decir que va convertido» a sin cifra. La pregunta anterior antes quedaba muda y ahora contesta, y el hilo lee «pues» como continuación. El mismo fallo ya existía en la app viva tras «cuánto me queda este mes».
  - Libro 3, 6 filas de «y el mes pasado»: de cifra falsa a otra pregunta.
- Turnos de otra intención cuyo texto cambia: 28. Casi todos son «y el mes pasado», con la cuenta nueva.

## Pronóstico contra resultado

Sellado antes de curar (`PRONOSTICO.md`, `ciegas/SELLO.txt`). Se subió en el commit `7366870` antes de curar; al cambiar la base de la rama ese commit pasó a ser `c15774bf`, con el mismo contenido.

| medida | pronóstico | banda | resultado | |
|---|---:|---|---:|---|
| Libro 2 nuevo, «queda» de 67 | 62 | 55 a 67 | 67 | dentro |
| Libro 1 nuevo, «queda» de 29 | 27 | 24 a 29 | 29 | dentro |
| Los otros cuatro, «queda» | 88 % | 78 a 98 % | 100 % | **fallado**: sobre la banda |
| «queda»: falsas que siguen | 2 | 0 a 8 | 0 | dentro |
| bien → consulta | 0 | 0 a 2 | 0 | dentro |
| bien → peor | 1 | 0 a 6 | 0 | dentro |
| Textos de otra intención que cambian | 5 | 0 a 40 | 28 | dentro |
| Frases ciegas de queda | 70 % | 50 a 90 % | 95.6 % | **fallado**: sobre la banda |
| Vecinas ciegas robadas de nuevo | 1 | 0 a 6 | 0 | dentro |
| Pruebas de la casa de bien a mal | 6 | 0 a 30 | 0 | dentro |
| Bancos que empeoran | 3 | 0 a 25 | 27 | **fallado**: peor que la banda |

Tres de once fallados. El de los bancos es el que importa: no vi que tantos fijaran la cifra vieja.
Corrección: el pronóstico dice «15 de 218 turnos»; el conteo bueno es **15 de 194**. El archivo sellado queda como estaba.

Las 194 preguntas de los libros las miré al curar: su 100 % **no es ciego**. El número ciego es el de las frases selladas.

## Frases selladas (45 de queda y 40 vecinas, en dos libros; una sola lectura con el motor cerrado)

- Queda: de 0 a **86 de 90**. Las 4 que fallan, en los dos libros: «cuánta plata tengo todavía para {mes}» contesta el total; «how much can I still count on till the month ends», nada. No las curé.
- Vecinas: **0 robadas de nuevo**. 10 de 80 ya recibían la queda del mes por error y la siguen recibiendo: «para terminar de pagar el carro», «si gasto 50…», «por cobrar este mes» y «en la card this month» en los dos libros, y las dos del salario en el libro 2. El juez marca 2 más («food budget») que están bien contestadas: su regla lee «You have» de más.
- Después de leerlas cambié tres cosas: la fuente que cita «¿de dónde sale?», cómo se nombra una salida negativa a lo propio, y el paso a `857ca86`, que añade la suma convertida a la frase. Volví a correrlas: los mismos 86 y las mismas 10. Esa segunda vuelta ya no es ciega.

## Pruebas y bancos de la casa

- `test:faro`: 5,215 bien y 36 mal, antes y ahora, **las mismas por nombre**.
- Bancos de construcción (114 que corren; otros 19 no corren en ninguno de los dos árboles porque falta su libro): de 2,348 a 2,321 bien de 2,569. Las **27 filas** están una por una, con su ley, en `FILAS-DE-LA-CASA.md`.
  - 26 las mueve la ley 43: esperan la cifra con lo apartado restado. Ejemplo, LF-01: espera $530.01 con $100 apartados; ahora la resta del mes es $630.01 y quedan $580.02. Una de ellas, LFF-07, espera además el total de todo lo tuyo.
  - 1, PQF-11, no la mueve ninguna ley: las piezas de «¿de dónde sale?» ahora son las que suman la cifra.
- 6,000 frases de los bancos de la casa sobre el libro 2: cambian 50 textos, todos de esta pregunta o de su mes pasado, salvo uno: «out of 260: 100 for mom, 90 for Alvin and what's left for me», que ya recibía la queda por error y ahora la recibe con la cifra nueva.
- Tipos: 0 errores desde `ask2.ts`.

## No verificado, y lo que sigue con la cuenta vieja

- La 1.3.1187: no está en el remoto que alcanzo (`source` sigue en 76231ae, 1.3.1186). No comprobé que la rama componga sobre ella.
- El tiempo de respuesta: no lo medí.
- No vi la app en pantalla ni corrí el modelo descargable.
- «¿Cómo voy?», «¿con cuánto cerré noviembre?», la fecha con día, la proyección del año, «¿me alcanza?» y los supuestos siguen restando lo apartado.
- En inglés, «and last month» tras la pregunta contesta el gasto.
- Un pago parcial de la cuota del mes cuenta como cuota pagada.
- Una cuota que vence más adelante en el mes también se resta: leí «del período» en la ley 12 como el mes entero.

## Cómo repetirlo

`ciegas/correr.sh ARBOL SALIDA` y `ciegas/juez.py ANTES AHORA`; `arnes/medir.sh ARBOL SALIDA [libros]` y `arnes/trans.py ANTES AHORA libros`; `arnes/casa.sh` y `arnes/bancos.sh ARBOL SALIDA`; `arnes/vecinos.sh ANTES AHORA LIBRO SALIDA`.
`medir.sh` lee los zips de las pruebas anteriores abiertos en `/home/user/z`; cambia esa ruta arriba del archivo.
