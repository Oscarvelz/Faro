# Especificación: liquidez comprometida · duet/liquidez-banco

Esta es la especificación de una pieza futura de Faro: dado el libro de movimientos y un día de pregunta, separar el dinero que una cuenta tiene del dinero que ya está comprometido, porque no es lo mismo tener 1.000 que tener 1.000 con 800 ya hablados. La pieza dice, por cuenta, el saldo a hoy, cuánto de ese saldo está comprometido por programas dentro de una ventana, y cuánto queda libre de verdad. Este documento manda sobre la pieza cuando se construya; el banco de esta carpeta (`banco.ts`) fija el comportamiento al centavo.

## Entrada

```
liquidezComprometida(libro, opciones)
```

- `libro`: líneas con la forma plana de los módulos hermanos (`fecha`, `monto`, `moneda`, `tipo`, `cuenta`, `hacia`, `nota`), con un añadido declarado: `tasas`, las tasas que el libro guarda en ese movimiento, como en la reconciliación.
- `opciones.hoy`: el día de la pregunta. La pieza no lee el reloj.
- `opciones.hasta`: el fin de la ventana de compromisos, dentro.
- `opciones.moneda`: la moneda de reporte; todas las cifras de la salida van en ella.
- `opciones.tasas`: tasas dadas para convertir saldos y programas que no traen la suya. Solo pares directos.

## Salida

- `porCuenta`: una entrada por cuenta y moneda, en el orden en que aparecen: `saldo` a hoy convertido a la moneda de reporte, `comprometido` (la suma de sus compromisos de la ventana), `libre` (saldo menos comprometido, negativo si lo comprometido pasa al saldo), `estado` (`cubierta` o `descubierta`), la lista de `compromisos` ordenada por fecha (cada uno con su línea en el libro, su fecha, su monto ya convertido y si está `vencido`), y sus `entradasProgramadas`.
- `totales`: saldo, comprometido y libre sumados solo sobre las cuentas que entraron enteras.
- `faltas`: cada dato que faltó, nombrado (cercas 4, 5, 6, 11 y 12). El banco fija el `dato` y la línea o la cuenta; el texto lo pone el módulo.
- `conteos`: líneas del libro, líneas que entraron en algún saldo, programas cargados en la ventana, programas fuera de la ventana y líneas futuras que no son programa.

## Cercas

