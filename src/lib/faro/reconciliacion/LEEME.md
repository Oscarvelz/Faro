# Reconciliación bimoneda · duet/reconciliacion

**Qué hace.** Dado el libro de movimientos, una moneda de reporte y un periodo que ya pasó, separa dos cosas que un saldo mezclado esconde: cuánto del cambio en el dinero fue ingreso o consumo real, y cuánto fue solo el tipo de cambio moviéndose. La salida trae, por posición (cuenta y moneda), por cuenta y en total, el neto real del periodo en la moneda de reporte y el efecto cambiario aparte, con cada falta nombrada.

**Nota de origen y de versión.** La v1 la entregó el Duet real en la rama `duet/reconciliacion-v1`. Esta v2 la ejecutó el relevo de la casa de esta línea, en la rama `duet/reconciliacion-v2` desde la v1, con las dos curas falladas por el comandante el 2026-12-20 tras el voto NO del Juez · Círculo ❄️: la conversión que divide entre la cotización misma (cura de la centésima) y este LEEME completo. Ninguna cura bajó la vara ni tocó un número del banco sellado del juez.

## Entrada

```ts
reconciliar(libro, opciones)
```

- `libro`: las líneas, con la forma plana de los módulos hermanos: `fecha`, `monto` (se lee su valor absoluto, a lo sumo dos decimales; el sentido lo da el tipo), `moneda`, `tipo`, `cuenta`, `hacia`, `nota`, y tres añadidos declarados de este módulo: `tasas` (las tasas que el libro guarda en el propio movimiento), `monedaHacia` (la moneda de entrada de un traspaso entre cuentas de distinta moneda; sin ella, la misma que `moneda`) e `id` (un identificador del movimiento, solo para nombrarlo en las faltas).
- `opciones.moneda`: la moneda de reporte.
- `opciones.desde` y `opciones.hasta`: el periodo, los dos extremos dentro. Las líneas posteriores a `hasta` no se leen, aunque estén rotas.
- `opciones.tasasCierre` y `opciones.tasasApertura`: las tasas de cierre y de apertura, opciones explícitas de la entrada, con que se valoran los saldos al final y al inicio del periodo. Solo se piden cuando el saldo correspondiente es distinto de cero y la moneda no es la de reporte.

## Salida

- `cuentas`: por cada cuenta, sus `posiciones` (una por moneda): saldo inicial y final en su moneda, la tasa de apertura y de cierre aplicadas, los dos saldos valorados en la moneda de reporte, entradas, salidas y traspasos del periodo a su tasa propia, el `netoReal`, el `efectoCambiario` y si la posición quedó `completa`. Y por cuenta, el neto real, el efecto y los valores sumados.
- `total`: entradas, salidas, traspasos (siempre cero: cerca D-2), neto real, efecto cambiario y valores inicial y final.
- `faltas`: cada dato que faltó, nombrado con su clase (`tasa`, `tasa_cierre`, `tasa_apertura`, `signo`, `cuenta`, `linea_ilegible`), su línea o su cuenta, su par de monedas cuando es de tasa, y su explicación.
- `lineas`: los conteos de lectura (del libro, del periodo, posteriores, fuera del saldo).
- `declaraciones`: las reglas de cálculo, dentro de la propia salida, en los términos de la sección siguiente.

## Las seis declaraciones

**D-1 · La tasa es la del libro, y se aplica en el sentido que el reporte necesita.** Cada movimiento se convierte a su tasa propia: la que el libro guarda en la línea, en el par directo que el reporte pide. Cuando el reporte va contra el sentido de la cotización (el libro cotiza 36,5 NIO por dólar y el reporte es en dólares), la conversión **divide entre la cotización misma del libro**: es la tasa propia aplicada en el sentido necesario, exacta, y no la multiplicación por un recíproco redondeado que el libro nunca declaró. Si el libro guarda las dos direcciones de un par, manda la directa. La forma de guardado sigue siendo la dirigida, a lo sumo seis decimales; la aritmética de conversión no redondea a través de ella. Lo que la ley prohíbe, aclarada por el fallo del comandante del 2026-12-20, es inventar una tasa para un par que el libro no cotiza, encadenar dos tasas para fabricar una tercera, y tomar la tasa del vecino o una de fuera. La tasa de apertura o de cierre que la salida reporta es la cotización guardada que se aplicó: la directa, o la inversa entre la que se dividió; nunca un recíproco calculado.

**D-2 · Cada traspaso cuenta una sola vez, y la pierna huérfana no es un traspaso.** Un traspaso completo (línea `mover` o `transferencia` con su cuenta de destino en `hacia`) es un solo evento con un solo valor, el de su tasa propia: sale de una cuenta y entra en la otra por ese mismo valor, y en el total se anula. Si el traspaso cambia de moneda, la pierna de entrada se convierte con la tasa propia de la línea entre las dos monedas; sin esa tasa en ninguna de sus dos direcciones cotizadas, el traspaso sale de las dos cuentas por su falta nombrada y las dos posiciones quedan marcadas incompletas. Un traspaso con destino pero sin cuenta de salida sale entero por su falta `cuenta`, sin tocar ninguna cuenta. **La pierna huérfana** (una línea `mover` o `transferencia` sin `hacia`: el libro anotó una sola pierna del traspaso) no se trata como traspaso: firma por la dirección que su propio texto dice, como un movimiento externo de su única cuenta, entra en sus entradas o salidas a su tasa propia y **no se anula en el total**. El módulo no inventa la cuenta que falta ni la otra pierna, y no la empareja con ninguna otra línea.

