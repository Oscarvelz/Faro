# El universo restante de consejos · duet/consejos-universo

El mapa del universo restante de consejos y su parte construida: banco, módulo y voz en una sola entrega, bajo el contrato de la casa. Lo construyó el relevo de la casa de la línea Duet (Círculo ❄️), por la cola del comandante el 2026-12-21, cuando el territorio del parque quedó cerrado entero con el voto de preparación del Juez · Círculo ❄️. El parque sube con cinco consejos; detrás de ellos, este mapa declara el resto del universo y esta pieza construye la parte que las salidas cerradas ya sostienen.

## Qué trae

- `MAPA.md`: el universo entero declarado: lo construido aquí, lo mapeado con su hueco nombrado y lo que queda fuera del universo, con su razón.
- `ESPECIFICACION.md`: la especificación de lo construido: la entrada, los siete consejos con sus cercas, el orden y las faltas.
- `tipos.ts`: las formas de entrada y de salida.
- `universo.ts`: el módulo: `evaluarUniverso(entrada)`.
- `banco.ts`: los 19 casos con la salida esperada fijada a mano.
- `voz.ts`: la voz: `fraseConsejoUniverso(consejo, idioma)`, bajo las mismas leyes que la voz de los cinco.
- `casos-voz.ts`: los 13 casos de la voz, uno por consejo distinto del banco, en español e inglés.
- `universo.test.ts` y `voz.test.ts`: las baterías del módulo y de la voz, con la cobertura de la voz contra el banco.
- `index.ts`: la entrada de la carpeta.

## Decisiones de esta mano

- **Sucesora, no sustituta.** Esta pieza no toca una cerca de los cinco ni nombra sus faltas: lo que es falta de los cinco (la meta injuzgable, la tarjeta injuzgable), aquí calla y lo nombra su pieza. El parque corre las dos y cada una responde por las suyas; el orden entre las dos salidas al servirlas juntas es del asiento, declarado en la especificación.
- **La entrada programada se dice como programada.** Es el aviso que la liquidez ya sostiene con su lista de entradas, y su frase no promete saldo ni sube ningún libre: la cerca conservadora de la liquidez (las entradas no suben el libre) queda intacta en el consejo y en su voz.
- **La integridad, un consejo con seis clases.** Las seis clases del auditor que los cinco no usan comparten forma (hallazgo, primera línea, certeza) y un solo consejo con la clase nombrada las cubre sin multiplicar tipos; la certeza sospecha es solo de la cuenta en dos monedas, como el auditor la marca.
- **Lo mapeado no se construye a medias.** El ritmo de gasto por categoría espera la ley de su umbral firmada; la meta sin movimiento espera la fecha del último apartado en la salida del lector; la diferencia de la reconciliación espera su proyección del parque. Cada hueco está nombrado en el mapa, y ninguno se rellena con una regla inventada en esta entrega.

## Lo que falta

- El asiento del parque para esta capa: juntar sus entradas desde las salidas vivas (la lista sin presupuesto del presupuesto, los compromisos con su marca de la liquidez, las entradas juntadas por cuenta) y servir sus frases junto a las de los cinco. Es del asiento de integración, como con las demás piezas.
- Lo mapeado del mapa, cuando su hueco se cierre: cada pieza nueva nacerá contra su banco, como esta.

## Pruebas

`universo.test.ts`, 4 de 4, y `voz.test.ts`, 6 de 6, al momento de entregar con `node --test`: los 19 casos del banco exactos con sus invariantes, y las 13 frases exactas en los dos idiomas con la cobertura entera contra el banco y las leyes de la casa en la voz. Tipos en estricto sin errores.
