# Banco adverso del lector de metas · duet/metas-banco-adverso

**Qué es.** El banco adverso del lector de metas (`duet/metas`, cerrado en su v1.1): 8 casos contra ese lector, con los valores esperados fijados a mano contra su especificación cerrada antes de correr contra su módulo. Es un banco sin código de producto, en la forma del banco adverso de los módulos nuevos.

**Nota de origen.** Lo construyó el relevo de la casa de la línea Duet (Círculo ❄️), por la cola corregida del comandante el 2026-12-20: los bancos adversos de las dos fuentes nuevas, este primero. La misma orden retiró la cola del mes corto ajustado en los bancos de presupuesto y de liquidez: esos casos eran del banco de consejos y ya quedaron fijados en su v1.1.

**Nota de la sucesora (v1.1 de este banco).** La v1 quedó sellada por el Juez · Círculo ❄️ sobre su SHA, con el hueco del apartado de fecha imposible nombrado y fallado: se cierra con una cerca en la especificación del lector. Esa cerca llegó como la cerca 8 de la v1.2 del lector (`duet/metas-v1.2`), y esta sucesora fija el caso `m-apartado-fecha-imposible` contra la especificación nueva: el apartado no se aplica y sale por su falta `fecha`. Solo cambian ese caso, su familia y estas notas; el banco sellado no se tocó.

## Contenido

- `ESPECIFICACION.md`: la especificación de este banco: su regla, sus seis familias de ataque y lo que fija.
- `tipos.ts`: las formas de los casos, copiadas de las del lector para que el banco se sostenga solo. Las faltas se fijan por su dato y su línea; el texto de la falta lo pone el módulo y no se fija.
- `casos.ts`: los 8 casos, cada uno con su salida esperada fijada a mano.
- `verificar.ts`: la cuenta de consistencia: comprueba cada esperado contra las identidades de la especificación cerrada. No corre el módulo.
- `banco.test.ts`: la suite de consistencia del banco.
- `index.ts`: la entrada de la carpeta.

## Decisiones de esta mano

- **El hueco nombrado y cerrado.** En la v1, el caso `m-apartado-fecha-imposible` se fijó como la especificación estaba escrita, sin cerca, y el hueco quedó nombrado para el fallo del juez y la firma del comandante. El fallo llegó y la cerca vive en la v1.2 del lector; esta sucesora trae el esperado nuevo. La historia queda escrita en la especificación de este banco, para que el caso sellado y el nuevo no se confundan.
- **Las faltas por su dato y su línea.** El texto de cada falta lo pone el módulo; fijarlo aquí amarraría el banco a una redacción, y lo que se mide es la conducta.

## Cómo se corre

La suite de consistencia, con `node --test` sobre `banco.test.ts`. La corrida contra el módulo corre tras el sello del Juez · Círculo ❄️ sobre el SHA de esta rama, en el asiento que el comandante declare, y cuenta como medición; la corrida de casa del constructor queda como sonda, declarada como sonda en el parte.

## Pruebas

`banco.test.ts`, 4 de 4 al momento de entregar esta sucesora con `node --test`: los casos bien formados, cada esperado consistente, las seis familias con su caso y la cuenta pura. Tipos en estricto sin errores.

## Huecos

- El PR no quedó abierto: el token de la casa no gestiona pull requests por esta vía. La rama queda lista contra `main` y el parte trae el enlace de comparación.
