# Reglas · `dos-oidos-2`
Segunda ronda de los frentes 1, 2 y 3. En la primera, `../dos-oidos`, los dos oídos convivieron, pero ninguno de los tres frentes pasó en los dos idiomas: se metían en 13 y 10 frases de fuera, con tope de 3. Aquel examen queda gastado. Motor: 1.3.1134.

## Qué cambia
1. `freno.ts` frena ahora **los dos** oídos. Al de `../oido-4` le pide que la frase nombre algo propio de la pregunta que cree oír.
2. `vigia.ts` deja de perdonar «falta una cuenta», el último registro cuando se pide el último gasto, y los movimientos de salida cuando se pregunta cuánto se tiene.
3. **El par que se juzga en el frente 1 lleva el freno puesto**, porque así entraría en la app. Los solos también. En la primera ronda iban sin él.

**El código y estas reglas se sellan antes de escribir la primera frase del examen.** En la primera ronda no fue así.

| Corrida | Qué lleva |
|---|---|
| mudos | los dos oídos apagados: fija qué filas cuentan |
| solo2, solo4 | un oído, con freno: el de `../oido-chico-2` o el de `../oido-4` |
| sinfreno | los dos, sin freno ni vigía |
| ambos | los dos, con freno |
| todo | los dos, con freno y vigía: lo que se propone |

**Secciones, por idioma:** *a*, lo que entiende `../oido-4`; *b*, las cuatro familias de `../oido-chico-2`; *c*, de fuera, vecinas de esas cuatro; *d*, de fuera en general. **Cuenta la fila de a o b en que, con los dos mudos, no sale lo de la pregunta llana y la llana sí se sabe.** Bien: el juez de `../oido-3` dice igual o vale.

## Puertas, por idioma
Los números son los de la primera ronda.

**Frente 1, los dos juntos** (*ambos*):
1. Bien: no más de 2 filas por debajo de lo que aciertan uno u otro por separado.
2. Contesta otra cosa el oído: no más de 2 por encima de la suma de los dos.
3. Filas que ya salían bien y se estropean: a lo sumo 2.
4. Fuera, c y d: a lo sumo el 2 %.
5. Acierta al menos el 30 % de lo que cuenta.

**Frente 2, el freno** (*ambos* contra *sinfreno*):
1. El oído de `../oido-chico-2` se mete a lo sumo en el 2 % de c.
2. Bien, en a y b: no pierde más de 2.

**Frente 3, el vigía** (*todo* contra *ambos*). Mira las filas en que *ambos* contesta otra cosa:
1. Corrige al menos un tercio.
2. Estropea a lo sumo 2 de las que estaban bien.
3. De lo que cambia, a lo sumo el 10 % queda en otra cosa.
4. Fuera, en total: sigue en el 2 % o menos.

Los topes en filas se redondean hacia abajo; el tercio, hacia arriba. Se corre una vez.
