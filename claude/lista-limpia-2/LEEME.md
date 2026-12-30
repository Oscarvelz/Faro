# `lista-limpia-2`: el otro oído, también sin wordfreq

Motor **1.3.1134**, la versión viva, con libros sintéticos y el conjunto entero de `../mi-libro`. Es el oído de `../oido-chico-2`, que contesta cuatro cosas: ¿ya pagué X?, cómo exporto, cuánto puedo gastar y cuánto tendré ahorrado en diciembre. Se cambia solo de dónde salen su lista de palabras y las frecuencias.

## Veredicto
**Pasa en los dos idiomas. En inglés, justo en el límite: 2 filas menos, y el margen es 2.** Es PROPUESTA; la casa reproduce y decide.

| Examen nuevo | Viejo | **Limpio** | Control | Margen |
|---|---|---|---|---|
| Español, bien, de 87 | 52 | **53** | 49 | hasta 2 menos |
| Inglés, bien, de 93 | 47 | **45** | 47 | hasta 2 menos |
| Contesta otra cosa, es y en | 0 y 0 | **0 y 0** | 0 y 0 | hasta 2 más |
| De fuera se mete, de 82, es y en | 5 y 4 | **4 y 3** | 5 y 4 | hasta 2 más |

- **El examen puede suspender a alguien:** el viejo acierta el 60 % y el 51 %. Un oído callado sacaría 0.
- **El inglés no se explica por el material,** porque el control, con las mismas frases y la lista vieja, saca 47. En inglés cambian 6 filas de dentro: gana 2 y pierde 4. Con tan pocas no distingo una pérdida pequeña del azar de reentrenar.
- En el examen de `../oido-chico-2`, que ya decidió una vez: viejo 28 y 26, limpio 29 y 25, control 30 y 25. De fuera, viejo 0 y 1, limpio 0 y 1, de 40.

## Las filas de dentro en que difieren
| Pregunta | Viejo | Limpio |
|---|---|---|
| quiero pasar el libro a una hoja de cálculo | calla | **bien** |
| ¿en cuánto va a estar mi alcancía en diciembre? | calla | **bien** |
| pásame los datos a una tabla | **bien** | calla |
| did I make the payment for the rent? | calla | **bien** |
| did the payment for Tonada go through? | calla | **bien** |
| did I clear the rent? | **bien** | calla |
| The internet, done or pending? | **bien** | calla |
| how much breathing room do I have this month? | **bien** | calla |
| how much savings do I close the year with? | **bien** | calla |

«Calla» es que el oído no habla; entonces contesta el motor, o nadie. De fuera, el limpio deja de meterse en «quiero descargar un juego» y en «can the internet be negotiated?», y no se mete en ninguna nueva.

## Un problema que ya tenía
**Los dos oídos se meten en más de lo debido:** el limpio en 7 de 164 (4 %), el viejo en 9. El tope es 2 %. Las de fuera son vecinas a propósito, más difíciles que lo normal. Las siete: «¿ya arreglaron Tonada en el barrio?», «¿ya volvió Tonada?», «¿ya llamaste al agua?», «¿qué copia de llave necesito?», «did you call the phone yet?», «I want to download a game» y «can I export coffee to Europe?». Cambiar la lista no lo empeora ni lo arregla.

## Lo que salió mal
- **La batuta de `../lista-limpia` decía que wordfreq ya no hacía falta, y no era cierto:** quedaba este oído.
- Quedaron 91 y 97 frases de dentro y 82 de fuera, no unas 100: quité 48 que ya existían. Las que cuentan pasan de las 50 que pedían las reglas.
- Al viejo lo vi en el examen de `../oido-chico-2` antes del pronóstico. Está dicho en él.
- Pronostiqué 49 y 51 bien; salieron 53 y 45.

## Lo que hay que saber
- **El examen es de mi misma mano,** como el material.
- `../oido-chico`, el primero, también lleva wordfreq en sus pesos. No entra en el conjunto; queda como prueba de lo que se midió y **no se debe servir**. Lo mismo los pesos viejos de `../oido-3` y `../oido-chico-2`.
- **El oído de `../oido-4` no está dentro del conjunto de `../mi-libro`.** Se midió encima de `../regresos-2`. Los dos oídos juntos sobre el conjunto final no los ha medido nadie.
- El material queda guardado en `pesos/limpia/material.jsonl`. Los pesos se rehacen igual aunque la rama tenga más exámenes.

## Rehacerlo
```
python -I entrena.py <carpeta de es.whl y en.whl> <spacy_lookups_data….whl> limpia compara
H="node --import ../lineas-2/hook.mjs --import ./oidos.mjs --experimental-strip-types --no-warnings"
export OIDO3=$PWD/../lista-limpia/pesos/limpia EX=examen/examen.jsonl     # sobre la 1.3.1134
NOMBRE=limpio OIDO2=$PWD/pesos/limpia SAL=corrida/otra.jsonl $H corre.ts   # sin OIDO2, el viejo; OIDO2=mudo, apagado
P=n $H cuenta.ts
```
