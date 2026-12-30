# `oido-6` · el oído sin nada de Grok: frases mías y de Mistral
**No pasa.** Acierta el doble que lo anterior, pero menos de la mitad, que es lo que piden las reglas. No hay paquete para la app.

## Veredicto, en filas (lo apartado de Mistral, corrido una vez)
| | Español | Inglés |
|---|---|---|
| Preguntas que el sistema, sin oídos, no contesta bien | 73 | 82 |
| Acierta lo anterior (`../dos-oidos-2`) | 13 | 15 |
| Acierta lo de aquí, sin vigía | 21 | 27 |
| **Acierta lo de aquí, con vigía** | **26** | **33** |
| El oído de Grok (`../oido-5`), con vigía, en este mismo examen | 20 | 32 |
| El oído contesta otra cosa | 2 | 8 |
| Estropea, de las que ya salían bien | 0 de 25 | 0 de 15 |
| Se mete en lo de fuera | 0 de 39 | 1 de 39 |
| Pierde un tiempo, como «para el verano» | 2 de 5 | 0 de 3 |

| Puerta | Español | Inglés |
|---|---|---|
| 1. acierta la mitad | **no** | **no** |
| 2. mejora en 10 | sí | sí |
| 3. contesta otra, a lo sumo 1 de 10 | sí | **no** (8 de 41) |
| 4. estropea 2 o menos | sí | sí |
| 5. fuera, 2 % | sí | **no** (1 de 39) |
| 6. tiempo, 2 o menos | sí | sí |
| 7. sin vigía, la mitad | **no** | **no** |
| Vigía: corrige un tercio | **no** (5 de 24) | **no** (6 de 30) |
| Vigía: estropea 2 o menos | sí | sí |
| Vigía: queda en otra, 10 % | **no** (1 de 6) | sí |
| Vigía: fuera, 2 % | sí | **no** |

**Mi pronóstico falló:** decía que el oído pasaba en español y que el vigía corregía más de un tercio.

## Por qué no llega
- **Mistral escribe más variado que Grok**, y eso es lo que se le pidió. «¿Dónde hay grasa que cortar?» no comparte ni una palabra con «¿de dónde puedo recortar?». Este oído se guía sobre todo por las palabras, no por la idea de la frase, y ahí se queda callado: 28 y 25 veces.
- **Más frases ayudan cada vez menos.** Preguntas que entiende según cuántas frases de Mistral aprendió. No cuentan `pagado` ni las tres nuevas:

| Frases de Mistral | Lo apartado, es (de 82) | en (de 86) | Las de Grok, es (de 299) | en (de 303) |
|---|---|---|---|---|
| 0 | 30 | 28 | 79 | 56 |
| 449 | 37 | 33 | 88 | 57 |
| 883 | 38 | 39 | 97 | 67 |
| 1.245 | 39 | 44 | 100 | 85 |

El inglés sigue subiendo. El español, en lo apartado, casi se ha parado.

- **Unas pocas de las que cuentan mal son buenas respuestas del motor** dichas de otra manera, como «What did I earn in January?». A ojo, tres por idioma. Ni con ellas llega a la mitad.

## Cómo se hizo
1. De las 1.600 frases quité 70: ya estaban en un examen o la etiqueta no era la suya. Aparté 285 y enseñé con 1.245, más unas propias.
2. Tres preguntas nuevas: cuánto queda libre después de los recibos, cómo se exporta el libro y cuánto habrá apartado en un mes.
3. Umbral, peso de las frases y frenos se ajustaron con mis exámenes gastados, las 955 de Grok y el cruce. **De Grok no aprendió ninguna frase, pero sus frases sí sirvieron para ajustar.** Si hay que borrar también eso, basta con volver al umbral de 0,8 y quitar los frenos «propios de oido-6» de `pieza.ts`.
4. Se selló antes de correr.

## Reservas
- Yo leí las 1.600 al repasar etiquetas, y lo apartado es de la misma mano que enseña. Con personas saldrá peor.
- Dos frases de lo apartado coinciden con dos mías de plantilla: «me cobraron dos veces lo mismo» y «how much longer until the month is over».
- **En el cruce con 14.104 filas de exámenes viejos** 89 pasan a estar bien y 1 deja de estarlo. En 8 en que antes callaba ahora se equivoca. Con este cruce ajusté los frenos, así que la cifra es optimista.
- **En 6.224 turnos de conversaciones guardadas cambian 4, y 3 a peor:** «si partimos los gastos a la mitad, ¿cuánto me toca el mes pasado?» pierde la mitad, y «how much will come in in January?», dos veces, contesta con el enero pasado. No lo corregí, porque ya estaba sellado.
- **Licencias:** `LICENCIAS.md`. No soy abogado.

## Reproducir
`python -I entrena.py <carpeta de es.whl y en.whl> <spacy_lookups_data-1.0.5…whl> es compara` (y `en`). `EX=examen/examen.jsonl P=n $H cuenta.ts` da la tabla; con `VER=1`, cada fallo. `corrida/g-todo.jsonl` es el oído de Grok en este examen. `$H` está dentro de `corrida.sh`.
