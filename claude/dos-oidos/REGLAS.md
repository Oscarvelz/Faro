# Reglas · `dos-oidos`
Encargo en bucle de Oscar, frentes 1, 2 y 3. Motor: la versión viva, 1.3.1134. Debajo, el conjunto entero de `../mi-libro`. Los pesos, los limpios de `../lista-limpia` y `../lista-limpia-2`, por `oidos.mjs`. Ninguna carpeta sellada se toca.

**Un solo examen, seis corridas.** Las tres piezas quedan congeladas antes de encender ningún oído con él: `junto.ts` (los dos oídos), `freno.ts` (frente 2) y `vigia.ts` (frente 3). Si una no pasa, su arreglo necesita otro examen.

| Corrida | Qué lleva |
|---|---|
| mudos | los dos oídos apagados: fija qué filas cuentan |
| solo2, solo4 | un oído encendido, el de `../oido-chico-2` o el de `../oido-4` |
| ambos | los dos, sin freno ni vigía |
| freno | los dos, con el freno |
| todo | los dos, con freno y vigía: lo que se propone |

**Secciones, por idioma:** *a*, lo que entiende `../oido-4`; *b*, las cuatro familias de `../oido-chico-2`; *c*, de fuera, vecinas de esas cuatro; *d*, de fuera en general. **Cuenta la fila de a o b en que, con los dos mudos, no sale lo de la pregunta llana y la llana sí se sabe.** Bien: el juez de `../oido-3` dice igual o vale. Un oído mudo saca 0.

## Puertas, por idioma
**Frente 1, los dos juntos** (*ambos*):
1. Bien: no más de 2 filas por debajo de lo que aciertan uno u otro por separado.
2. Contesta otra cosa: no más de 2 por encima de la suma de los dos.
3. Filas que ya salían bien y se estropean: a lo sumo 2.
4. Fuera, c y d: a lo sumo el 2 %.
5. El examen sirve: acierta al menos el 30 % de lo que cuenta.

**Frente 2, el freno** (*freno* contra *ambos*):
1. El oído de `../oido-chico-2` se mete a lo sumo en el 2 % de c.
2. Bien en b: no pierde más de 2.

**Frente 3, el vigía** (*todo* contra *freno*). Mira las filas en que *freno* contesta otra cosa:
1. Corrige al menos un tercio.
2. Estropea a lo sumo 2 de las que estaban bien.
3. De lo que cambia el vigía, a lo sumo el 10 % queda en otra cosa distinta de la llana.
4. Fuera, en total: sigue en el 2 % o menos.

Los topes en filas se redondean hacia abajo. Se corre una vez.

## Dicho antes
- El freno y el vigía salen de leer material ya gastado: los exámenes de `../lista-limpia`, `../lista-limpia-2`, `../oido-chico-2` y sus vecinos, y el cruce de las 14.104 filas de `../conjunto3`. Ninguno de ellos juzga aquí.
- **Escribí las frases mientras ajustaba las piezas, con la misma cabeza.** Las piezas solo cambiaron por lo que enseñó el cruce, pero no es un examen ciego.
