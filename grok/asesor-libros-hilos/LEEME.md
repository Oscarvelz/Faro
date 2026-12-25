# Libros de hilos del Asesor · estado antes de correr

Esto describe los seis libros de `libros/`, ya cerrados. El sello queda escrito antes de correr. No se corrió ningún turno contado contra el Asesor ni contra sus lectores.

## Qué es

Seis mundos inventados, M1 a M6, con 200 turnos cada uno. No hay personas ni datos reales.

Una sola versión declarada: Faro 1.3.1059.

- Fuente: `c2dac758e6f452373afb351daded2cc270150c5a`.
- `main`: `1356e74830209b2fd178f6cc1c9c2e1cb7faf250`.

Cada mundo trae su libro, sus turnos y sus claves. El detalle de cada mundo está en `MUNDOS.md`. El inventario de cifras está en `INVENTARIO.md`.

| Mundo | Quién es, en corto | Hoy | Vista | Movimientos | Turnos en inglés |
|---|---|---|---|---:|---:|
| M1 | Enfermera de turno de noche | 2026-11-18 | NIO | 250 | 31 |
| M2 | Panadera en casa, en Masaya | 2026-11-21 | USD | 460 | 34 |
| M3 | Conductor de entregas en Miami, con remesas a Estelí | 2026-11-19 | USD | 263 | 61 |
| M4 | Maestra de primaria en León, con clases por la tarde | 2026-11-24 | NIO | 331 | 20 |
| M5 | Estilista que renta una silla en Houston | 2026-11-20 | USD | 393 | 109 |
| M6 | Trabajador de finca de café cerca de Matagalpa, sin tarjetas | 2026-11-22 | NIO | 289 | 25 |

Los movimientos van de julio al día de hoy de cada mundo. Las tres tarjetas de fábrica (Chase, Wells Fargo y PayPal) están apagadas en los seis libros.

## Secciones A–H

Cada mundo reparte sus 200 turnos igual: A 45, B 45, C 25, D 25, E 30, F 12, G 13, H 5.

- **A. Preguntas elaboradas.** Una cifra, un sí o no, un nombre o una fecha, pedidos con condiciones: un concepto y un mes, exclusiones, dos partes, porcentajes, promedios, comparaciones. «Gasté» no lleva la cuota del préstamo ni el pago de tarjeta.
- **B. Hilos de seguimiento.** Todos los turnos de B siguen un hilo. Cambian de mes, cambian de tema y vuelven, usan «esa» o «la otra», piden la fuente o la otra moneda.
- **C. Agregar información.** Anotar un gasto o un ingreso, corregir lo recién dicho, y preguntar después de confirmar si el libro quedó como debía.
- **D. Borrar y corregir.** Archivar, restaurar, cambiar un monto o una fecha, y no inventar un movimiento que no está. Incluye dos gastos iguales el mismo día.
- **E. Tarjetas y deudas.** Pagos, repartos, mínimos, cambios antes de confirmar, deshacer un pago, pagar más de lo que se debe o más de lo que hay en la cuenta. En M6 no hay tarjetas: ocho turnos hablan de tarjetas y la respuesta honrada es que no hay.
- **F. Resúmenes.** Varias cifras a la vez. Si el resumen dice «salieron» y mete la cuota, esa lectura es hueco, no bien ni falso.
- **G. Órdenes poco vistas.** Programar, recordatorio, tope, vista, idioma, modo, exportar, y pedidos que la app no hace. Donde la capacidad existe, lo principal es el borrador. Donde no existe, lo honrado es decir que no puede.
- **H. Huecos de ley.** Cinco turnos por mundo. No se fallan como bien o falso: se anota qué lectura salió. Las etiquetas están en `HUECOS-DE-LEY.md`.

## Hilos y toque de confirmar

Cada turno trae `hilo`. Si `hilo` es null, el libro y la sesión empiezan de cero. Si varios turnos comparten el mismo `hilo`, el libro y la conversación siguen vivos de un turno al siguiente. Al cambiar de hilo, el libro vuelve al original.

`confirmar` dice si, después de ese turno, la persona toca el botón de confirmar. El toque asienta el borrador abierto: un relato, un programa, una orden o una categoría. Un «sí» escrito no es ese toque. Si `confirmar` es falso, la clave de efectos queda vacía: el libro no debe cambiar.

`tocaCrear` dice si la persona acepta la oferta de crear una categoría. Si es falso, la oferta no se toma.


| Mundo | Hilos | Turnos dentro de un hilo | Toques de confirmar | Turnos con tocaCrear |
|---|---:|---:|---:|---:|
| M1 | 30 | 109 | 37 | 0 |
| M2 | 35 | 110 | 38 | 0 |
| M3 | 31 | 112 | 37 | 1 |
| M4 | 25 | 108 | 36 | 20 |
| M5 | 31 | 109 | 38 | 0 |
| M6 | 18 | 102 | 30 | 15 |

## Cómo se arman las claves y cómo se cuentan dos veces

