# `oido-chico-2`: el oído pequeño, con más material y dos exámenes nuevos

**Cuatro familias quedan PROPUESTAS: «¿ya pagué X?», exportar, disponible y ahorro a futuro.** De 240 frases de fuera toman **una**, sin ningún falso. **Retiro la propuesta de «¿algo raro?»** de `../oido-chico`: aquí no llega. Motor **1.3.1071**, la que vive; en la 1.3.1060, las mismas cuentas. No certifico mi trabajo.

| Aciertos de 72 (es / en) | la fila | con el oído, las doce | **con las cuatro propuestas** |
|---|---|---|---|
| **A**, como en el teléfono | 11 / 11 | 47 / 45 | **27 / 25** |
| **B**, hablado, con rodeos | 6 / 6 | 36 / 32 | **18 / 18** |
| De fuera, de 240 | | se mete en 11 | **en 1** |
| Falsos suyos | | 0 | **0** |

## La puerta, grupo por grupo
Aciertos que añade, de 6 (es / en). Pedía al menos 2 en los cuatro sitios, sin falsos.

| | A | B | |
|---|---|---|---|
| **pagado** | +6 / +3 | +3 / +4 | **pasa** |
| **exportar** | +3 / +3 | +2 / +3 | **pasa** |
| **disponible** | +4 / +4 | +3 / +2 | **pasa** |
| **ahorro a futuro** | +3 / +4 | +4 / +3 | **pasa** |
| raro | +1 / +2 | +4 / +2 | no, por A en español: la fila ya acertaba 3 de 6 |
| mandar | +3 / +4 | +3 / +1 | no, por B en inglés |
| cierre | +4 / +3 | +3 / +1 | no, por B en inglés |
| a estas alturas | +2 / +2 | +1 / +3 | no, por B en español |
| aprendido | +4 / +2 | +1 / +5 | no, por B en español |
| recorte | 0 / +4 | +2 / +2 | no, por A en español |
| bolsillos | +3 / +2 | +1 / 0 | no |
| estable | +3 / +1 | +3 / 0 | no |

- **Cinco se quedan a una frase de pasar:** raro, mandar, cierre, a estas alturas y aprendido. Con seis frases por casilla, una sola decide; no lo tomo ni como fracaso ni como casi aprobado.
- La única de fuera que toman las cuatro: «excel is hard» recibe cómo exportar.

## ¿Sirvió el material nuevo?
Sí. El oído de `../oido-chico`, tal cual, sobre este mismo examen (`primera.ts`; no estaba en las reglas y no decide nada):

| | añade en A (es / en) | añade en B (es / en) | de fuera |
|---|---|---|---|
| el de la primera | 26 / 28 | 21 / 18 | 13 |
| **este** | 36 / 34 | 30 / 26 | 11 |

Con aquel oído, «raro» tampoco habría pasado aquí. Pagado y exportar, sí: van dos veces, cada una con exámenes nuevos.

## En los exámenes viejos, con las cuatro
- **De dentro** contesta 93: 75 bien, 14 a otra pregunta y 4 falsas. Las 4 falsas son «copia de mis datos» → cómo exportar, la contradicción entre mis exámenes que ya aparqué en `../oido-chico`.
- **Estropea 3 buenas**, todas de `../nada`: «plata para darme gustos, ¿hay?», «how much can I use without dipping into savings?» y «after the fixed stuff, how much is free?». Son libros en rojo o casi. El motor decía «no hay dinero libre» y ahora dice «you have -$871 left». La cuenta es cierta; la frase es peor.
- **De fuera** toma 16 de 4,406 (0.4 %). Seis reciben lo mismo que ya daba el motor y dos piden sacar los gastos a Excel. **Ocho están mal.** Las peores:
  - «puedo gastar cincuenta todos los dias»: el motor contestaba que sí con su cuenta, y se pierde.
  - «how much have I saved this year?», en dos libros: contesta lo que habrá en diciembre.
  - «I'm tired of the bills» y «no, not like that»: contesta lo que queda del mes.
- **En los tres exámenes de `../oido-chico`** no estropea ninguna buena y toma 3 de fuera. Solo vigilan: vi sus fallos antes de escribir el material.

## Por qué desconfiar
- Todas las frases, las de aprender y las de medir, son mías. El material se subió antes de escribir los exámenes, y ninguna frase de examen sale de sus plantillas. Pero la misma cabeza escribió las dos cosas, el mismo día.
- **Una de fuera en 240 es sospechosamente poco.** En los exámenes viejos, que no se escribieron para esto, las malas son 8 de 4,406; ahí sí hay errores que se notan.
- Seis frases por casilla son pocas: el margen de cada familia es ancho.
- Dos plantillas de `material/mas-*.txt` están mal puestas («¿cómo le digo a mi mamá?» como si no fuera de ninguna familia). El entrenador se las salta.
- El sello A incluye el material, que ya estaba en el remoto antes que el examen.

## Pronóstico contra resultado
| | dicho (es / en) | salió |
|---|---|---|
| A con el oído | 36 / 34 | 47 / 45 |
| B con el oído | 28 / 26 | 36 / 32 |
| Falsos suyos | 6 | 0 |
| De fuera, las doce | 12 | 11 |
| Grupos que pasan | 5: pagado, exportar, raro, mandar, ahorro a futuro | 4: acerté tres; no vi disponible |

## Qué se propone servir
`propuesta` de `propuesta.ts`, en lugar de la de `../oido-chico`: detrás de la fila y delante del motor. «¿Ya pagué X?» pasa además delante de `historia`. Remesas y su veto, siempre antes (ley 23). Licencias y tamaño, los de `../oido-chico`: siguen por fallar.

## Sigue
Un freno para «cada día» y «este año», y decir «no queda» cuando el libro está en rojo. Va con examen propio.

```
python -I entrena.py <carpeta con es.whl y en.whl> compara   # los pesos salen iguales, byte a byte
PARTE=0 PARTES=4 TROZOS=/tmp $N corre.ts                      # y 1, 2, 3; QUE=ajenas y los tres de la primera
REPITE=1 PARTES=4 TROZOS=/tmp $N corre.ts
V=1.3.1071 VER=1 $N corre.ts                                  # APAGADAS=raro,… apaga familias
$N primera.ts                                                 # el oído de la primera sobre este examen
```
