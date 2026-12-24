# Libro 1 · hogar en córdobas — el Asesor medido contra lo plantado

**Veredicto.** El Asesor sirve bien 618 de 1,000 turnos (61.8 %). 55 dan algo falso a la persona y 62 más dan una
cifra cierta pero de otra pregunta. Lo más grave está en la moneda: la tarjeta en dólares sale con signo de córdobas,
«$15» y «15 bucks» se asientan como córdobas, «dólares en córdobas» en inglés convierte al revés y «pesos» se convierte.

- Motor: Faro **1.3.1040** (rama `source` 65898ba2; `main` sirve la misma versión). Arnés del 22 dic + la libreta de la sesión (1.3.1036+).
- Libro: sintético, vista C$, hoy 20 nov 2026, tasa 36.70; salario C$18,000, ventas de nacatamales, remesa de la hija $150;
  tarjeta en dólares ($185.40), préstamo de la Cooperativa C$12,000, ahorros C$12,500. Verdad calculada del JSON (`verdad.py`), nunca de la salida.
- 10 perfiles × 100 turnos juzgados (los toques no cuentan). Preguntas escritas por mí, como tester, por el lente de cada perfil (Oscar, 14:08 UTC).
- El constructor no certifica su obra: el juez es automático y leí a mano todas las cifras falsas, las ajenas, los silencios y las clases de borrador.

## Números (preguntas v1.1, juez v2)
| | turnos | bien | consulta | mal | falsos |
|---|---|---|---|---|---|
| Total | 1,000 | 618 | 50 | 332 | 55 (+62 cifras de otra pregunta) |

Por perfil (% bien): P03 contador 73 · P06 deudas 69 · P01 madre 67 · P02 Spanglish 65 · P09 conversador 63 · P05 dedos rápidos 62 ·
P04 inglés 61 · P08 planificador 55 · P07 anotador 53 · **P10 remesas y cambio 50**.

Por territorio (% bien), del centro hacia afuera: A1 saldo 78 · A2 gasto 66 · A3 ingresos 50 · A4 ahorro 80 · A5 deudas 62 · A6 cambio 51 ·
B1 ¿me alcanza? 74 · B2 comparar 59 · B3 proyección 73 · B4 presupuesto 53 · C1 anotar 72 · C2 compuestos 31 · C3 borrar 64 ·
**C4 apartar 10** · C5 programar 81 · **C6 configurar 9** · C7 préstamos 73 · D1 hilos 57 · E1 consejo 67 · E2 trato 79.
Por forma: limpio 62 · corto 63 · largo 67 · desliz 60 · **pegado 38**. Tablas completas: `resultados/tablas-libro-1.md`.

## Pronóstico (14:15:38 UTC, sha e22671d6…)
Corrida registrada (preguntas v1, juez v1): 59.2 % bien, 11 de 20 territorios en banda, falsos 126 (banda 30–90: peor;
el juez v1 no separaba la cifra ajena). Final: 61.8 %, falsos 55, 14 de 20 en banda. Fuera: A6, B4, C2, C4, C6 peores; C5 mejor.
Erré el perfil peor (dije P02 o P07; fue P10) y la forma: el desliz solo baja 2 puntos, el pegado 24.

Cambios después de ver la salida (todos declarados, ninguno toca una cifra plantada):
1. Juez v2: separa CIFRA_AJENA (cifra cierta de otra pregunta) y NOENCONTRO (dice que no está y sí está) de la cifra falsa.
2. «¿cuánto tengo en total?» acepta también el neto (menos lo que debo): el Asesor responde el neto y es lectura válida.
3. Familias aceptadas: proyección acepta `sintesis`; consejo acepta `comparar` y `futuro`.
4. «ya pagué la luz» sin signo de pregunta también es un relato: pedir el monto cuenta bien.
5. Gramática del tester: 27 frases decían «de el», «a el» o «my daughter sent»; las corregí sin cambiar qué se pregunta.

