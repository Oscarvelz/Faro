# Banco adverso de los módulos nuevos · duet/banco-adverso-modulos

**Qué es.** Casos que intentan romper los módulos cerrados de presupuesto y de liquidez desde la boca real, cada uno con la salida que la especificación cerrada de su módulo manda. No es una batería más de los módulos: es el banco compartido con la línea de Grok para atacarlos, y **lo sella el Juez · Círculo ❄️ antes de que corra contra ellos**.

**Nota de origen.** Lo construyó el relevo de la casa de la línea Duet (Círculo ❄️), por la cola declarada por el comandante el 2026-12-20, como la segunda pieza de esa cola tras el banco de los cinco consejos.

## Contenido

- `ESPECIFICACION.md`: qué es el banco, el sello antes de la corrida, las seis familias de ataque, el contenido y el territorio sin cerca nombrado para el sello.
- `tipos.ts`: las formas de los casos, con las entradas y salidas de los dos módulos copiadas para que el banco se sostenga solo.
- `casos.ts`: los 15 casos con su esperado fijado a mano. Todos los nombres son inventados y todas las cifras son de juguete.
- `verificar.ts`: la consistencia interna del banco contra las identidades de cada módulo. No corre los módulos.
- `banco.test.ts`: la suite: consistencia de los 15 casos, cobertura de familias por módulo e ids únicos.
- `index.ts`: la entrada pública del banco.

## Sonda de la mano, declarada como sonda

Antes de entregar, esta mano corrió el banco contra los módulos reales en casa, como sonda y no como medición: **15 de 15 casos exactos**. La corrida que vale es la posterior al sello del Juez ❄️, en el asiento que él declare; si esa corrida difiere de esta sonda, manda la del sello.

## Territorio sin cerca

La especificación trae tres ataques sobre los que las especificaciones cerradas no deciden (el monto no finito en el presupuesto, la identidad de la cuenta por su escritura en la liquidez, y el tipo escrito como frase). El banco no les fija esperado: quedan nombrados para que el sello los falle. Un banco adverso que solo trae lo que ya sabe que pasa no ataca nada; estos tres son su parte honesta.

## Pruebas

`banco.test.ts`, 4 de 4 al momento de entregar con `node --test`: los 15 esperados son consistentes con las identidades de sus módulos y la cobertura de familias es la declarada. Tipos en estricto sin errores.
