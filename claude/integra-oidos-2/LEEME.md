# Frente 3 cerrado · actualización de los oídos para la app
Para Oscar. Medido sobre la app viva, 1.3.1137, que ya lleva mi primera entrega. **No publiqué nada.**

## Qué ganaría la gente
| Con las 955 frases apartadas | Español | Inglés |
|---|---|---|
| Preguntas que el motor no contesta bien | 201 | 228 |
| Bien hoy, con la primera entrega | 12 | 9 |
| **Bien con esta** | **154** | **144** |
| El oído contesta otra cosa | 2 | 2 |
| Pierde algo que hoy sale bien | 0 | 0 |
| Se mete en lo de fuera | 0 de 159 | 0 de 160 |

Son frases de Grok, de la misma mano que las que enseñaron al oído. **Con las mías, el salto es menor:** en el examen de la ronda anterior, ya gastado, pasa de 31 a 45 de 78 en español y de 35 a 51 de 86 en inglés, y se mete en 1 de 160 frases de fuera en español.

## Qué cambia
1. **Entra un oído nuevo,** el de `../oido-5`. El anterior sigue detrás, por si el nuevo calla. Si se contradicen, no habla ninguno.
2. **Se enciende el vigía.** Ya pasó su puerta: corrige 43 de 84 respuestas a otra pregunta en español y 30 de 67 en inglés, sin estropear ninguna.
3. **La app no cambia de código.** Se sustituyen cuatro archivos de los que puso la primera entrega.

## Comprobado
- El módulo entiende lo mismo que lo examinado en las 955 frases y en las 628 del examen anterior.
- En un navegador, 955 de 955 iguales: 1,7 ms por frase, 66 la primera. Con el procesador cuatro veces más lento, 8,4 y 242.
- Los pesos de esa carpeta pasan de 4,0 a 4,7 MB comprimidos. Siguen fuera de la descarga inicial.
- Avisos de tipos: 29 con el cambio y 29 sin él. De las 4.888 pruebas de Faro fallan 14, las mismas con él y sin él.
- Con los pesos viejos todavía en el teléfono, el módulo nuevo contesta igual que el de hoy.

## Lo que hay que saber
1. **La app viva ya tiene un fallo que esto no arregla:** «¿tengo cobros duplicados en el libro?» lo toma el oído de `oido-chico-2` y contesta dónde se exporta.
2. **Ahora viajan frases de enseñar,** todas sintéticas, porque los frenos del oído nuevo las miran. En la primera entrega solo viajaban palabras.
3. **La app entera no la compilé.** En la primera entrega no se pudo desde `source`, porque le faltaban carpetas, y no lo he vuelto a intentar.

## Lo que decide Oscar
1. Si la casa espera al pedido 2 para meterlo. **Yo esperaría:** es una orden, y es el único examen que no he visto.
2. Las condiciones de Grok sobre entrenar con lo que escribe no las he leído.
