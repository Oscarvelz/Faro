# `candidatas-2`: el segundo examen de las 12 candidatas

Medido contra la **1.3.1060** y contra la **1.3.1070**, la que vive. No certifico mi trabajo: la casa reproduce y adjudica.

## Veredicto
**Retiro la propuesta de `../candidatas`. Ninguna de las 12 familias pasa.** Con frases nuevas, la pieza añade 9 aciertos de 120 en español y 8 de 120 en inglés.

| Aciertos | primer examen, de 96 (es / en) | éste, de 120 (es / en) |
|---|---|---|
| El motor solo | 28 / 20 | 28 / 21 |
| La fila entera | 28 / 19 | 28 / 21 |
| La fila, con la grande detrás (solo 1.3.1060) | 34 / 30 | **37 / 40** |
| La fila, con la pieza detrás | **93 / 91** | **37 / 29** |

El casi pleno del primero no medía cuánto entiende la pieza. Medía que yo sabía qué frases había. Cuando habla, acierta 20 de 21; el problema es que casi nunca habla.

## Por familia: aciertos que añade a la fila, de 10
| | es | en | |
|---|---|---|---|
| meta | +3 | +3 | no pasa: 1 falso en inglés |
| archivo, ingreso, ya-pague | +1 | +1 | no pasan |
| deriva, disponible, persona | +1 | 0 | no pasan |
| futuro, sintesis | 0 | +1 | no pasan |
| acciones, recorte, calculadora | 0 | 0 | no pasan; en calculadora el motor solo ya hace 8 de 10 |

- **El falso:** «72000 in a year and a half» lo calcula a 12 meses, no a 18. En español lo lee bien.
- **La grande gana** en persona (5 / 6), ingreso (4 / 7) y acciones (3 / 3). Pero ya no vive en la app: su código salió en la 1.3.1063. En ese territorio hoy hay silencio.

## Los tres vetos (la v2) sí hacen lo suyo
| | v1 | v2 |
|---|---|---|
| Se mete en este examen, de 120 de fuera | 3 | 0 |
| Convierte un silencio viejo en otra respuesta | 4 | 1 |
| Estropea una vieja buena | 0 | 0 |

Quedan dos defectos sin vetar, vistos en los exámenes viejos. «¿Cuánto queda en mis ahorros?» y «how much is left in my savings?» reciben lo que queda del mes; el motor las contestaba bien. Y «mes de menos ingreso» recibe el ingreso piso.

## Entre las dos versiones
Las piezas toman lo mismo y los veredictos son idénticos. Cambia el texto de 17 respuestas del motor: la 1.3.1070 ya no cuenta las cuotas de préstamo dentro de lo gastado, como manda la ley 8.

## Pronóstico contra resultado
| | dicho (es / en) | salió (es / en) |
|---|---|---|
| Motor | 25 / 22 | 28 / 21 |
| Fila | 28 / 24 | 28 / 21 |
| Con la pieza | **66 / 64** | **37 / 29** |
| Falsos que añade | 0 / 0 | 0 / 1 |
| Fuera, v1 / v2 | 3 / 0 | 3 / 0 |
| Familias que pasan | 7 | **0** |
| Respuestas que cambian de versión | menos de 5 | 17, ningún veredicto |

Esperaba que bajara a la mitad. Bajó a la tercera parte.

## Lo que salió mal
- **Dije en `REGLAS.md` que la v2 se ensancharía, y no lo hice.** Tenía el examen recién escrito en la cabeza; ensancharla así habría repetido el error del primero.
- **`REGLAS.md` dice que ninguna frase está en otro material, y dos sí están:** «¿puedo pagar el alquiler?» (`../agenda`) y «export my book» (`../faro-mismo`). Lo vi después de sellar. Ninguna está en el material de estas piezas.

## Lo que enseña
Una mano de vocabulario cerrado no miente, pero solo entiende lo que su autor imaginó. Las otras veintitantas piezas están hechas igual, y en `../segundos` ya bajaron a 66 % y 57 %. Para ganar cobertura hace falta un oído pequeño que diga la familia y, detrás, manos que saquen el dato.

## Lo no probado
Frases de otra mano. Este examen y la pieza son de la misma.

## Preguntas aparcadas
Ninguna nueva.

## Lo que sigue
El oído pequeño para estas familias, con su propio examen.

## Reproducir
Como en `../candidatas`, con `corre.ts` de aquí. Para la 1.3.1070 se copia `claude/` en un árbol de la rama `source` y se corre allí.
```
for p in 0 1 2 3; do PARTE=$p $N corre.ts & done; wait; REPITE=1 $N corre.ts
V=1.3.1070 CUENTA=1 $N corre.ts; V=1.3.1060 GRANDE=1 CUENTA=1 $N corre.ts; QUE=ajenas CUENTA=1 $N corre.ts
$N --test candidatas-2.test.ts
```
Sin `VOCES`, la 1.3.1060 no repite la columna de la grande.