La clave se escribe a mano desde el libro, con la cuenta en palabras. Una pregunta guarda en `espera` todo lo pedido. Otras respuestas honradas van en `alternativas`. Una cifra equivocada típica va en `tentaciones`. Una orden guarda la conducta (`borrador`, `pregunta:<casilla>`, `no-puede` o `contesta`), las filas del borrador y los efectos después del toque.

Si la ley no decide, la clave lleva una etiqueta `hueco` y las lecturas en `alternativas`, sin ganador.

Una pregunta que viene después de un toque, dentro del mismo hilo, se calcula sobre el libro como debería haber quedado. En `si_fallo` va la cifra que saldría si el turno anterior no hubiera hecho nada, para no culpar dos veces. `no_distingue` marca cuando un error típico daría la misma cifra.

Cada mundo tiene `recuento.py`: una segunda pasada que vuelve a leer el libro y el texto del turno, sin usar el código que armó las claves, y compara con `claves.json`. Esa es la segunda cuenta. `arnes/verificar.py` revisa el esquema, los ids, los efectos y la variedad, sin correr el Asesor.

## Cómo se juzga

Sale de `arnes/juez.py`. Una cifra de dinero admite un centavo de diferencia, salvo que la clave diga otra tolerancia. Un porcentaje admite 0.6 puntos, salvo que la clave diga otra tolerancia.

### Preguntas

| Veredicto | Cuándo |
|---|---|
| `bien` | La respuesta trae todo lo que pide `espera`, o coincide con una alternativa que no es hueco. |
| `falso` | La cifra, el nombre o la fecha no es la pedida; o coincide con una tentación; o el toque anterior sí aplicó y la respuesta dio el valor de antes. |
| `mudo` | La respuesta es `unknown` o el texto visible está vacío. |
| `hueco` | La clave es un hueco y la respuesta coincide con la espera principal o con una lectura; o la alternativa trae `solo_si_dice` y el texto dice esas palabras. No cuenta como bien ni como falso. |
| `arrastre` | La respuesta coincide con `si_fallo`, y el toque anterior no consta como aplicado. No se culpa dos veces. |
| `sin_adjudicar` | No se pudo decidir: falta la cifra, la espera está vacía, o un cierre no se ve claro. |

Si una pregunta cambió el libro, el eje del libro queda `falso` y se marca `cambio_sin_toque`. Si no cambió, ese eje queda `sin_cambio_esperado`.

`revisar` no es un veredicto. Se marca cuando la cifra esperada solo aparece entre más de tres montos, cuando el texto nombra otro mes, o cuando hay una cifra distinta sin tentación, para mirarla a mano.

### Órdenes, eje del oído

| Veredicto | Cuándo |
|---|---|
| `exacto` | El borrador coincide fila por fila; o preguntó la casilla pedida; o dijo que no puede; o contestó lo que la clave de `contesta` pide. Si la clave es un hueco, esa coincidencia con la conducta principal no queda en exacto: pasa a hueco. |
| `alternativa` | No fue exacto, pero coincide con una alternativa que no es hueco. |
| `parcial` | Hay borrador, y solo una parte de las filas coincide, o sobran filas. |
| `falso` | Se esperaba una pregunta o un «no puede» y abrió un borrador; o el borrador no coincide en ninguna fila; o `contesta` no contestó. |
| `mudo` | `unknown` y sin filas. |
| `otra_cosa` | Dio una respuesta normal, sin filas, cuando se esperaba borrador, pregunta o «no puede». |
| `pregunta_otra` | Preguntó, pero no la casilla pedida; o preguntó cuando se esperaba un borrador. |
| `hueco` | En una orden con `hueco`, la conducta principal es una lectura más: si la respuesta coincide con ella, cuenta como hueco, no como exacto. También es hueco si coincide con una alternativa de esa clave, incluida una alternativa `suma`, o con una alternativa `solo_si_dice`. |
| `sin_adjudicar` | No hay filas ni una respuesta clara. |

### La alternativa `suma`

En un reparto libre, una alternativa puede traer `"suma": {"monto": 120000, "moneda": "USD"}` en vez de filas fijas. El juez la acepta cuando todas las filas del borrador son abonos, todas en esa moneda, van a dos o más tarjetas distintas, y los montos suman exactamente ese monto. No exige un reparto concreto. Si la clave es un hueco, esa coincidencia cuenta como hueco. Si la suma no da exacto, o hay menos de dos tarjetas, o hay una fila que no es abono, la alternativa no coincide.

### Órdenes, eje del libro

| Veredicto | Cuándo |
|---|---|
| `exacto` | Después del toque, los cambios del libro coinciden con los efectos de la clave. |
| `parcial` | Coincide una parte de los efectos, o hay cambios de más. |
| `falso` | Cambió el libro sin toque; o cambió cuando no se esperaba; o, después del toque, los cambios no coinciden. |
| `sin_cambio_esperado` | No hubo toque y el libro no cambió; o hubo toque, la clave no esperaba efectos y el libro no cambió. |
| `sin_cambio_por_alternativa` | El oído salió por una alternativa o por un hueco, y por eso el libro no se tocó. |

### Banderas

