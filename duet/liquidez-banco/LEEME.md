# Banco de liquidez comprometida · duet/liquidez-banco

**Qué es.** Un banco sin código: la especificación completa de la pieza de liquidez comprometida y el banco de pruebas ejecutable que fija su comportamiento al centavo. No trae el módulo: cuando la casa construya la pieza, este banco es su examen de entrada, y cualquier construcción que no dé estos números no cumple la especificación.

**Nota de origen.** Lo construyó el relevo de la casa de esta línea, bajo el cambio de modo ordenado por Oscar el 2026-12-20, como la tercera pieza de su cola, tras el corpus de libros corruptos y el banco de presupuesto por categoría.

**Nota de la v1.1.** La v1 (rama `duet/liquidez-banco-v1`) recibió el voto SÍ del Juez · Círculo ❄️, con la dirección repetida de la fecha imposible: el rincón también vivía en esta especificación, y un programa «2026-12-32» entraba a la ventana por rango de texto. Esta v1.1, en rama nueva desde la v1, trae la cerca que lo decide (la cerca 11 de la especificación, con su falta nombrada `fecha`, la misma dirección ya adoptada para el banco de presupuesto) y el caso 16 del banco que la fija. Nada más cambió: los 15 casos de la v1 quedan con sus cifras intactas.

**Nota de la v1.2.** El banco adverso de los módulos nuevos dejó tres ataques sin cerca, el Juez · Círculo ❄️ los falló al sellarlo y el comandante firmó los tres fallos. Esta v1.2, en rama nueva desde la v1.1, los trae dentro: la cerca 12 (el monto no finito no entra y se nombra, con su falta `monto`, en el saldo y en el programa), la cerca 13 (la identidad de cuenta normalizada, escrita con su forma exacta, la misma para la casa) y la cerca 14 (la tabla del tipo alineada con la de presupuesto: el código de crédito queda fuera del saldo en sus dos escrituras). Los casos 17 a 20 los fijan. Los 16 de la v1.1 quedaron intactos.

**Nota de la v1.3.** La v1.1 del banco de consejos demostró que faltaba este caso, y el comandante lo ordenó en su cola: la fecha del programa que cae en un mes corto se ajusta a su último día, y el compromiso cuya fecha ajustada ya pasó, o pasa hoy, sale por vencido (la cerca 15), como la forma que el Asesor en vivo sostiene. Los casos 21 y 22 la fijan. El invariante del vencido de la suite se escribió de nuevo con la regla de la v1.3: anterior a hoy siempre vencido, posterior nunca, y en el día solo cuando la fecha fue ajustada. Esta versión se apila sobre la v1.2 cerrada como v1.3, porque la rama con el nombre v1.2 ya existe y está cerrada con los tres fallos firmados; la orden la nombraba v1.2 y la colisión va declarada en el parte. Los 20 casos anteriores quedaron intactos.

## Contenido

- `ESPECIFICACION.md`: la especificación entera: entrada, salida, catorce cercas, las faltas nombradas y la frontera con horizonte, derivadas, la reconciliación y el presupuesto por categoría.
- `tipos.ts`: las formas de la entrada y la salida, con el añadido declarado de `tasas` sobre la línea plana de los módulos hermanos.
- `banco.ts`: 22 casos con la salida esperada fijada a mano, al centavo. Todos los nombres son inventados y todos los libros son de juguete. El día de la pregunta de los casos es 2026-12-20 y la ventana cierra el 2026-12-31, salvo el caso 16, cuya ventana cierra el 2027-01-31 para que la trampa de texto sea real, y el caso 22, que pregunta el 2026-11-30 porque su caso es el día del ajuste.
- `verificar.ts`: la cuenta de referencia del banco. Recomputa cada caso desde la especificación, sin leer el esperado. No es el módulo futuro: su único oficio es que el banco no se contradiga a sí mismo.
- `banco.test.ts`: la suite del banco: los 22 casos exactos, los invariantes (libre como saldo menos comprometido, comprometido como suma de su lista, el vencido con la regla de la cerca 15, compromisos ordenados por fecha) y la pureza de la cuenta.

## Decisiones que la especificación declara y la casa puede firmar o cambiar en un solo lugar

- Compromete solo lo programado: una deuda sin programa no compromete en esta versión (cerca 2).
- Las entradas programadas se reportan y no suben el libre: la versión es conservadora a propósito (cerca 8).
- La cuenta cuyo saldo no se puede convertir no entra en nada, en vez de entrar a medias (cerca 4).
- El programa vencido sigue comprometiendo y sale marcado (cerca 3).

## Una cerca que nació del propio banco

Al construirlo, la primera cuenta de referencia creaba una posición vacía en otra moneda para la cuenta de un programa que había salido por su falta de tasa. La suite lo cazó contra el caso fijado a mano, la cuenta se corrigió, y la regla quedó escrita como cerca 7 de la especificación: un programa que sale por una falta no deja posición vacía. El caso `programa-sin-tasa` la fija para siempre.

## Huecos declarados

- La dirección de un programa se lee de su texto con las palabras de la casa. Si el libro real guarda la dirección de un programa en un campo propio, la integración de la casa lo alimenta ahí; este banco fija el comportamiento cuando la dirección viene en el texto o no viene, no el campo.
- El banco no fija los textos de las faltas, solo su `dato` y su línea o cuenta.
- Compromisos que no son líneas `programa` (cuotas de una deuda con calendario propio, por ejemplo) quedan fuera de esta versión por la cerca 2; si la casa los quiere, son una versión nueva de la especificación y del banco.
- Una cuenta con líneas en dos monedas se trata como dos posiciones, una por moneda; la inconsistencia de fondo es clase del auditor de consistencia, no de esta pieza.

## Pruebas

`banco.test.ts`, 8 de 8 al momento de entregar esta v1.3 con `node --test`: los 22 casos recomputan exactos contra lo fijado a mano y los invariantes se cumplen en todos. Tipos en estricto sin errores.
