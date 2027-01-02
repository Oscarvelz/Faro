# Central y el Asesor: una sola cuenta de «lo que me queda»

Rama `duet/central-queda-v1`, encima de `f15e63f` (`duet/asesor-queda-v1`), sin reescribirla. No toqué `source` ni `main`, no abrí PR, no subí versión.
Orden de Oscar, 2 de enero de 2027: «Si. Y que central no haga errores.»
La hizo Claude y la midió Claude, con un oráculo de Claude: **esto no la certifica; falta la medición de la casa.**

## Veredicto

Central, su tarjeta, el widget y el Asesor leen ahora la misma función, `quedaFigure` (`src/lib/faro/queda.ts`).
En 112 libros inventados y 308 meses, la Queda de Central salía mal en **171 meses**; ahora en **0**. Las 16 cifras revisadas dan 0 errores.
El Asesor dice la misma cifra que Central en los 119 libros con mes en curso, y ninguna respuesta buena de sus libros se pierde.

**Defecto de la entrega anterior, curado aquí.** En `f15e63f` el Asesor restaba dos veces un pago programado que ya estaba anotado en el mes. Salía mal en 41 de los 110 libros con mes en curso que el oráculo lee (40 de la casa y el libro 9 mío). Mis preguntas no lo vieron. Ejemplo: Internet de $49.99 ya contado en lo que salió y otra vez en «pagos que faltan»: decía $580.02 y son $630.01. **`f15e63f` no debe entrar sin esta rama.**

## Antes y ahora

| libro 2, dólares, diciembre | antes (`f15e63f`) | ahora |
|---|---:|---:|
| Queda en Central y en el widget | -$53.58 | **$96.42** |
| Puedes gastar hoy | -$2.33 | **$4.19** |
| El Asesor, «¿cuánto me queda este mes?» | $96.42, «Central cuenta distinto» | $96.42, sin esa frase |

## Las 16 cifras de Central, contra el libro crudo

El oráculo (`arnes/oraculo.py`) lee el JSON del libro y no usa el motor. Detalle por mes: `REVISION-ANTES.txt` y `REVISION-DESPUES.txt`.

| cifra | mal antes | mal ahora | ley que la mueve |
|---|---:|---:|---|
| Queda | 171 de 308 | 0 | 43, 12 y 9 |
| Lo que va del mes | 136 de 308 | 0 | 43 y 9 |
| Tengo | 1 de 308 | 0 | 9 |
| Usado, % | 1 de 308 | 0 | 9 (se divide entre Tengo) |
| Meta de ahorro | 1 de 308 | 0 | 9 |
| Pagos, % del semáforo | 1 de 308 | 0 | 9 |
| Gastaré | 0 de 308 | 0 | |
| Pagos | 0 de 308 | 0 | |
| Ahorros, total | 0 de 308 | 0 | |
| Puedes gastar hoy | 79 de 110 | 0 | sale de la Queda |
| Vencimientos que se restan | 43 de 110 | 0 | 12 |
| Widget: Queda | 79 de 110 | 0 | sale de la Queda |
| Widget: hoy | 79 de 110 | 0 | sale de la Queda |
| Widget: Tengo | 1 de 110 | 0 | 9 |
| Widget: Gastaré | 0 de 110 | 0 | |
| Widget: gasto | 0 de 110 | 0 | |

Las cuatro causas de la Queda mala (un mes puede traer varias):

1. **Lo apartado se restaba** (ley 43): 135 meses.
2. **Un pago ya anotado en el mes se restaba otra vez** (ley 12): 43.
3. **Una cuota de préstamo sin pagar se callaba** (ley 12): 4.
4. **Lo sacado del ahorro propio contaba como ingreso** (ley 9): 1.

Tres casos curados que ningún libro trae y solo cubren mis pruebas a mano: un vencimiento atrasado de este mes, una transferencia activa y un compromiso archivado.
9 libros de la casa quedan fuera del oráculo (aprendizaje, frecuencia, regla, relator, sus cuatro variantes `-formas`, y precio-tiempo): usan clases de línea que la app no conoce. El pronóstico sellado dice «119 libros»; el conteo bueno es **112**: los 308 meses no cambian.

