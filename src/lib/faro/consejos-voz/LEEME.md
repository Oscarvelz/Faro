# La voz de cada consejo · duet/consejos-voz

La capa de voz del parque de consejos: para cada consejo que los bancos producen, la frase exacta que el Asesor dirá, en español y en inglés. La construyó el relevo de la casa de la línea Duet (Círculo ❄️), por la cola del comandante el 2026-12-21: el asiento del parque ya está construido y votado SÍ, y esta pieza es lo que faltaba para que el parque suba, cómo habla cada consejo cuando sirva. La pieza de los disparos (duet/consejos) decide; esta pieza dice. Ninguna de las dos hace el trabajo de la otra.

## Qué trae

- `tipos.ts`: las formas del consejo, las de la pieza cerrada, copiadas para que la carpeta se sostenga sola, y las de los bancos para la prueba de cobertura.
- `voz.ts`: la voz: `fraseConsejo(consejo, idioma)`, una frase por consejo y por idioma.
- `casos-voz.ts`: los 18 casos de la voz: cada consejo distinto que los dos bancos producen, con su frase exacta fijada a mano en los dos idiomas.
- `casos-banco.ts` y `casos-adverso.ts`: copias palabra por palabra de los dos bancos, para la prueba de cobertura.
- `voz.test.ts`: la batería: las frases exactas, la cobertura entera contra los dos bancos y las leyes de la casa en la voz.
- `index.ts`: la entrada de la carpeta.

## Decisiones de esta mano

- **Sin moneda en la frase.** La salida cerrada de los consejos no trae moneda, y la voz no inventa datos: las cifras se dicen sin símbolo. Si el parque quiere la moneda en la frase, la entrada de esta pieza la tiene que traer, y eso es versión nueva de la pieza de los consejos y de esta, no una frase distinta aquí.
- **La cifra como la dice la casa.** Entera sin centavos colgando (1,200), con centavos a dos decimales cuando los hay (45.50), miles con coma y el signo delante en las negativas (-50). Es la ley de las cifras de la casa aplicada a la frase.
- **Las abstenciones de la voz.** La sospecha se dice como parecer y nunca como hecho; el duplicado sin cuenta se dice sin cuenta; la categoría con el porcentaje en nulo se dice sin porcentaje; la meta vencida se dice sin día, porque el consejo no trae su fecha límite y la voz no la reconstruye; el saldo ya negativo sin compromisos se dice sin día de cruce, porque no lo hay. Donde el libro no da, la frase calla esa parte y dice el resto.
- **La cobertura manda sobre los dos bancos.** La orden nombraba el banco cerrado; esta batería cubre también los consejos del banco adverso sellado, porque sus bordes son justo donde la voz podía inventar: la cuenta vacía, el porcentaje nulo y el cruce con las dos señales conviven en esos casos y en ningún otro.

## Lo que falta

- El asiento del parque: juntar esta voz con la pieza de los disparos y con las salidas vivas, y servir la frase en el idioma de la persona, es del asiento de integración. Esta carpeta no sirve nada todavía: dice cómo se dirá.
- Otros idiomas fuera del español y el inglés no están en esta versión: la casa sirve en esos dos, y un tercero pediría su banco de frases propio, fijado a mano igual que estos.

## Pruebas

`voz.test.ts`, 6 de 6 al momento de entregar con `node --test`: las 18 frases exactas en los dos idiomas, la cobertura entera contra los dos bancos (cada consejo distinto tiene su voz y no sobra ninguna), la apertura con mayúscula y el cierre con punto, ninguna moneda ni valor roto en frase alguna, la sospecha dicha como parecer y la pureza de la voz. Tipos en estricto sin errores.
