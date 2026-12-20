# El lector de metas · duet/metas

**Qué es.** El banco de especificación y el módulo del lector de metas, en una sola entrega, el banco primero: la fuente que el banco de consejos cerró declarando que falta, porque ningún módulo cerrado produce las metas de la persona y el consejo de la meta atrasada las necesita. Su destino es alimentar ese consejo cuando el parque se levante con la llegada del paquete de integridad.

**Nota de origen.** Lo construyó el relevo de la casa de la línea Duet (Círculo ❄️), por la cola declarada por el comandante el 2026-12-20: atacar lo que el banco de consejos declaró que falta. Es la primera de las dos fuentes de esa cola; la segunda es el lector del día de corte y de deudas de tarjeta.

**Nota de la v1.1.** La cerca 1 se alineó con la redacción del banco de consejos, por la dirección del Juez · Círculo ❄️ al verificar la v1: el plazo debe ser posterior al inicio; un plazo igual al inicio no entra y sale por su falta `plazo`, porque lo que no se puede medir se nombra donde nace. El caso `plazo-igual-al-inicio` lo fija; los 12 de la v1 quedaron intactos.

**Nota de la v1.2.** El banco adverso de este lector (`duet/metas-banco-adverso`, sellado) nombró un hueco: la especificación fijaba las fechas de la declaración y ninguna del apartado, así que un apartado de fecha imposible se aplicaba. El Juez · Círculo ❄️ lo falló y el comandante lo firmó: la cerca 8 lo cierra, el apartado de fecha imposible no entra y se nombra por su falta `fecha`, bajo la misma ley que los dos módulos cargan. El caso `apartado-fecha-imposible` la fija; los 13 de la v1.1 quedaron intactos.

**Nota de la v1.2.1.** La v1.2 volvió con el NO del Juez · Círculo ❄️ por una cura: la cerca 8 declara dos mitades, la nombrada (la fecha con forma y no real sale por su falta) y la silenciosa (la fecha sin forma no se aplica, sin falta), y la silenciosa quedó sin construir: la guarda solo disparaba cuando la forma coincidía, y un apartado de fecha sin forma se aplicaba. Las dos implementaciones concuerdan entre sí, por eso la suite estaba verde, y las dos divergían de la especificación. Esta v1.2.1 la construye en el módulo y en la cuenta de referencia, y el caso `apartado-fecha-sin-forma` la fija, con el apartado bueno del mismo libro entrando. Los 14 casos de la v1.2 quedaron intactos.

## Qué hace

`leerMetas(libro)`: lee las metas del libro y entrega, por cada una, su nombre, su objetivo, lo apartado hacia ella, su inicio, su plazo y su moneda, en la forma que el banco de consejos espera. Una meta se declara con una línea de tipo `meta` (nombre en su campo `meta`, objetivo en su monto, inicio en su fecha, límite en su campo `plazo`) y se aparta hacia ella con líneas de `ahorro` que la nombran en el mismo campo. Todo lo que no se pudo leer sale nombrado en `faltas`, con su dato y su línea.

## Contenido

- `ESPECIFICACION.md`: la especificación entera: qué es una meta en el libro, la salida, las siete cercas y la frontera con el banco de consejos, la liquidez y el auditor.
- `tipos.ts`: las formas de la entrada y la salida, con los dos añadidos declarados sobre la línea plana (`meta` y `plazo`).
- `banco.ts`: el banco: 15 casos con la salida esperada fijada a mano, al centavo. Todos los nombres son inventados y todos los libros son de juguete.
- `verificar.ts`: la cuenta de referencia del banco. Recomputa cada caso desde la especificación, sin leer el esperado. No es el módulo.
- `metas.ts`: el módulo.
- `banco.test.ts`: la suite del banco: los 15 casos recomputan exactos contra lo fijado a mano, con sus invariantes y la pureza de la cuenta.
- `metas.test.ts`: la suite del módulo: la batería del banco exacta (cifras, conteos y faltas por dato y línea; los textos son del módulo y ninguno sale vacío) y la pureza.
- `index.ts`: la entrada pública.

## Decisiones declaradas

- La declaración es una línea del libro, no un registro aparte: la meta vive donde vive todo lo demás que la persona anota, y su plazo viaja en un campo propio declarado, no escondido en el texto de la nota, porque una fecha que hay que adivinar en prosa no es una fecha guardada.
- El apartado se ata por el nombre, con la identidad normalizada de la casa (la cerca 13 de los bancos v1.2): la escritura sucia del nombre no parte una meta en dos.
- El ahorro sin campo `meta` no es de este lector: es ahorro libre y otra pieza responderá por él.
- Este lector no juzga el atraso: lee la meta; el ritmo lo mide el consejo contra su día.

## Huecos declarados

- Cómo llega la declaración al libro real (la pantalla donde la persona declara su meta y el campo donde la app guarda el plazo) es el asiento de integración del Constructor; este lector fija cómo se lee una vez que la línea está en el libro.
- Retirar de una meta (sacar lo apartado) no está especificado en esta versión: ninguna línea lo expresa todavía en el libro, y este lector no lo inventa. Si la casa lo quiere, es una versión nueva de esta especificación, de su banco y de este módulo.
- El banco no fija los textos de las faltas, solo su `dato` y su línea.

## Pruebas

`banco.test.ts`, 5 de 5, y `metas.test.ts`, 4 de 4, al momento de entregar esta v1.2.1 con `node --test`: el banco se sostiene contra su especificación y el módulo da la batería exacta, los 15 casos. Tipos en estricto sin errores.
