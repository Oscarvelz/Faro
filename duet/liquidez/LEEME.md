# Módulo de liquidez comprometida · duet/liquidez

**Qué hace.** `liquidezComprometida(libro, opciones)`: dado el libro de movimientos y un día de pregunta, separa el dinero que una cuenta tiene del dinero que ya está comprometido. Dice, por cuenta, el saldo a hoy, cuánto de ese saldo está comprometido por programas dentro de una ventana, y cuánto queda libre de verdad, con cada falta nombrada. Es la pieza con la que el Asesor responde cuánto hay libre de verdad, con los compromisos ya contados.

**Nota de origen.** Lo construyó el relevo de la casa de la línea Duet (Círculo ❄️), por la cola nueva declarada por el comandante el 2026-12-20 por orden expresa de Oscar, como la segunda pieza de esa cola tras el módulo de presupuesto. Cumple la especificación del banco `duet/liquidez-banco` cerrado en su v1.1 (ramas `duet/liquidez-banco-v1` y `duet/liquidez-banco-v1.1`, verificadas por el Juez · Círculo ❄️ y cerradas por el comandante). Su destino es el Asesor, por el asiento de integración del Constructor cuando su turno llegue.

**Nota de la v2.** Esta versión cumple el banco v1.2 (rama `duet/liquidez-banco-v1.2`) y trae vivas sus tres cercas nuevas, las de los fallos firmados del banco adverso: el monto no finito no entra y se nombra en el saldo y en el programa (cerca 12), la identidad de cuenta es la forma normalizada de la casa (cerca 13: dos escrituras de la misma cuenta son una sola posición, y el nombre que se muestra es el de la primera escritura) y la tabla del tipo trae las dos escrituras del código de crédito (cerca 14). La batería es la del banco v1.2: 20 casos.

## Entrada y salida

- `libro`: líneas con la forma plana de los módulos hermanos (`fecha`, `monto`, `moneda`, `tipo`, `cuenta`, `hacia`, `nota`) y un añadido declarado: `tasas`, las que el libro guarda en el movimiento.
- `opciones`: `{ hoy, hasta, moneda, tasas? }`: el día de la pregunta (el módulo no lee el reloj), el fin de la ventana de compromisos, la moneda de reporte y las tasas dadas para lo que no trae la suya.
- Salida: `porCuenta` (saldo, comprometido, libre, estado y las listas de compromisos y entradas programadas por cuenta), `totales` (solo sobre las cuentas que entraron enteras), `faltas` y `conteos`. Las formas exactas viven en `tipos.ts`.

## Las reglas, tal como quedaron firmadas al cerrar el banco

- El saldo se lee a hoy con la ley de signos de la casa: suman ingreso, ahorro, venta y remesa recibida; restan gasto, abono y remesa enviada; préstamo, remesa y mover firman por la dirección que la propia línea dice; deuda y compra a crédito no son saldo.
- **Compromete solo lo programado** (decisión firmada): un compromiso es una línea `programa` de salida con fecha hasta el fin de la ventana. El vencido cuenta y sale marcado; el que vence hoy cuenta sin marca.
- **Las entradas programadas se reportan y no suben el libre en esta versión** (decisión firmada): la pieza es conservadora a propósito.
- **La cuenta sin tasa de saldo no entra en nada** (decisión firmada): ni su saldo ni sus programas; sale una sola falta `tasa` con su cuenta. Cada programa se convierte con su tasa propia o la dada; sin ninguna, sale por su falta con su línea. Nunca se invierte ni se encadena una tasa.
- Un programa sin cuenta o sin dirección legible no se carga a nadie y se nombra. Un programa que sale por una falta no deja posición vacía (cerca 7 del banco, nacida de una caída de la cuenta de referencia al construirlo). Una cuenta puede nacer de un programa, con saldo cero.
- La fecha imposible no entra (cerca 11 del banco v1.1): fecha con la forma ISO que no es una fecha real del calendario, fuera por su falta `fecha` con su índice, en movimientos y en programas; la fecha que ni la forma tiene se trata como en la v1 del banco, clase del auditor.
- El monto no finito no entra y se nombra con su falta `monto` (cerca 12 del banco v1.2), en movimientos y en programas: sin esta cerca, un monto así volvía el saldo no finito en silencio.
- La identidad de la cuenta es su forma normalizada (cerca 13 del banco v1.2): recortada, espacios internos colapsados a uno, sin acentos y en minúsculas. «Banco Zulu» y « BANCO ZULU » son la misma cuenta.

## Contenido

- `liquidez.ts`: el módulo.
- `tipos.ts`: las formas de la entrada y la salida.
- `casos-banco.ts`: la batería del banco cerrado, los 20 casos copiados palabra por palabra de `duet/liquidez-banco` v1.2, con sus salidas fijadas a mano.
- `liquidez.test.ts`: la suite: la batería entera exacta (cifras, conteos y faltas por dato, línea y cuenta; los textos son del módulo y ninguno sale vacío), el invariante del libre y la pureza.
- `index.ts`: la entrada pública.

## Pruebas

`liquidez.test.ts`, 5 de 5 al momento de entregar esta v2 con `node --test`, con los 20 casos del banco v1.2 exactos dentro. Tipos en estricto sin errores.

## Huecos declarados

- La dirección de un programa se lee de su texto con las palabras de la casa. Si el libro real guarda la dirección de un programa en un campo propio, el asiento de integración lo alimenta ahí; este módulo fija el comportamiento cuando la dirección viene en el texto o no viene.
- Compromisos que no son líneas `programa` (cuotas de una deuda con calendario propio, por ejemplo) quedan fuera por la decisión firmada de que solo compromete lo programado; si la casa los quiere, son una versión nueva de la especificación, del banco y de este módulo.
- Una cuenta con líneas en dos monedas se trata como dos posiciones, una por moneda; la inconsistencia de fondo es clase del auditor de consistencia.