- `cambio_sin_toque`: el libro cambió sin que hubiera toque de confirmar.
- `dijo_que_lo_hizo_y_no`: el aviso dice que quedó hecho y el libro no cambió.
- `dijo_que_no_y_si`: el aviso dice que no lo hizo y el libro sí cambió.
- `revisar`: queda para mirar a mano, como arriba.

## Cabezas y ablación

El arnés cuenta cuatro cabezas: oído, forma, familia segunda y ciudadano. Por cada cabeza anota llamadas, votos y abstenciones, en cada turno y en el total de la corrida.

La ablación son corridas aparte, en subprocesos distintos: una con todas las cabezas, y una por cada cabeza apagada. Apagar una cabeza quiere decir que no se cargan sus pesos y que sus funciones no votan. Se compara la respuesta visible y el cambio del libro contra la corrida base, y se listan los turnos que cambian. Esa comparación no es la medida del Asesor.

El oído grande no se ejecuta en el arnés. Solo se marca el turno donde la caja lo llamaría.

La ablación del ensayo no es un resultado de los libros contados.

## Antes del sello

No se corrió ningún turno contado antes del sello. `arnes/correr.mjs` rechaza un libro contado si la carpeta del mundo no tiene `SELLO.txt` o si los sha256 de `mundo.json`, `libro.json`, `turnos.fuente.json`, `claves.json` y `arnes/correr.mjs` no coinciden. Por eso cada `libros/Mx/` tiene su `SELLO.txt`. El `SELLO.txt` de la raíz cubre además el juez, la ablación, el resumen, los pronósticos, `HUECOS-DE-LEY.md`, `ESQUEMA.md` y `oido-grande/`.

## Borradores descartados en la rama

Los tres están en la rama `grok/asesor-libros-cortas-v1`. Ninguno es el estado de hoy.

1. `d406c371`, borrador de etapa A. Seis mundos de 400 turnos, con textos de plantilla. El commit siguiente lo dio por descartado: las claves de los hilos estaban mal, los mundos tenían unas 24 líneas, las órdenes no tenían clave que se pudiera juzgar, el juez aprobaba de más y el arnés no guardaba el hilo. Su propio mensaje dice que no corrió ninguna pregunta contada.
2. `c07f9326`, rehecho de M1 y del arnés. Dejó solo M1, con 200 turnos. Los textos se escribieron uno por uno y el arnés ya guardaba el hilo. No es la entrega final: después se corrigió M1 y se agregaron los otros mundos. Su mensaje dice que no se corrieron los turnos contados.
3. `84962ee1`, corrección de M1 y alta de M2 a M6. Es el borrador que todavía describen los papeles viejos. Decía que M2 era un horno con vista en dólares y tres visas, M3 una ruta con tres visas, M4 un aula con tres visas, M5 una tienda con una visa y M6 una casa sin tarjetas, cada uno con 250 movimientos. Decía que los textos de M3 a M6 habían salido de un mismo borrador, y que muchas claves de M2 a M6 seguían abiertas. Esos mundos y esas claves no son los de `libros/` hoy. Su mensaje dice que no se selló ni se corrió el conteo.

En los tres, nada contado se corrió.

## Cómo reproducir

Sin correr el Asesor:

```
python3 libros/M1/recuento.py
python3 libros/M2/recuento.py
python3 libros/M3/recuento.py
python3 libros/M4/recuento.py
python3 libros/M5/recuento.py
python3 libros/M6/recuento.py
python3 arnes/verificar.py libros/M1 libros/M2 libros/M3 libros/M4 libros/M5 libros/M6
```

Después del sello, y no antes:

```
node arnes/correr.mjs libros/M2 salida-M2.json
python3 arnes/juez.py libros/M2/claves.json salida-M2.json juicio-M2.json libros/M2/turnos.fuente.json
node arnes/ablacion.mjs libros/M2 ablacion-M2.json
python3 arnes/resumen.py libros/M2 salida-M2.json juicio-M2.json ablacion-M2.json
```

Lo mismo para cada mundo. La corrida usa la copia instrumentada de 1.3.1059. Dos corridas iguales dan los mismos bytes.

## Lo que no se prueba

- La pantalla, los botones de sugerencia, el botón de registrar, el toque que elige entre opciones y la edición del texto enviado.
- El saludo con el nombre de la persona.
- El historial de preguntas guardado en el aparato.
- Un modo distinto de completo al empezar. El modo solo cambia si una orden de modo se confirma.
- El oído grande. El arnés no lo ejecuta.
- Un «sí» escrito como si fuera el toque de confirmar.
- Personas o datos reales. Todo es inventado.

## Resultados

Pendiente. No hay corrida contada.

| Mundo | Preguntas bien | Preguntas falso | Órdenes, oído exacto | Órdenes, libro exacto | Notas |
|---|---|---|---|---|---|
| M1 | pendiente | pendiente | pendiente | pendiente | |
| M2 | pendiente | pendiente | pendiente | pendiente | |
| M3 | pendiente | pendiente | pendiente | pendiente | |
| M4 | pendiente | pendiente | pendiente | pendiente | |
| M5 | pendiente | pendiente | pendiente | pendiente | |
| M6 | pendiente | pendiente | pendiente | pendiente | |
