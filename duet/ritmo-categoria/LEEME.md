# El ritmo de gasto por categoría · duet/ritmo-categoria

La segunda pieza del mapa que esperaba entrada, construida entera hasta la firma: el consejo de la categoría que gasta por encima del ritmo de su presupuesto. La construyó el relevo de la casa de la línea Duet (Círculo ❄️), por la cola del comandante el 2026-12-21. Su entrada es la firma de Oscar de la ley de umbral, que ninguna silla puede producir, y por eso el umbral es una variable declarada de la entrada y viaja en el texto del consejo: la firma la cierra sin construcción nueva.

## Qué trae

- `ESPECIFICACION.md`: la entrada con su umbral declarado, la cerca del consejo, sus faltas y sus silencios.
- `tipos.ts`: las formas de entrada y de salida.
- `ritmo.ts`: el módulo: `evaluarRitmoCategoria(entrada)`, con el ritmo recto de la casa.
- `banco.ts`: los 9 casos con la salida esperada fijada a mano.
- `voz.ts`: la voz: `fraseSobreRitmo(consejo, idioma)`, que declara el umbral aplicado con su número.
- `casos-voz.ts`: los 2 casos de la voz, uno por consejo distinto del banco.
- `ritmo.test.ts`: la batería del módulo y de la voz, con la cobertura de la voz contra el banco.
- `index.ts`: la entrada de la carpeta.

## Decisiones de esta mano

- **Sin umbral no hay consejo, y eso se dice.** La pieza no trae valor por defecto: sin un umbral válido no dispara nada y lo nombra por su falta `umbral`. La firma que falta se ve en la salida, en vez de esconderse en un número inventado por el constructor.
- **El banco mide con 0,1 y lo declara.** Es el número de la medida, no la ley: el día que Oscar firme otro, la pieza lo recibe igual y sus casos de banco se refijan contra el firmado si la casa lo pide. La batería comprueba además que el consejo lleva el umbral tal como se dio, para que la frase y la medida hablen del mismo número.
- **El margen es lo permitido.** El disparo exige pasar al ritmo por más que el margen; el exceso igual al margen no dispara, y ese borde está fijado en el banco.
- **La pasada calla aquí.** Es la categoría disparada de los cinco; este consejo es para la que aún no se pasa pero ya va sobre su ritmo, que es donde el aviso llega a tiempo.

## Lo que falta

- La firma de Oscar de la ley de umbral: el número, como fracción del tope, que esta entrada recibe. Con esa firma la pieza queda cerrada sin tocar su código.
- El asiento del parque que la corre junto a las demás, con el periodo contra el que corrió el presupuesto.

## Pruebas

`ritmo.test.ts`, 5 de 5 al momento de entregar con `node --test`: los 9 casos del banco exactos, la pureza de la pieza y el umbral viajando en el consejo, las 2 frases exactas en los dos idiomas, la cobertura entera de la voz contra el banco y las leyes de la casa en la voz. Tipos en estricto sin errores.
