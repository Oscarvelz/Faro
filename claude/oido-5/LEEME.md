# `oido-5` · el oído entrenado con las frases de Grok, y el vigía medido otra vez
**El frente 3 pasa en los dos idiomas.** Con una reserva: las frases que examinan son de la misma mano que las que enseñan. El examen que vale es el pedido 2, que solo tiene la casa.

## Veredicto, en filas
| | Español | Inglés |
|---|---|---|
| Preguntas que el sistema, sin oídos, no contesta bien | 239 | 262 |
| Acierta lo anterior (`../dos-oidos-2`) | 31 | 21 |
| **Acierta lo de aquí** | **172** | **159** |
| El oído contesta otra cosa | 1 | 4 |
| Estropea, de las que ya salían bien | 1 de 60 | 0 de 25 |
| Se mete en lo de fuera | 0 de 159 | 0 de 160 |
| Pierde un tiempo, como «la semana pasada» | 0 de 19 | 0 de 15 |

**El vigía:** había 84 y 67 respuestas a otra pregunta. Corrige 43 y 30; hacían falta 28 y 23. No estropea ninguna.

## Cómo se hizo
1. Del pedido 1 (4.800 frases) quité 5 que ya estaban en exámenes. Aparté una de cada cinco **sin mirarlas** y las sellé: 955. Con las otras 3.840 se entrenó.
2. Escribí además unas 4.000 frases mías, casi todas de plantilla: contraejemplos («¿trabajo más los sábados?») y ejemplos de las clases que el pedido no trae.
3. Código, pesos y reglas se sellaron antes de abrir lo apartado. Se corrió una vez.

## Lo que hay que saber
- **Con otra mano acierta menos.** En los cinco exámenes gastados, que escribí yo y usé para ajustar, entiende 487 de 646 frases en español y 451 de 639 en inglés. El oído anterior, 416 y 360. En lo de fuera se mete en 7 de 744 y 2 de 747.
- **Una cifra del pronóstico está mal.** Los 505 y 470 que puse ahí salían con un umbral de 0,65. Lo que se selló y se examinó lleva 0,8, más prudente. Lo del párrafo anterior es lo correcto.
- **Donde menos acierta** es en la mayor fuente de ingresos (4 de 16 y 5 de 16) y, en inglés, en cómo cierra el mes (4 de 15). Buena parte de la primera la contesta el motor a su manera: da la de este mes cuando se pregunta por todas, y el vigía lo deja estar.
- **Las clases del pedido no son perfectas.** Una de cada veinte pide algo como «la semana pasada» o «desde que cobré», que la pregunta llana no sabe decir. Enseñan la clase, pero el oído calla ante ellas.
- **En 6.224 turnos de conversaciones guardadas cambia 1:** «¿qué pasó con mis gastos de agosto?», que antes quedaba sin respuesta.
- **En el cruce con 14.104 filas de exámenes viejos** 58 pasan a estar bien y 2 dejan de estarlo. Otras 9 en que antes callaba ahora se contestan mal.
- **Licencias:** pesos sin wordfreq. En `LICENCIAS.md` consta que hay frases de Grok; no he leído sus condiciones sobre usarlas para entrenar.

## Para la casa: el examen bueno
`bash pedido2.sh <archivo del pedido 2>`. Quita lo que coincida con el pedido 1, arma el examen, corre los cuatro brazos y da el veredicto con las puertas de `REGLAS.md`. Se corre una vez.

## Reproducir
`python -I entrena.py <carpeta de es.whl y en.whl> <spacy_lookups_data-1.0.5…whl> es compara` (y `en`) da los pesos byte a byte. `EX=examen/examen.jsonl P=n $H cuenta.ts` da la tabla. `$H` está dentro de `corrida.sh`.
