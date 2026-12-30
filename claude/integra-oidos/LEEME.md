# Cierre del encargo · los dos oídos limpios, camino a la app
Para Oscar. Motor vivo, 1.3.1134. **Los frentes 1, 2 y 4 quedan cerrados. El 3 queda abierto.**

| Frente | Veredicto | En filas |
|---|---|---|
| 1. Los dos juntos | **pasa** en los dos idiomas | juntos aciertan 42 de 98 en español y 48 de 107 en inglés, lo mismo que por separado. No estropean ninguna |
| 2. Frenos de fuera | **pasa** en los dos idiomas | de 160 y 161 frases de fuera, se metían en 11 y 7; ahora, en 0 y 0. Cuesta un acierto por idioma |
| 3. El motor que contesta otra pregunta | **no pasa** | la cura corrige 10 de 36 y 4 de 28; hacían falta 12 y 10. No estropea nada |
| 4. Paquete para la app | **listo**, sin publicar | probado en una copia de la app y en un navegador |

Hicieron falta dos rondas. En la primera (`../dos-oidos`) no pasó ninguno de los tres frentes en los dos idiomas. La segunda (`../dos-oidos-2`) tiene examen nuevo, con el código sellado antes de escribirlo.

## Qué ganaría la gente
La app de hoy no lleva las piezas de la casa, solo el motor. Medí el paquete en esa situación, con el mismo examen:

| | Español | Inglés |
|---|---|---|
| Preguntas que hoy no contesta bien | 78 | 86 |
| **Las que arregla el paquete** | **31** | **35** |
| Contesta otra cosa | 1 | 0 |
| Estropea, de las que ya estaban bien | 0 de 39 | 0 de 35 |
| Se mete en lo de fuera | 0 de 160 | 0 de 161 |

Son preguntas escritas para poner a prueba a los oídos, no una muestra de lo que pregunta la gente. Esta medida se hizo después de ver el examen: informa, no juzga.

## Frente 3, lo que queda abierto
**Quién falla.** En la medida de diagnóstico hubo 90 respuestas a otra pregunta. **85 las da el motor** y 5 las piezas. Lo típico: habla de ahorros cuando se pregunta por un gasto, busca un nombre que no existe, o da lo gastado cuando se pregunta lo que entró.

**Qué probé.** Un vigía que mira si la respuesta va de lo que se pregunta. Cuando actúa acierta (14 de 14), pero actúa poco: en 28 de las 50 que siguen mal, el oído no entiende la frase.

**Qué hace falta.** Más frases, y de otra mano. El pedido está listo en `COMISION-GROK.md`: 4.800 para enseñar y 800 de examen, que solo ve la casa. Con ellas se entrena de nuevo el oído de `oido-4` y se mide el vigía otra vez. Mientras tanto, el vigía viaja apagado.

## El paquete
- **Se pone en dos pasos,** que están en `BATUTA.md`: un guion escribe seis archivos nuevos y un parche cambia tres de la app.
- **Pesa 9,1 MB,** 6,2 comprimidos. No va en la descarga inicial: llega al abrir el Asesor, como las otras cabezas.
- **Va rápido:** en el navegador de prueba, medio segundo de carga y 1,5 ms por frase; la primera, 133 ms. Con el procesador cuatro veces más lento, 7,6 ms por frase y 0,2 segundos la primera.
- **Decide igual que lo medido** en las 628 frases del examen, también en el navegador.
- **Las licencias viajan** con cada carpeta de pesos. Las frases con que aprendieron no viajan, solo sus palabras.

## Lo que hay que saber
1. **No pude compilar la app entera.** A la rama `source` le faltan `components/faro/presupuestos` y `lib/faro/pages`, que la app pide. Pasa igual sin mi parche.
2. **De las 4.888 pruebas de Faro fallan 14, las mismas con el parche y sin él.** No miré por qué. Los avisos de tipos también son los mismos 29.
3. **El oído de `oido-chico-2` habla antes que el motor,** no cuando todo calla. Es así como se midió y como funciona.
4. **El oído de `oido-4` nunca había pasado su puerta** por meterse en lo de fuera. Con el freno, aquí no se mete en ninguna de las 321.
5. **Las frases de los exámenes son mías.** El 0 de fuera es bueno, pero lo escribió la misma mano que hizo el freno. El examen de Grok lo diría mejor.

## Lo que decide Oscar
1. Si la casa mete el paquete ya, con los frentes 1 y 2.
2. Si se le pasa la comisión a Grok.

## Qué hay aquí
`prepara.mjs` y `cambios-app.patch` (ponerlo), `oidos-limpios.js` (lo que corre), `entrada.ts` y `empaqueta.mjs` (de dónde sale), `mide.ts` y `navega.mjs` (las comprobaciones), `pesos.sha256.json` (los pesos que se aceptan).
