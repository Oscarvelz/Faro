# `entro`: lo que entró en un período, dicho de cualquier manera

Motor **1.3.1082**, libros sintéticos. **Propuesto; la casa reproduce y adjudica.**

Contesta cuatro cosas: **cuánto** entró, **de dónde** (cada fuente con su cifra y su parte), la fuente que **más** trajo y la que **menos**. Va detrás de todo lo propuesto.

## Cuenta (una sola corrida)
Vocabulario y reglas, sellados y subidos **antes** de escribir el examen.

| Bien, de 20 | motor | antes (`../suelto-3`) | **con esto** |
|---|---|---|---|
| Español | 2 (9 falsos) | 3 (9 falsos) | **18** (1 falso) |
| Inglés | 4 (4 falsos) | 4 (5 falsos) | **17** (0 falsos) |

- En lo que toca: 16 de 16 y 14 de 14, **0 falsos** (pleno, y por tanto sospechoso: preguntas y vocabulario son de la misma mano).
- **Trampas que cambian: 0 de 30 en español, 1 de 30 en inglés.** «How much do I **want** to make this year?» → «In 2027, through today, C$43,082 came in». Pide un deseo y contesto lo que hubo.
- Lo guardado: cambian 20 de 14,104 filas y 8 de 6,224 turnos, ninguno a peor.
- **En español pasa. En inglés no: la puerta pedía 0 trampas.** Sigue `../entro-2`.

## Qué hace hoy el motor
- «¿De dónde me vino la plata en septiembre?»: no la entiende.
- «¿Cómo se repartieron mis ingresos en 2026?»: «Repartido en **2026 partes**: $1 cada una».
- «How much was I paid in September?»: contesta lo **gastado**. Mi pieza `historia` también; `entro` manda sobre ella solo en ese caso.
- «¿Cuánto me entró **desde** noviembre?»: solo noviembre. Son los 8 turnos que cambian.

## Lo que sigue mal
- El falso que queda en español no es de esta pieza: «¿qué fue lo que más me dejó en enero?» lo contesta `ranking`, y a «¿y en octubre?» el motor responde lo gastado.
- «Este año ha sido raro, ¿de dónde me ha venido el dinero?», y en inglés igual: calla.
- «Give me the details of what I've earned…» y «I made a killing»: calla. La segunda, a propósito: «I made a cake» se le parece demasiado.

## Un defecto mío, hallado aquí y que no es de aquí
`../preguntas/comun.ts`, de donde leen el libro casi todas mis piezas, solo mira si la línea está activa. **El motor además descarta lo apartado en el Archivo, lo quitado y lo que pasa entre cuentas propias.** Ningún examen lo vio porque mis libros no llevan esas líneas. `entro` ya las descarta, y nombra las del Archivo. Las demás piezas se miden en `../lineas`.

## Pronóstico contra resultado
Dije 17 y 16: 18 y 17. Antes, 6 y 7: 3 y 4. Motor, 5 y 6: 2 y 4. Falsos en lo que toca, 0: 0. **Trampas, 0 y 0: 0 y 1. Fallé en inglés.** Lo que decidí ya escrito el examen está en `PRONOSTICO.md`.
```
$N corre.ts; CUENTA=1 VER=1 $N corre.ts; REPITE=1 $N corre.ts; CHARLAS=1 $N corre.ts
```