## Hallazgos, del centro hacia afuera (conteos de este libro)
1. **Tarjeta en dólares con signo de córdobas (19, falsos).** «saldo de la tarjeta» → «debes C$185.40»; la deuda es $185.40 = C$6,804.18. En «cuánto debo» sí sale bien convertida. Vive en la familia `deudas`.
2. **Moneda del borrador (8, falsos).** «$15», «15 bucks», «received $50» se asientan en C$; en un compuesto con «$40 … y c$250», el segundo monto hereda la moneda del primero.
3. **Cambio (14 falsos).** «How much is 250 dollars in cordobas?» → «C$250 is $6.81» (al revés, 4 en inglés). «pesos» se convierte como córdobas (10): tu ley dice que nunca convierte solo.
4. **Ingresos (A3, 28 ajenas).** «cuánto saqué de las ventas» se lee como retiro de ahorros (18 con `ahorros`); «cuánto ingresé» da lo apartado; el ingreso por fuente (salario, nacatamales) responde el total.
5. **El mes del hilo y el mes pasado.** «el otro mes» responde este mes (9); «y el otro mes?» en hilo → «Ese cambio no logro aplicarlo» (7); «y last month» tras ingresos responde los gastos.
6. **No lo encuentra estando (28).** wifi, «house bills», golosinas, «light bill», «dog food», «the cooperative», el dólar de hoy («ese precio no está en tu libro»), «el presupuesto de X» cuando la categoría existe.
7. **Escribir el libro.** Borrar/corregir con referencia completa («quita la pulpería de este mes») pregunta «¿Cuál?» 13 de 36. Apartar pregunta de dónde salió (14; tu hueco 4). «guarda 500 del sueldo» se asienta como **ingreso** (4, falsos). Configurar: «cambia la tasa a 36.75» pregunta si fue gasto o ingreso (6), «pon el cambio en 36.80» se asienta como gasto de C$36.80 (3, falsos), «quiero un tope de 3000 en X» contesta «no tienes estimación» (7), el tope sin moneda pregunta la moneda (13; tu hueco 1).
8. **Anotar.** «compré las tortillas, 80 córdobas» cae en `confirmacion` («No: en este mes fueron C$17,036.63, no C$80», 6). «le di prestado 300 cords a mi primo» contesta «Del préstamo: $300. ¿Lo asiento?» sin borrador y en dólares (9). 32 borradores llevan la moneda como concepto («Cords pan queso», «C»). Lo anotado sin categoría no entra en «comida» al preguntar después (hilos de anotar y consultar).
9. **Silencios (133).** 31 en hilos, 22 en pegado («cuantodeboentotal», «ydetarjetaclasica»), «puedo spend 500 en…» (9), «dame un consejo», «cómo cierro el mes».

## Lo que NO verifiqué
- La app en vivo: corrí el motor en Node con el arnés; el oído descargable no corrió (los 133 silencios tendrían sus fichas si está bajado).
- Las 4 cabezas cargan como en la caja; la libreta va con un turno cada 20 s (no cruza la frontera de 30 min).
- La lengua del app es la del perfil (la caja usa la de la sesión), no la de cada mensaje.
- Juez automático: los BIEN no los leí uno por uno; los borradores no se juzgan por concepto ni categoría.
- Las preguntas son mías y ya vi la salida del libro 1; el libro 2 se escribe con el mismo generador y otro libro, pronóstico antes.

## Huecos de ley que esta corrida toca (no llené ninguno)
moneda de un monto sin marca (1) · origen al apartar (4) · «saqué» = ganancia o retiro · «total que tengo» = con o sin deudas ·
¿lo apartado es gasto? (acepté las dos) · ¿lo anotado sin categoría entra en la categoría que la persona nombra después?

## Después de la ley del 24 dic
Las claves de los seis puntos se ajustaron a la ley (ver `LEY-2026-12-24-claves.md`). Las cifras de arriba son las de la medición original; el rejuicio bajo la ley está en `resultados/*-ley-2026-12-24.*`.
