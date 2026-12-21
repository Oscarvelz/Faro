# Especificación: el universo restante de consejos · duet/consejos-universo

Esta pieza es la sucesora del parque de los cinco consejos (`duet/consejos`, cerrada): consume las mismas salidas de los módulos cerrados, en proyecciones que esta especificación declara, y decide los disparos del resto del universo que el mapa de esta carpeta (MAPA.md) declara construido. No sustituye a los cinco ni cambia una de sus cercas: el parque corre las dos piezas y cada una responde por las suyas. Lo mapeado y no construido vive en el mapa con su hueco; esta especificación manda solo sobre lo construido.

## Entrada

```
evaluarUniverso(entrada)
```

- `hoy`: el día de la pregunta. La pieza no lee el reloj.
- `categorias`: la salida `porCategoria` del presupuesto, en la proyección de los cinco `{ categoria, tope, gastado, porcentaje, estado }`.
- `sinPresupuesto`: la lista `sinPresupuesto` de la salida del presupuesto, `{ categoria, gastado }`: el gasto por categoría sin tope declarado.
- `cuentas`: la salida `porCuenta` de la liquidez, con sus compromisos en la forma que la liquidez los entrega: `{ cuenta, saldo, comprometido, libre, compromisos: [{ fecha, monto, vencido, linea }] }`.
- `entradasProgramadas`: las entradas programadas de la ventana, juntadas por el parque con su cuenta: `{ cuenta, fecha, monto }`, ya convertidas a la moneda de reporte por la liquidez.
- `hallazgos` y `lineas`: los del auditor y el libro, en las proyecciones de los cinco.
- `metas` y `tarjetas`: las de los lectores, en las proyecciones de los cinco.

Toda entrada es opcional por familia: lo que no se da no se juzga, y no produce ni consejo ni falta.

## Salida

- `consejos`: en el orden canónico de esta pieza (categoría cerca del tope, gasto sin presupuesto, programa vencido, entrada programada, integridad del libro, meta cumplida, tarjeta con saldo a favor) y, dentro de cada tipo, por sujeto (en la integridad, por su primera línea). El orden entre esta salida y la de los cinco, al servirlas juntas, es del asiento del parque.
- `faltas`: el dato presente pero injuzgable, con su índice dentro de su propia lista. Esta pieza nombra una sola falta: `hallazgo`, la de la integridad cuya primera línea no está en el libro dado.
- `conteos`: los disparados en total y por tipo.

## Los consejos y sus cercas

1. **Categoría cerca del tope** (`categoria_cerca_del_tope`), sobre el presupuesto. Dispara por cada categoría en estado `cerca_del_tope` o `en_el_tope`, con tope, gastado, restante (tope menos gastado, al centavo) y porcentaje (el de la salida, o nulo con tope cero). El estado `pasado` no es este consejo: es el de los cinco.
2. **Gasto sin presupuesto** (`gasto_sin_presupuesto`), sobre el presupuesto. Dispara por cada categoría de la lista sin presupuesto con gastado mayor que cero, con su gastado. La lista la produce el módulo cerrado; esta pieza no decide qué es gasto.
3. **Programa vencido** (`programa_vencido`), sobre la liquidez. Dispara por cada compromiso con su marca `vencido` en verdadera, con su cuenta, su fecha, su monto y su línea. La marca la pone la liquidez contra su hoy; esta pieza la lee.
4. **Entrada programada** (`entrada_programada`), sobre la liquidez. Dispara por cada entrada programada con fecha de hoy en adelante, con su cuenta, su fecha y su monto. La de fecha pasada no se anuncia como futura: ya no es una entrada que viene. Este consejo no sube ningún libre ni promete saldo: dice que la entrada está programada, que es lo que la salida dice.
5. **Integridad del libro** (`integridad_del_libro`), sobre el auditor. Dispara por cada hallazgo de las clases `fecha_invalida`, `fecha_futura`, `monto_roto`, `remesa_sin_direccion`, `cuenta_en_dos_monedas` y `prestamo_sin_nombre`, con la certeza del auditor (hecho en todas, sospecha en la cuenta en dos monedas) y los datos de la primera línea del hallazgo que la línea trae: su monto si es finito, su cuenta si la nombra y su fecha si la trae. Las clases de duplicado no son este consejo: son el de los cinco. Un hallazgo cuya primera línea no está en el libro dado sale por su falta `hallazgo`.
6. **Meta cumplida** (`meta_cumplida`), sobre las metas. Dispara por cada meta juzgable (objetivo finito y positivo, ahorrado finito) con ahorrado mayor o igual que el objetivo, con nombre, objetivo y ahorrado. La meta injuzgable no es de esta pieza: su falta es de los cinco, y aquí calla.
7. **Tarjeta con saldo a favor** (`tarjeta_con_saldo_a_favor`), sobre las tarjetas. Dispara por cada tarjeta con saldo finito menor que cero, con su cuenta y el saldo a favor (el absoluto del saldo, al centavo). La tarjeta injuzgable no es de esta pieza: su falta es de los cinco, y aquí calla.

## Cercas generales

8. **Ningún consejo dispara sobre un dato que falta**, como en los cinco: lo injuzgable con falta nombrada en esta pieza se nombra; lo que es falta de los cinco, aquí calla y lo nombra su pieza.
9. **Al centavo y al día, sin proyectar.** Cada cifra sale redondeada a dos decimales; la pieza no proyecta, no suma entre familias y no lee el reloj; no muta sus entradas y la misma entrada da la misma salida.
10. **La voz va con la pieza.** Cada consejo construido aquí trae su frase en `voz.ts`, en español e inglés y bajo las mismas leyes que la voz de los cinco; un consejo sin voz no está construido, está mapeado.

## El banco

19 casos en `banco.ts`, cada uno con su salida esperada escrita a mano contra esta especificación: por consejo, su disparo y su no disparo; la integridad en sus seis clases, con su certeza y su falta; y los siete disparando juntos en su orden. `casos-voz.ts` fija la frase de cada consejo distinto que el banco produce, en los dos idiomas.
