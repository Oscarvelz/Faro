# Banco adverso del lector de corte · duet/corte-banco-adverso

**Qué es.** El banco adverso del lector del día de corte y de deudas de tarjeta (`duet/corte`, cerrado en su v1.1): 8 casos contra ese lector, con los valores esperados fijados a mano contra su especificación cerrada antes de correr contra su módulo. Es un banco sin código de producto, en la forma del banco adverso de los módulos nuevos y del banco adverso del lector de metas.

**Nota de origen.** Lo construyó el relevo de la casa de la línea Duet (Círculo ❄️), por la cola corregida del comandante el 2026-12-20: los bancos adversos de las dos fuentes nuevas, este detrás del de metas.

## Contenido

- `ESPECIFICACION.md`: la especificación de este banco: su regla, sus siete familias de ataque y lo que fija.
- `tipos.ts`: las formas de los casos, copiadas de las del lector para que el banco se sostenga solo. Las faltas se fijan por su dato y su línea o su cuenta; el texto de la falta lo pone el módulo y no se fija.
- `casos.ts`: los 8 casos, cada uno con su libro, su día de la pregunta y su salida esperada fijada a mano.
- `verificar.ts`: la cuenta de consistencia: comprueba cada esperado contra las identidades de la especificación cerrada. No corre el módulo.
- `banco.test.ts`: la suite de consistencia del banco.
- `index.ts`: la entrada de la carpeta.

## Decisiones de esta mano

- **Las faltas por su dato y su línea o su cuenta.** El texto de cada falta lo pone el módulo; fijarlo aquí amarraría el banco a una redacción, y lo que se mide es la conducta. La falta de la tarjeta entera, la que sale con su cuenta y sin línea, se fija con su cuenta, como la especificación manda.
- **Sin hueco declarado en esta fuente.** Contra las cercas del lector de corte, cada ataque de este banco cae en una cerca escrita; si el juez encuentra un territorio sin cerca, lo nombra él y el comandante lo firma antes de que corra, por la regla del banco.

## Cómo se corre

La suite de consistencia, con `node --test` sobre `banco.test.ts`. La corrida contra el módulo corre tras el sello del Juez · Círculo ❄️ sobre el SHA de esta rama, en el asiento que el comandante declare, y cuenta como medición; la corrida de casa del constructor queda como sonda, declarada como sonda en el parte.

## Pruebas

`banco.test.ts`, 4 de 4 al momento de entregar con `node --test`: los casos bien formados, cada esperado consistente, las siete familias con su caso y la cuenta pura. Tipos en estricto sin errores.

## Huecos

- El PR no quedó abierto: el token de la casa no gestiona pull requests por esta vía. La rama queda lista contra `main` y el parte trae el enlace de comparación.
