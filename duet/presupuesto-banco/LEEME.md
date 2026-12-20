# Banco de presupuesto por categoría · duet/presupuesto-banco

**Qué es.** Un banco sin código: la especificación completa de la pieza de presupuesto por categoría y el banco de pruebas ejecutable que fija su comportamiento al centavo. No trae el módulo: cuando la casa construya la pieza, este banco es su examen de entrada, y cualquier construcción que no dé estos números no cumple la especificación.

**Nota de origen.** Lo construyó el relevo de la casa de esta línea, bajo el cambio de modo ordenado por Oscar el 2026-12-20, como la segunda pieza de su cola tras el corpus de libros corruptos.

**Nota de la v1.1.** La v1 (rama `duet/presupuesto-banco-v1`) recibió el voto SÍ del Juez · Círculo ❄️, con una dirección para la cola: la especificación no decidía la fecha imposible, y con `hasta` en 2027-01-31 una línea «2026-12-32» entraba al periodo por formato y rango de texto, y su gasto se aplicaba. Esta v1.1, en rama nueva desde la v1, trae la cerca que lo decide (la cerca 11 de la especificación, con su falta nombrada `fecha`) y el caso 15 del banco que la fija. Nada más cambió: los 14 casos de la v1 quedan con sus cifras intactas.

**Nota de la v1.2.** El banco adverso de los módulos nuevos dejó tres ataques sin cerca, el Juez · Círculo ❄️ los falló al sellarlo y el comandante firmó los tres fallos. Esta v1.2, en rama nueva desde la v1.1, los trae dentro: la cerca 12 (el monto no finito no entra y se nombra, con su falta `monto`), la cerca 13 (la identidad de cuenta normalizada, escrita con su forma exacta, la misma para la casa) y la cerca 14 (la tabla del tipo alineada con la de liquidez: el código de crédito vale en sus dos escrituras). Los casos 16 a 18 los fijan. Los 15 de la v1.1 quedaron intactos.

**Nota de la v1.3.** La v1.1 del banco de consejos demostró que faltaba este caso, y el comandante lo ordenó en su cola: la fecha de referencia que cae en un mes corto se desplaza al último día de ese mes (la cerca 15), y el caso `mes-corto-ajustado` la fija, con el gasto del último día dentro del periodo solo por el ajuste. Esta versión se apila sobre la v1.2 cerrada como v1.3, porque la rama con el nombre v1.2 ya existe y está cerrada con los tres fallos firmados; la orden la nombraba v1.2 y la colisión va declarada en el parte. Los 18 casos anteriores quedaron intactos.

## Contenido

- `ESPECIFICACION.md`: la especificación entera: entrada, salida, catorce cercas, las faltas nombradas y la frontera con derivadas, horizonte, la reconciliación y los sobres.
- `tipos.ts`: las formas de la entrada y la salida, con los dos añadidos declarados sobre la línea plana de los módulos hermanos (`categoria` y `tasas`).
- `banco.ts`: 19 casos con la salida esperada fijada a mano, al centavo. Todos los nombres son inventados y todos los libros son de juguete.
- `verificar.ts`: la cuenta de referencia del banco. Recomputa cada caso desde la especificación, sin leer el esperado, para comprobar que lo fijado a mano es lo que la especificación manda. No es el módulo futuro: no produce textos para una persona y no pretende integrarse; su único oficio es que el banco no se contradiga a sí mismo.
- `banco.test.ts`: la suite del banco: los 19 casos exactos, los invariantes de totales y conteos sobre todos los casos, y la pureza de la cuenta.

## Decisiones que la especificación declara y la casa puede firmar o cambiar en un solo lugar

- El umbral de `cerca_del_tope` es 80 sobre el porcentaje ya redondeado (cerca 6). El caso `cerca-y-redondeo` fija el borde: 79,995 redondea a 80,00 y el estado es `cerca_del_tope`.
- Cuentan como gasto `gasto` y el código de crédito en sus dos escrituras; el abono no cuenta y el ingreso no resta (cercas 1 y 14).
- El gasto sin presupuesto se reporta aparte y nunca se mezcla con los totales contra tope.
- Ante un duplicado vale el primer tope; el segundo se nombra (cerca 7).

## Huecos declarados

- La categoría de una línea entra por su campo `categoria`. Cómo llega ese campo al libro real (la atadura de los sobres a categoría o a mano, ya viva en la app) es integración de la casa, no de este banco; la frontera está escrita en la especificación.
- La resta de devoluciones queda fuera de esta versión por decisión declarada (cerca 1): si la casa la quiere, es una versión nueva de la especificación y del banco, no un parche.
- El banco no fija los textos de las faltas, solo su `dato` y su índice cuando es por línea: los textos son del módulo y de la voz de la casa.
- El banco es de un solo periodo y una sola moneda de reporte por corrida; presupuestos que cambian a mitad de periodo no están especificados.

## Pruebas

`banco.test.ts`, 8 de 8 al momento de entregar esta v1.3 con `node --test`: los 19 casos recomputan exactos contra lo fijado a mano, y los invariantes (totales como suma de categorías, gasto sin presupuesto separado, conteos que cuadran con las faltas de tasa y de monto, estado `pasado` solo cuando el gastado supera el tope) se cumplen en todos los casos. Tipos en estricto sin errores.