**D-3 · El efecto cambiario sale de la identidad.** Efecto = saldo final valorado a la tasa de cierre, menos saldo inicial valorado a la tasa de apertura, menos el neto real. Las tasas de apertura y de cierre son opciones explícitas de la entrada; el módulo no busca ninguna fuera del libro y de la entrada, y la tasa propia de un movimiento nunca hace de tasa de cierre. Si falta la tasa de apertura o de cierre que una posición necesita, su efecto sale `null` y la falta se nombra por posición; el neto real sale igual. Un saldo en cero no necesita tasa: vale cero a cualquier tasa.

**D-4 · La aritmética es en centavos enteros y redondea una sola vez.** Los montos se leen a centavos y las tasas a millonésimas; cada conversión, multiplique o divida, redondea una sola vez, al centavo, la mitad lejos del cero. El efecto cambiario es el resto que hace cerrar la identidad de D-3 al centavo.

**D-5 · La falta se nombra y nada se inventa.** Un movimiento sin su tasa, sin signo dicho por la casa o sin cuenta no entra en ninguna cifra: sale en `faltas` con su índice, su id si lo trae y su par de monedas cuando es de tasa, y su posición queda marcada `completa: false`. Los signos son la ley de la casa (la de los módulos hermanos, 19 dic): ingreso, ahorro, venta y remesa recibida suman; gasto, abono y remesa enviada restan; préstamo, remesa y mover firman por la dirección que la propia línea dice, con las palabras de dirección de la casa en los dos idiomas; sin dirección no hay signo y la línea sale por su falta. Deuda y compra a crédito no entran: no son saldo de una cuenta de dinero, y se cuentan aparte. Una línea ilegible (fecha, monto o moneda que no se pueden leer) se nombra con su causa y queda fuera de toda cifra.

**D-6 · Esto reconcilia el pasado; no proyecta nada.** La pieza no calcula la fecha en que una cuenta se acaba (eso es de horizonte), ni derivadas del libro, ni saldos futuros bajo ningún supuesto. Tampoco audita la consistencia del libro: las contradicciones entre líneas son del auditor, no de esta pieza.

## Decisiones de forma

- La posición es cuenta por moneda: una cuenta con líneas en dos monedas tiene dos posiciones, y cada una se valora con su tasa. Las cuentas se agrupan por su clave (el nombre sin las palabras genéricas de la casa: «cuenta», «banco», «mi»…), como en los módulos hermanos.
- El saldo inicial de una posición suma sus líneas anteriores al periodo con su signo; su tasa propia no se usa para valorarlo: se valora a la tasa de apertura (D-3).
- Un libro de una sola moneda reconcilia trivial y válido: efecto cambiario cero, sin pedir ninguna tasa, y la salida lo declara.
- La función es pura: no lee el reloj, no muta la entrada y la misma entrada da la misma salida.

## Lo copiado

De `duet/horizonte/libro.ts` (rama `duet/horizonte-v1`, b8a2a10), sin cambios, como declara el encabezado de `libro.ts`: `GENERICAS`, `clave`, `SIGNO_H1`, `TIPOS_POR_DIRECCION`, `DIRECCION` y `direccionDeLinea`. `Linea`, `Tasa` y `Dinero` parten de los tipos de horizonte, con los añadidos declarados en `tipos.ts` (`tasas`, `monedaHacia`, `id`). `LineaLeida`, `leerLinea`, la aritmética de `centavos.ts`, las fechas y todo lo demás es nuevo de este módulo. En esta v2, los únicos archivos tocados son `centavos.ts` (la división exacta), `reconciliacion.ts` (la búsqueda de conversión y la declaración D-1 en la salida), `tipos.ts` y las pruebas de `cercas.test.ts` y `reconciliacion.test.ts` que fijaban la ley anterior, más este LEEME, que es nuevo.

## Frontera

Reconcilia un periodo que ya pasó, por posición, cuenta y total. No proyecta (horizonte), no deriva cifras nuevas del libro (derivadas), no mide gasto contra topes (presupuesto) ni dinero comprometido por programas (liquidez), y no audita contradicciones (el auditor de consistencia). Su única pregunta es cuánto del cambio fue real y cuánto fue el tipo de cambio.

## Pruebas

Cuatro archivos, 53 de 53 al momento de entregar esta v2 con `node --test`, y tipos en estricto sin errores:

- `reconciliacion.test.ts`: el caso a mano de dos monedas calculado al centavo (neto real total 7.161,84 NIO, efecto 275,02) y el redondeo.
- `cercas.test.ts`: una moneda trivial, ninguna tasa de fuera, el no encadenar, la división contra el sentido de la cotización con su ancla (56.575 NIO a 36,5 reportados en USD dan 1.550,00 exacto, donde el recíproco redondeado daba 1.549,99), la tasa directa que manda sobre la inversa, sin estado, la validación de la entrada y el autocontenido del módulo.
- `faltas.test.ts`: la falta de tasa por movimiento, apertura y cierre, signo, cuenta y líneas ilegibles.
- `traspaso.test.ts`: el traspaso entre monedas contado una vez, en sus tres monedas de reporte y sin su tasa.

El pronóstico de la v1 quedó registrado en `PRONOSTICO.md` por su autor y no se toca: es el registro de aquella entrega.

## Huecos declarados

- La conversión por división usa la cotización inversa guardada en la misma lista donde se buscó la directa (las tasas de la línea para los movimientos; las de apertura y cierre de la entrada para los saldos). No cruza listas: la tasa de una línea no valora saldos y la de cierre no convierte movimientos.
- Una tasa guardada con más de seis decimales no sirve, en ninguna dirección: sale por su falta con esa causa nombrada. La forma de guardado es parte del contrato de entrada.
- El emparejamiento de dos piernas huérfanas sueltas como si fueran un traspaso queda fuera, declarado en D-2: cada una firma por su dirección como movimiento externo.