## Qué cambió

4 commits sobre `f15e63f`. **9 archivos existentes tocados**: `engine.ts`, `queda.ts`, `today.ts`, `ask.ts`, `ask2.ts`, `lo-que-queda.test.ts` (prueba mía de `f15e63f`), `manual/topics.ts`, `queda-card.tsx` y `advisor2.tsx`. Nuevos del motor: `prestamo-estado.ts` (sacado de `ask2.ts`) y `central-queda.test.ts`.

- `engine.ts`: una transferencia no entra ni sale, y lo sacado del ahorro no es ingreso. Está en la raíz, así que también lo leen el Estudio, la Bitácora y el año.
- `queda.ts`: la cuenta única. El Asesor borró la suya.
- La tarjeta nombra lo apartado, lo sacado y cada cuota. La ayuda se corrigió en los dos idiomas.

## Pronóstico contra resultado (sellado en `0178de78`, antes de curar)

| medida | pronóstico | banda | resultado | |
|---|---:|---|---:|---|
| Cifras de Central mal, después | 0 | 0 a 5 | 0 | dentro |
| Libros del Asesor: bien → peor, 12 corridas | 2 | 0 a 15 | 0 | dentro |
| bien → consulta | 0 | 0 a 2 | 0 | dentro |
| mal → bien | 2 | 0 a 15 | 0 | dentro |
| Textos del Asesor que cambian | 220 | 100 a 400 | 185 | dentro |
| Dicen «Central cuenta distinto» | 0 | 0 a 0 | 0 | dentro |
| Pruebas de la casa de bien a mal | 12 | 5 a 30 | 11 | dentro |
| Filas de banco que empeoran | 5 | 0 a 20 | 11 | dentro |
| «queda» en los libros, bien de 194 | 194 | 190 a 194 | 194 | dentro |

Lo que el pronóstico no vio: el defecto de `f15e63f`. Lo encontró la revisión de Central.

**Transiciones, 12 corridas de los libros del Asesor:** bien→consulta (pérdida) 0; mal→consulta (aparte) 0; mal→bien (alcance) 0. Ningún veredicto cambia: aquí lo ganado es Central.
Las frases ciegas de la entrega anterior, vueltas a correr (ya no son ciegas): 86 de 90 de queda, igual; una vecina ajena que ya se robaba («cuánto me queda en la card this month») se sigue robando en los dos libros.

## Lo que espera la cifra vieja (no lo toqué: es de la casa)

**Pruebas `test:faro`: de 5,215 bien y 36 mal a 5,204 y 47.** Las 11 son 8 pruebas y los 3 grupos que las contienen (`banco · ola 26`, `captura345`, `modos298 «Puedes gastar hoy»`):

| prueba | por qué | ley |
|---|---|---|
| banco: U1, el promedio con la queda en negativo | espera un mes en rojo; sin restar el ahorro le quedan $644.08 | 43 |
| captura345: left del mes es la queda de la Lectura | espera -$450.49; apartó $1,299 a PayPal | 43 |
| modos298: la fórmula contra el libro calculado a mano | resta dos veces la cuota del mes de C$1,500. El comentario de la propia prueba calcula C$1,413.33 al día y la prueba exige C$1,313.33 | 12 |
| modos298: la cuota cuya serie ya vive en el mes… | el mismo C$1,500 | 12 |
| modos298: la explicación trae las cifras reales… | el mismo | 12 |
| modos298: sin la cuota de octubre… | el mismo | 12 |
| modos298: la cifra de hoy viaja en la foto… | el mismo | 12 |
| modos298: todaySpend de la foto… | el mismo | 12 |

**Bancos de construcción: de 2,321 a 2,310 bien de 2,569.** Empeoran 11, iguales en los dos idiomas:

