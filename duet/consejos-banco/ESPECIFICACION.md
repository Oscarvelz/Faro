# Especificación: los cinco consejos deterministas · duet/consejos-banco

Esta es la especificación de una pieza futura de Faro: el parque de los consejos del Asesor. Dado lo que los módulos ya cerrados calcularon sobre el libro de una persona, decidir qué consejos deterministas se disparan, con sus cifras exactas, y nombrar todo dato que impida juzgar. Este documento manda sobre la pieza cuando se construya; el banco de esta carpeta (`banco.ts`) fija el comportamiento al centavo y al día, y cualquier construcción que no dé los números del banco no cumple la especificación.

Un consejo determinista no es una opinión ni un texto: es una regla cerrada sobre salidas ya calculadas. La pieza no escribe la frase que la persona lee (eso es voz del Asesor) y no calcula saldos, presupuestos ni hallazgos (eso ya lo hacen los módulos cerrados): consume sus salidas y decide disparos.

**Fecha de revisión de este banco: la llegada del paquete de integridad.** El banco deja los cinco consejos listos para construirse el día que el parque se levante; no se construye hoy.

## Entrada

```
evaluarConsejos(entrada)
```

- `hoy`: el día de la pregunta. La pieza no lee el reloj.
- `categorias`: la salida `porCategoria` del módulo de presupuesto (`duet/presupuesto`, cerrado), corrido para el periodo que se pregunta. Se consume su proyección `{ categoria, tope, gastado, porcentaje, estado }`.
- `cuentas`: la salida `porCuenta` del módulo de liquidez (`duet/liquidez`, cerrado), corrido con la ventana hasta el fin de mes del día de la pregunta. Se consume su proyección `{ cuenta, saldo, comprometido, libre, compromisos: [{ fecha, monto }] }`.
- `hallazgos`: los hallazgos del auditor de consistencia (`grok/consistencia`), en su proyección `{ clase, lineas }`, y `lineas`: las líneas del libro en su forma mínima `{ fecha, monto, cuenta }`, para nombrar el cobro.
- `metas`: las metas de la persona, `{ nombre, objetivo, ahorrado, fechaInicio, fechaLimite }`. **Ningún módulo cerrado produce esta forma hoy** (ver «Lo que falta»).
- `tarjetas`: las tarjetas con su día de corte, `{ cuenta, diaCorte, saldo }`. **Ningún módulo cerrado produce esta forma hoy** (ver «Lo que falta»).

Toda entrada es opcional por familia: lo que no se da no se juzga, y no produce ni consejo ni falta.

## Salida

- `consejos`: los consejos disparados, en el orden canónico de la ley (saldo negativo, categoría disparada, meta atrasada, cobro duplicado, tarjeta cerca del corte) y, dentro de cada tipo, por sujeto (cuenta, categoría o nombre; en el duplicado, por su primera línea). Cada consejo trae su tipo y sus cifras, en las formas de `tipos.ts`.
- `faltas`: cada dato presente pero injuzgable, nombrado con su índice dentro de su propia lista. El banco fija el `dato` y el índice; el texto lo pone la pieza.
- `conteos`: los disparados en total y por tipo.

## Los cinco consejos y sus cercas

1. **Saldo negativo antes de fin de mes** (`saldo_negativo`), sobre la liquidez. Dispara por cada cuenta con `libre < 0` en la ventana de fin de mes. Trae saldo, comprometido y libre, y el **día del cruce**: la primera fecha en que los compromisos de la cuenta, sumados en orden de fecha, pasan a su saldo. Si el saldo ya es negativo sin compromisos, el cruce es `null` y `yaNegativo` es `true`. La pieza no proyecta nada: lee la salida de la liquidez tal como salió.
2. **Categoría disparada contra su presupuesto** (`categoria_disparada`), sobre el presupuesto. Dispara por cada categoría en estado `pasado`, con tope, gastado, exceso (gastado menos tope) y porcentaje. El estado `cerca_del_tope` **no** dispara este consejo: es un aviso distinto que la ley no nombra entre los cinco, y este banco no lo convierte en disparo.
3. **Meta atrasada contra su ritmo** (`meta_atrasada`), sobre las metas. El ritmo es el **recto**: lo esperado hoy es el objetivo por los días transcurridos entre el total de días del plazo, al centavo. Dispara si lo ahorrado es menor que lo esperado. Trae esperado, atraso, días restantes y el **ritmo diario** que falta (lo que falta entre los días restantes, al centavo). Una meta cumplida no dispara. Una meta **vencida** sin cumplir dispara como vencida: el esperado es el objetivo entero, los días restantes son cero y el ritmo es `null`, porque ya no hay ritmo que la salve. Una meta con objetivo no finito o no positivo, ahorrado no finito o negativo, fechas que no son fechas reales, o límite no posterior al inicio, no se juzga: sale por su falta `meta`.
4. **Cobro duplicado sospechado** (`cobro_duplicado`), sobre el auditor. Dispara por cada hallazgo `duplicada_exacta` (certeza `hecho`) o `duplicada_cercana` (certeza `sospecha`), con las líneas del hallazgo y el cobro nombrado desde la primera línea del libro: su monto, su cuenta y su fecha. La certeza del auditor manda: lo cercano nunca se presenta como hecho. Los hallazgos de otras clases no son este consejo. Un hallazgo cuyas líneas no están en el libro dado no se aconseja: sale por su falta `hallazgo`.
5. **Tarjeta cerca del corte con saldo** (`tarjeta_cerca_del_corte`), sobre las tarjetas. Dispara si el saldo es mayor que cero y el corte siguiente cae a **cinco días o menos** del día de la pregunta. La fecha del corte siguiente se calcula con el día de corte ajustado al último día del mes cuando el mes no lo tiene (un corte el 31 cae el 30 en un mes de 30). Trae cuenta, saldo, fecha del corte y días que faltan. Una tarjeta con día de corte fuera de 1 a 31 o saldo no finito no se juzga: sale por su falta `tarjeta`.

