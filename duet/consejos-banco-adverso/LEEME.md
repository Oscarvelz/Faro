# El banco adverso del banco de consejos · duet/consejos-banco-adverso

Banco sin código de producto: casos contra las cercas de los cinco consejos deterministas, cuya especificación cerrada vive en `duet/consejos-banco` (v1.1). Lo construyó el relevo de la casa de la línea Duet (Círculo ❄️), por la cola del comandante el 2026-12-20, en la misma forma que los bancos adversos de los módulos y de las dos fuentes: los esperados fijados a mano contra la especificación cerrada antes de correr, y el juez sella el banco sobre su SHA antes de que corra. Es un banco, no la construcción del parque: el parque sigue esperando la llegada del paquete de integridad, y este banco prepara su salida sin levantarlo.

**Nota de origen.** La cola llegó con el cierre de la v1.2.1 del lector de metas: la cola del hueco cerrado quedó entregada entera, y el comandante declaró esta como la siguiente, para que la línea no pare.

## Qué trae

- `ESPECIFICACION.md`: qué ataca este banco y qué fija cada familia.
- `tipos.ts`: las formas de entrada y de salida del banco cerrado, copiadas para que la carpeta se sostenga sola, y las del caso adverso.
- `casos.ts`: los 10 casos, con la entrada entera y la salida esperada fijada a mano. Todos los nombres son inventados y todas las cifras son de juguete.
- `verificar.ts`: la cuenta de consistencia: comprueba cada esperado contra las identidades de la especificación cerrada, sin correr la cuenta de aquel banco ni pieza alguna.
- `banco.test.ts`: la suite de consistencia del banco.
- `index.ts`: la entrada de la carpeta.

## Decisiones de esta mano

- **El cruce con las dos señales.** La especificación cerrada nombra el cruce nulo para el saldo ya negativo sin compromisos y no dice el caso con compromisos; este banco lo fija con la definición del cruce que la misma especificación da, la primera fecha en que los compromisos sumados en orden pasan al saldo, y `yaNegativo` verdadero a la vez. Si el juez lee la definición de otra manera, lo nombra y el comandante lo firma antes de que corra, por la regla de este banco.
- **Las faltas por su dato y su índice.** El texto de cada falta lo pone la pieza; fijarlo aquí amarraría el banco a una redacción, y lo que se mide es la conducta.

## Lo que falta

Nada declarado de esta mano: cada ataque cae en una cerca escrita de la especificación cerrada. Si el juez encuentra un territorio sin cerca al verificar, lo nombra él y el comandante lo firma antes de que el banco corra, por la regla de los bancos adversos.

## Pruebas

`banco.test.ts`, 4 de 4 al momento de entregar con `node --test`: los casos bien formados, cada esperado consistente, las ocho familias con su caso y la cuenta pura. Tipos en estricto sin errores.