| fila | banco | espera | dice ahora | ley |
|---|---|---|---|---|
| RC-22 | recencia | $245.74 | $345.74 (apartó $100) | 43 |
| RC-27 | recencia | $24.57 al día | $34.57 al día | 43 |
| RE-24 | respaldo | $590 | $800 (apartó $210) | 43 |
| SG-25 | seguro | $655 | $755 (apartó $100) | 43 |
| SN-25 | sintesis | $590 | $790 (apartó $200) | 43 |
| PM-06 | promedio | $59 y $590 | $79 y $790 (apartó $200) | 43 |
| PM-07 | promedio | $59 | $79 | 43 |
| FR-27 | free | $53 al día | $63 al día (apartó $100) | 43 |
| HW-26 | how | $53 al día | $63 al día | 43 |
| LF-25 | left | $53 al día | $63 al día | 43 |
| FA-25 | factibilidad | $63 al día | no hay margen: -$69.99 (falta la cuota del carro, $700) | 12 |

Salvo RC-27, en `f15e63f` ya no decían la cifra esperada como respuesta: acertaban porque la frase citaba al lado la cifra vieja, o una que empezaba igual ($53 en $530.01).
Sumadas a las 27 de `f15e63f`, son 38 filas contra `857ca86`. En `FILAS-DE-LA-CASA.md` de la entrega anterior, las filas que dicen $580.02 ahora dicen $630.01.

## Lo que sigue dando otra cifra que Central

Estas puertas del Asesor siguen restando lo apartado, porque no leen la cuenta única:

- «¿cómo voy?» y el resumen del mes (libro 1: dice C$6,768.37; Central C$7,607.77)
- «¿me alcanza?» y «si gasto 500…» (libro 1: C$615.30 al día; Central C$691.62)
- «¿cuánto me queda para el año?», la proyección
- «¿cuál es mi neto?», la parte del mes
- la pregunta con día

Fuera del Asesor: «Oportunidad de mejora», la Bitácora, el informe del año y la hoja «Queda» del archivo exportado. Son «Tengo menos Gastaré».
El cierre de un mes pasado ya no resta lo apartado, igual que la cuenta única.

## Vacíos: sin ley, no los llené

- **H7**: el mínimo de la tarjeta se sigue restando. Un mínimo ya vencido, no.
- **H11**: el pago a la tarjeta no se resta aparte.
- **Presupuestos**: se resta lo que les queda sin gastar (fallo del 11 de diciembre). La ley 43, leída al pie, diría que sigue siendo tuyo.
- **Ley 41 en pantalla**: con dos monedas, Central enseña un total convertido sin decirlo. Pasa en 5 de esos 110 libros.
- **Leyes 10 y 14 en «Tengo»**: el capital que te devuelven y la parte de la renta siguen contando como entrada.
- **Ley 9 y «Usado»**: incluye las cuotas de préstamo.
- **«Pagos»**: su ayuda dice que trae las cuotas y suscripciones; la cifra no las suma.
- Un pago anotado a mano sin su compromiso no se reconoce como pagado. Un pago parcial de la cuota cuenta como pagada.

## Compone

- Sobre `source` 1.3.1188 (`22a7380c`) el cambio de `src` desde `857ca86` aplica limpio: 0 errores de tipos en el motor, 31 de 31 pruebas mías, `test:faro` de 5,220/31 a 5,209/42, y las nuevas son las mismas 11.
- Con `duet/asesor-moneda-v1` en `38cd0745` se junta sin choques: 0 errores de tipos en el motor y 51 de 51 pruebas de queda y moneda.

## No verificado

- **No vi la app en pantalla**: aquí faltan React y lo que pide `package.json`, y no lo instalé sin permiso. De `queda-card.tsx` y `advisor2.tsx` solo comprobé la sintaxis, no los tipos ni el dibujo.
- El widget lo leí por la foto que le entrega el motor, no en un teléfono.
- No medí el tiempo de respuesta ni corrí el modelo descargable.
- El oráculo lo escribí yo: si leí mal una ley, los dos lados la leen mal.

## Cómo repetirlo

1. `arnes/estados.sh` saca los libros; copia `arnes/foto.mjs` a la raíz y córrelo con el `ts-hook`; luego `python3 arnes/oraculo.py LIBROS SALIDA [-v]`.
2. `arnes/asesor-vs-central.mjs SALIDA` saca lo que dice el Asesor en cada libro.
3. Libros del Asesor, bancos y pruebas: los guiones de `duet/asesor-queda/arnes/`.
