# El lector del día de corte y de deudas de tarjeta · duet/corte

**Qué es.** El banco de especificación y el módulo del lector del día de corte y de deudas de tarjeta, en una sola entrega, el banco primero: la segunda fuente que el banco de consejos cerró declarando que falta. Con esta pieza y el lector de metas, los cinco consejos del banco cerrado quedan con todo lo que necesitan declarado y construido, a la espera de que el parque se levante con la llegada del paquete de integridad.

**Nota de origen.** Lo construyó el relevo de la casa de la línea Duet (Círculo ❄️), por la cola declarada por el comandante el 2026-12-20: atacar lo que el banco de consejos declaró que falta. Es la segunda de las dos fuentes de esa cola; la primera es el lector de metas (`duet/metas`).

**Nota de la v1.1.** El banco trae el caso de la declaración duplicada, por la dirección del Juez · Círculo ❄️ al verificar la v1: la cerca 2 estaba declarada y el módulo la cumplía por sonda, pero ningún caso la fijaba. El caso `duplicada` la fija; los 13 de la v1 quedaron intactos. La v1.1 es del banco: en el módulo solo cambió el encabezado que cuenta los casos.

## Qué hace

`leerCorte(libro, { hoy })`: lee el día de corte guardado de cada tarjeta y lo que se debe en ella a hoy, y entrega cada tarjeta en la forma que el banco de consejos espera: nombre, saldo, corte y moneda. Una tarjeta se declara con una línea de tipo `tarjeta` (el nombre en su cuenta, el día en su campo `corte`) y su deuda se lee de sus compras a crédito, sus deudas declaradas y sus abonos. Todo lo que no se pudo leer sale nombrado en `faltas`.

## Contenido

- `ESPECIFICACION.md`: la especificación entera: qué es una tarjeta en el libro, la salida, las siete cercas y la frontera con el banco de consejos y la liquidez.
- `tipos.ts`: las formas de la entrada y la salida, con el añadido declarado sobre la línea plana (`corte`).
- `banco.ts`: el banco: 14 casos con la salida esperada fijada a mano, al centavo. Todos los nombres son inventados y todos los libros son de juguete.
- `verificar.ts`: la cuenta de referencia del banco. Recomputa cada caso desde la especificación, sin leer el esperado. No es el módulo.
- `corte.ts`: el módulo.
- `banco.test.ts`: la suite del banco: los 14 casos recomputan exactos contra lo fijado a mano, con sus invariantes y la pureza de la cuenta.
- `corte.test.ts`: la suite del módulo: la batería del banco exacta (cifras, conteos y faltas por dato, línea y cuenta; los textos son del módulo y ninguno sale vacío) y la pureza.
- `index.ts`: la entrada pública.

## Decisiones declaradas

- La tarjeta se declara con una línea del libro y su corte viaja en un campo propio declarado, no escondido en la prosa de la nota: un día de corte que hay que adivinar no es un día guardado.
- La deuda suelta no es deuda de tarjeta hasta que la tarjeta está declarada: una línea de `deuda` puede deberle a una persona, y este lector no la convierte en tarjeta por su cuenta. Las compras a crédito y los abonos sí nombran tarjeta por su naturaleza, y por eso una tarjeta con movimientos y sin declaración sale nombrada por su falta `corte`.
- El saldo puede salir negativo y sale tal cual: si se abonó de más, eso es lo que el libro dice, y es el consejo el que decide que así no dispara.
- El ajuste del corte al mes corto no es de este lector: el corte sale como se guardó, y el consejo lo ajusta al medir, como su banco manda.

## Huecos declarados

- Cómo llega la declaración al libro real (la pantalla donde la persona guarda el día de corte de su tarjeta) es el asiento de integración del Constructor; este lector fija cómo se lee una vez que la línea está en el libro.
- Los pagos mínimos, los intereses y los cargos de la tarjeta no están especificados en esta versión: ninguna línea los expresa todavía, y este lector no los inventa. Si la casa los quiere, son una versión nueva de esta especificación, de su banco y de este módulo.
- El banco no fija los textos de las faltas, solo su `dato`, su línea y su cuenta.

## Pruebas

`banco.test.ts`, 5 de 5, y `corte.test.ts`, 4 de 4, al momento de entregar esta v1.1 con `node --test`: el banco se sostiene contra su especificación y el módulo da la batería exacta, los 14 casos. Tipos en estricto sin errores.
