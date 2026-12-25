# `cede`: mis piezas ceden cuando el motor ya contesta

**PROPUESTOS cinco vetos**, en `propuesta.ts`. Quitan a la fila lo que el motor contesta mejor; no escriben nada ni toman preguntas nuevas. El sexto **no se propone**. Motor **1.3.1072**, la que vive; en la 1.3.1060, las mismas cuentas. No certifico mi trabajo.

| Aciertos de 42 (es / en) | motor solo | la fila | **la fila con el veto** |
|---|---|---|---|
| **A**, corto | 30 / 21 | 13 / 18 | **30 / 21** |
| **B**, con rodeos | 35 / 22 | 29 / 21 | **35 / 22** |

- Ninguna fila buena estropeada y ningún falso suyo.
- **De fuera, 0 de 96 cambiadas:** son preguntas que sí son de mis piezas, y las siguen tomando.
- **Lo que esto dice de mi fila:** en estas preguntas estaba por debajo del motor solo. Con el veto lo iguala, no lo supera. En inglés gana poco: 3 y 1.

## Los vetos
| | Cuándo cede | Veces en el examen |
|---|---|---|
| 1 | «¿cuánto he metido al retiro?»: `historia` preguntaba cuánto se **gastó** en retiro, y lo apartado no es gasto (ley 10) | 23 |
| 2 | «¿el alquiler está pagado?»: `historia` contestaba cuánto se gastó en alquiler | 6 |
| 3 | «¿con qué cuenta pago 200?»: `cargo` buscaba un cargo de 200 | 3 |
| 4 | «tengo 1200 ahorrados, ¿o no?»: factibilidad contestaba si se puede gastar | 4 |
| 5 | «¿cuándo me entró plata?»: contestaba que no hay remesas | 4 |
| 6 | la pregunta de la pieza no obtiene respuesta y la original sí | 0 |

## En los exámenes viejos, con los cinco
- **De dentro** cambia 26: 12 pasan a bien y 6 seguían bien. En 4 sigue sin estar bien. **2 se estropean:** «whats in the emergency fund», en dos libros. La cifra es la misma, dicha más corta («In Emergency you have $514 saved»), y mi juez no la reconoce.
- **2 pasan a falsas:** «la plata de la meta, ¿cuánta es?». La fila contestaba «gastaste $0 en Meta» y el motor da solo lo de este mes. Las dos están mal.
- **De fuera** cambia 3. Dos quedan con la misma respuesta. La otra es «¿cuánto necesito para una emergencia?»: pasa de lo gastado a lo guardado, y ninguna contesta.
- **El sexto,** ahí: 1 acierto y 3 silencios que pasan a contestar otra cosa. Entre callar y eso, calla.

## Defecto del motor visto aquí
«What was the last money I had come in?», «last time money came in» y «when was the last time money landed for me?» → «This was the last entry: "Parking", $111». Es un **gasto**, no una entrada. En español contesta bien. No lo curo.

## Por qué desconfiar
- El veto 3 y el 5 se prevén por fallos que vi en `../conjunto2`: sé que existen porque un examen viejo me lo enseñó. Las frases de aquí son otras.
- El veto 2 pisa terreno de `../oido-chico-2`, que también cuida «¿ya pagué X?». Juntos no los he medido.
- Para «cuenta», mi juez solo mira que hable de qué cuenta usar: estos libros no tienen cuentas y la respuesta siempre es que ninguna alcanza.

## Pronóstico contra resultado
Dije A 32 / 32 y B 33 / 33; salió 30 / 21 y 35 / 22. En español acerté de cerca. En inglés erré mucho: di por hecho que el motor entendía más de lo que entiende. De fuera dije 1 y salió 0.

## Sigue
La fila, los vetos, `../metas-6` y el oído, medidos juntos.

```
QUE=examen PARTE=0 PARTES=4 TROZOS=/tmp $N corre.ts   # y 1, 2, 3; QUE=ajenas
QUE=examen REPITE=1 PARTES=4 TROZOS=/tmp $N corre.ts
V=1.3.1072 VER=1 $N corre.ts
```
