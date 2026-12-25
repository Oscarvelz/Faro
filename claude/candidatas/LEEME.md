# `candidatas`: las 12 familias que salieron de «nada»

Medido contra main **1.3.1060**, con libros y frases sintéticos. No certifico mi trabajo: la casa reproduce y adjudica.

## Veredicto
**11 de las 12 pasan su puerta en los dos idiomas y quedan como PROPUESTO. `ingreso` no pasa: en inglés solo añade 1 acierto a lo que ya hace la grande.** La pieza va detrás de la fila y delante del motor.

| Aciertos, de 96 por idioma | español | inglés |
|---|---|---|
| El motor solo | 28 | 20 |
| La fila entera | 28 | 19 |
| La fila, con la grande detrás | 34 | 30 |
| **La fila, con la pieza detrás** | **93** | **91** |
| Falsos: motor / fila / con la pieza | 7 / 7 / 0 | 5 / 4 / 0 |
| Fuera, de 48: se mete | 0 | 0 |

**Es casi un pleno, así que es sospechoso.** Escribí el examen, y después la pieza, sabiendo qué frases había. En `../segundos`, piezas mías que daban casi 100 % en su primer examen bajaron a 66 % en español y 57 % en inglés con frases nuevas. Espero lo mismo aquí. Antes de integrar hace falta un segundo examen.

## Por familia, aciertos de 8
| | Hoy, con la grande (es / en) | Con la pieza (es / en) | |
|---|---|---|---|
| acciones | 0 / 0 | 8 / 8 | pasa |
| archivo | 0 / 0 | 7 / 7 | pasa |
| recorte | 0 / 0 | 8 / 8 | pasa |
| sintesis | 4 / 3 | 8 / 8 | pasa, con el defecto de abajo |
| meta | 3 / 4 | 8 / 8 | pasa; quita 4 y 3 falsos |
| deriva | 4 / 2 | 7 / 7 | pasa |
| disponible | 1 / 4 | 8 / 8 | pasa; quita 3 y 1 falsos |
| ingreso | 6 / 7 | 8 / 8 | **no pasa**: +2 / +1 |
| persona | 4 / 5 | 8 / 8 | pasa |
| calculadora | 5 / 2 | 8 / 8 | pasa |
| futuro | 4 / 1 | 8 / 7 | pasa |
| ya-pague | 3 / 2 | 7 / 6 | pasa |

## En los exámenes viejos
La puerta pedía no pasar del 2 % en las filas de fuera y no estropear ninguna buena.
- **Fuera:** 33 de 2,343 (1.4 %); 15 en español y 18 en inglés. Las leí todas: 29 contestan lo preguntado, que es de estas familias. **4 no valen:** «can I pay water?» y «can I pay rent?», que el motor contestaba bien, reciben «todavía no lo has pagado»; y «how much have I saved this year?», dos veces, recibe la proyección a diciembre.
- **Dentro:** toma 7 de 3,706. Arregla 2, deja bien 2 y no estropea ninguna buena.

**Un defecto mío:** las otras 3 eran silencio y ahora son respuestas a otra pregunta. «¿En cuánto cierro si gasto 1945?» recibe el cierre del mes **sin contar los 1945**. `sintesis` deja pasar un monto sin mirarlo. No lo arreglo aquí, porque la pieza ya está sellada.

## La fila estorba en 3 filas
«¿Pagué Tonada este mes?», «is Vidora paid?» y «did I pay Tonada this month?» las contesta bien el motor. La fila llega antes, con `historia`, y dice cuánto se gastó. `ya-pague` tendría que ir delante de `historia`.

## Lo que se ve del motor
- **«¿Cuánto tengo libre?»** resta lo programado y no suma lo que queda del mes: «−C$5,520», con C$4,480 en mano. Ya estaba en `../especimenes-motor` (`libre-sin-lo-que-hay`). Por eso la pieza no pregunta eso, sino «¿cuánto puedo gastar este mes?», que cumple la ley 22.
- **La meta tomada por cuota** sigue siendo el peor: 7 de 16 filas.
- «Quiero enviarle dinero a mi hermano» contesta «Claro se hace desde Remesas»: la frase sale coja, sin a quién.

## Pronóstico contra resultado
| | dicho (es / en) | salió (es / en) |
|---|---|---|
| Motor | 25 / 22 | 28 / 20 |
| Fila | 32 / 28 | 28 / 19 |
| Con la grande | 42 / 40 | 34 / 30 |
| Con la pieza | 74 / 72 | 93 / 91 |
| Falsos que añade | 0 / 1 | 0 / 0 |
| Fuera | 0 / 1 | 0 / 0 |
| Viejas que toma / estropea | 40 / 2 | 40 / 0 buenas, 3 silencios |
| Familias que pasan | 9 | 11 |

## Lo no probado
- **`deriva` se juzga por si habla de avisos, no por si el aviso es cierto.**
- `persona` con un libro que sí haya aprendido apodos: en los míos no hay ninguno.
- En inglés, mandar un monto («send 50 to my mom»): el motor abre un borrador y la pieza lo deja pasar.
- Frases de otra mano.

## Preguntas aparcadas
1. A «¿de dónde puedo recortar?» la pieza contesta la categoría que más se llevó el mes. Si esa categoría son las remesas a la familia, ¿se dice igual, o Faro nombra la siguiente?

## Lo que sigue
Segundo examen de las 12 con frases nuevas; el monto en `sintesis`; los vetos «can I pay» y «have I saved» con periodo; y `ya-pague` delante de `historia`.

## Reproducir
Desde `claude/candidatas`, con `N="node --import ../asesor-libro-nuevo/hook.mjs --experimental-strip-types --no-warnings"`. `VOCES` es lo que oye la grande y no va en el repo; sin ella, la columna de la grande se cuenta de `corrida/`.
```
for q in examen ajenas; do for p in 0 1 2 3; do QUE=$q PARTE=$p PARTES=4 VOCES=… $N corre.ts & done; wait; QUE=$q PARTES=4 REPITE=1 $N corre.ts; QUE=$q CUENTA=1 $N corre.ts; done
$N --test candidatas.test.ts
```