## Cercas generales

6. **Ningún consejo dispara sobre un dato que falta.** Lo injuzgable se nombra por su falta y calla; lo ausente por familia ni siquiera se nombra, porque el parque sabe lo que alimenta.
7. **Al centavo y al día.** Cada cifra sale redondeada a dos decimales y cada fecha es una fecha real del calendario; la pieza no muta sus entradas y la misma entrada da la misma salida.
8. **Sin voz y sin cálculo ajeno.** La pieza no redacta frases (la voz es del Asesor) y no recalcula lo que un módulo cerrado ya calculó: si una cifra de entrada está mal, el error es del módulo que la produjo, y este banco lo detectaría contra sus casos, no lo corrige aquí.

## Lo que falta, por consejo

- **Saldo negativo:** nada de fondo. El parque debe correr la liquidez con la ventana hasta el fin de mes del día de la pregunta; el módulo existe y está cerrado. Si el parque la corre con otra ventana, este consejo lee esa ventana y el nombre «antes de fin de mes» deja de ser verdad: la ventana correcta es deber del parque, declarado aquí.
- **Categoría disparada:** nada. El módulo de presupuesto está cerrado y su salida trae el estado.
- **Meta atrasada:** falta la fuente de metas. Ningún módulo cerrado produce `{ nombre, objetivo, ahorrado, fechaInicio, fechaLimite }`: las metas viven hoy en los datos de la persona sin una pieza que las entregue en esta forma. El parque necesita ese lector antes de que este consejo pueda disparar sobre datos reales; la regla, sus cifras y sus cercas quedan fijadas aquí desde hoy.
- **Cobro duplicado:** falta el asiento del auditor. El auditor existe en su rama (`grok/consistencia`, PR sin fusionar) y este banco consume su forma de hallazgo; el día que su asiento lo traiga al libro vivo, el consejo dispara sin cambiar una línea de esta especificación.
- **Tarjeta cerca del corte:** faltan dos datos. El día de corte no vive en el libro ni en ningún módulo: es un dato de la tarjeta que el parque debe guardar. Y el saldo de la tarjeta no sale de la liquidez, porque su ley firmada excluye la deuda y la compra a crédito del saldo: el parque necesita la lectura de deudas (compras a crédito y abonos por cuenta) en esta forma antes de que el consejo dispare sobre datos reales.

## El banco

21 casos en `banco.ts`, cada uno con su salida esperada escrita a mano: por consejo, su disparo, su no disparo y su dato injuzgable; la meta al ritmo, la cumplida y la vencida; el duplicado como hecho y como sospecha; el corte ajustado y el lejano; los cinco disparando juntos en su orden; y la entrada vacía. Los dos casos del corte ajustado al mes corto (el 31 que cae el 30 de noviembre y el 28 de febrero) llegaron con la v1.1, con la dirección del Juez · Círculo ❄️ al cerrar la v1: la regla estaba declarada y la cuenta la cumplía, y ningún caso la fijaba porque los 19 corrían con el día de la pregunta en diciembre. `verificar.ts` recomputa cada caso desde esta especificación sin leer el esperado; si una cifra fijada a mano no es la que la especificación manda, la suite del banco cae y el banco no se entrega.