1. **El saldo se lee a hoy, con la ley de signos de la casa.** Suman ingreso, ahorro, venta y remesa recibida; restan gasto, abono y remesa enviada; préstamo, remesa y mover firman por la dirección que la propia línea dice, con las palabras de la casa en los dos idiomas; un mover con cuenta de destino resta en el origen y suma en el destino; deuda y compra a crédito no son saldo de una cuenta de dinero. Las líneas de tipo `programa` nunca entran en el saldo: son planes, no movimientos. Una línea futura que no es programa no es saldo ni compromiso en esta versión, y se cuenta en `futurasNoPrograma`.
2. **Compromete solo lo programado.** Un compromiso es una línea `programa` de salida con fecha hasta `hasta`, cargada a su cuenta. La dirección del programa se lee de su propio texto con las palabras de dirección de la casa: si no dice si entra o sale, no entra y sale por su falta `direccion`. Lo no programado no compromete en esta versión: una deuda anotada sin programa no compromete nada aquí (caso `deuda-fuera`), y esa frontera es decisión declarada, no descuido.
3. **El vencido cuenta, y se marca.** Un programa con fecha anterior a hoy sigue comprometiendo: se debe y no se ha asentado. Sale en la lista con `vencido: true`. El que vence hoy cuenta y no sale vencido.
4. **La cuenta sin tasa no mezcla cifras a medias.** El saldo de una cuenta en otra moneda se convierte con las tasas dadas. Sin tasa para su saldo, la cuenta entera no entra: ni su saldo ni sus programas, y sale una sola falta `tasa` con su cuenta nombrada. Los totales solo suman cuentas que entraron enteras.
5. **Cada programa se convierte con su tasa.** Un programa en la moneda de reporte entra por su monto. En otra moneda, con la tasa que el propio programa guarda en su campo `tasas`; si no la trae, con la tasa dada en `opciones.tasas`. Sin ninguna, no entra y sale por su falta `tasa` con su línea. Nunca se invierte una tasa, nunca se encadena, nunca se toma la de otra línea ni la de hoy.
6. **Un programa sin cuenta no se carga a nadie.** Sale por su falta `cuenta`, con su línea.
7. **Un programa que sale por una falta no deja posición vacía.** La posición de una cuenta nace de sus movimientos de saldo o de un programa que entra de verdad. Un programa rechazado no crea una cuenta fantasma en la salida (esta cerca nació de una caída del propio banco al construirlo: el caso `programa-sin-tasa` la fija).
8. **Las entradas programadas se reportan y no suben el libre.** En esta versión la pieza es conservadora a propósito: una entrada programada sale listada en su cuenta, con su monto, y el libre no la cuenta. Contarla es una decisión de producto que, si la casa la toma, será una versión nueva de esta especificación y de este banco.
9. **Una cuenta puede nacer de un programa.** Un programa sobre una cuenta sin movimientos crea su posición con saldo cero: queda descubierta por el monto entero del compromiso (caso `programa-sin-saldo`).
10. **Al centavo y pureza.** Cada cifra sale redondeada a dos decimales; el redondeo se aplica a la salida. La pieza no muta sus entradas y la misma entrada da la misma salida.
11. **La fecha imposible no entra** (v1.1; la v1 no lo decidía y el Juez · Círculo ❄️ lo señaló, con la misma dirección ya adoptada para el banco de presupuesto: el rincón es de la línea entera). Una línea cuya fecha tiene la forma ISO pero no es una fecha real del calendario (el 32 de diciembre, el 30 de febrero, el 29 de febrero de un año no bisiesto) no entra en nada: no es saldo, no es compromiso, no cuenta en `futurasNoPrograma` ni en `programasFueraDeVentana`, y sale por su falta `fecha`, nombrada con su índice, sea movimiento o programa. El rango de texto no la salva: `2026-12-32` es menor que `2027-01-31` como texto y aun así no es un día. Una fecha que ni la forma tiene se trata como en la v1 (fuera de la ventana si es programa; fuera del saldo si no lo es): esa invalidez es clase del auditor de consistencia, no de esta pieza.
12. **El monto no finito no entra** (v1.2; fallo del banco adverso, sellado por el Juez · Círculo ❄️ y firmado por el comandante). Una línea cuyo monto no es un número finito (no es un número, o es infinito) no entra: no es saldo, no es compromiso, no cuenta en `enSaldo` ni en los conteos de programas, y sale por su falta `monto`, nombrada con su índice, sea movimiento o programa. Sin esta cerca, un monto así entraba al saldo y lo volvía no finito en silencio, y la cuenta entera salía con cifras rotas sin que nadie lo nombrara.
13. **La identidad de la cuenta es una sola para la casa** (v1.2; el mismo fallo firmado). La identidad de una cuenta es su nombre escrito en su forma normalizada exacta: recortado al principio y al final, con los espacios internos corridos colapsados a uno solo, sin acentos y en minúsculas. Dos escrituras con la misma identidad son la misma cuenta: sus movimientos suman en una sola posición y sus programas le cargan a esa posición (caso `cuenta-identidad-normalizada`). El nombre que se muestra es el de la primera escritura que se ve, recortado. La misma forma rige en el presupuesto por categoría. La identidad no se unifica por invención: un nombre distinto en su forma normalizada es otra cuenta, aunque se parezca.
14. **La tabla del tipo es la de la casa, alineada** (v1.2; el mismo fallo firmado). El código de crédito queda fuera del saldo en sus dos escrituras, `compra_credito` y `compra_a_credito`, porque la tabla de esta pieza es la misma que la del presupuesto por categoría: lo que en una pieza queda fuera del saldo, en la otra es gasto de categoría, y ninguna escritura del mismo código da un resultado en una pieza y otro en la otra (caso `tipo-frase-credito-fuera`).

## Frontera

- **Con horizonte:** horizonte proyecta cuándo se acaba el dinero de una cuenta a su ritmo de gasto. Esta pieza no proyecta ningún ritmo ni ninguna fecha de fin: lee los programas que el propio libro ya trae, dentro de una ventana dada. Si no hay programa, no hay compromiso aquí, aunque el ritmo de gasto exista.
- **Con derivadas:** las derivadas calculan cifras del libro (saldos, ritmos, sumas). El saldo de esta pieza se lee con la misma ley de signos, pero la pregunta es otra: no cuánto hay ni a qué ritmo sale, sino cuánto de lo que hay ya está hablado.
- **Con la reconciliación:** la reconciliación separa el neto real del efecto cambiario en un periodo pasado. Esta pieza mira de hoy hacia adelante dentro de su ventana, y no mide efecto cambiario: convierte con tasas dadas o propias solo para cargar cada compromiso en la moneda de reporte.
- **Con presupuesto por categoría:** el presupuesto mide gasto ya ocurrido contra topes que la persona fijó. Esta pieza mide dinero de hoy contra salidas ya programadas. Un gasto pasado no compromete, y un programa no es un tope: son dos preguntas distintas sobre el mismo libro.

## Lo que el banco fija

20 casos en `banco.ts`, cada uno con su salida esperada escrita a mano: el caso base, la cuenta descubierta, el programa fuera de la ventana, el vencido y el que vence hoy, la entrada programada que no sube el libre, dos cuentas, la cuenta en otra moneda con sus tasas, el saldo sin tasa que excluye la cuenta entera, el programa sin tasa, el traspaso dentro del saldo, la ausencia de programas, el programa sin cuenta, la deuda que no compromete, el programa que crea su posición sin saldo y el programa con fecha imposible. La v1.2 añadió cuatro: el monto no finito en una línea de saldo, el monto infinito en un programa, la cuenta nombrada con dos escrituras que es una sola, y el código de crédito escrito como frase, que tampoco es saldo. Los 16 de la v1.1 quedaron intactos. `verificar.ts` recomputa cada caso desde esta especificación sin leer el esperado; si una cifra fijada a mano no es la que la especificación manda, la suite del banco cae y el banco no se entrega.
