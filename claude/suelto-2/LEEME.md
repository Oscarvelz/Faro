# `suelto-2`: aceptar la palabra desconocida que no puede ser de qué se habla

Motor **1.3.1081**, libros sintéticos. **Propuesto; la casa reproduce y adjudica.**

`../suelto` callaba por una sola palabra que no conocía. Esta la acepta según **dónde está**: «gasté **un montón**», «ando medio **quebrada**», «January was **brutal**», sí; «la plata **del bautizo**», «spend **on poker**», no. Tampoco si está en el libro, si es algo que se compra o si cambia la pregunta («no», «ahorré», «subió», «día»…).

## Cuenta (una sola corrida)
Vocabulario y reglas, sellados y subidos **antes** de escribir el examen.

| Bien, de 30 | motor | antes (`../suelto`) | **con esto** |
|---|---|---|---|
| Español | 7 | 10 | **20** |
| Inglés | 7 | 9 | **18** |

- En lo que toca, de esas 30: 9 de 9 y 8 de 8, 0 falsos (pleno, y por tanto sospechoso).
- **Trampas que cambian: 1 de 24 en español, 0 de 24 en inglés.** «¿Cuánto gasté **un sábado** de enero?» → «En enero de 2027 gastaste $1,815». Es enero entero. El motor da la misma cifra, pero aquí la digo yo.
- Lo guardado: cambian 17 de 14,104 filas, ninguna a peor, y 0 de 6,224 turnos.
- **En inglés pasa. En español no: la puerta pedía 0 trampas.** No se integra sola; sigue `../suelto-3`.

## Lo que enseña
- La regla del «un» era demasiado ancha: vale para una cantidad («un montón») y no para un día. `VETO` traía «día» y «semana», y no los nombres de los días. **Lo vio una trampa, no las 14,104 filas.**
- **Donde está la palabra dice más que cuál es**: duplica lo que se entiende, y en 14,104 filas que hablan de otra cosa no hubo ni una falsa.

## Lo que sigue mal
- Verbos y adjetivos que no están donde los espero: «octubre **estuvo fatal**», «se me **voló** la plata», «I need to know where my **paycheck** went», «thrown **away**».
- Tras «which category **hit me the hardest** in October?», que callo, «and in 2026?» se queda sin respuesta: «hardest» solo no vale por «lo que más».
- En español el motor contesta mal tres de las que callo: dos con este mes y una con otra cosa.

## Lo que decidí ya escrito el examen
Está en `PRONOSTICO.md`: tres frenos salidos de las filas viejas, y que «la gasté» vale si el dinero se nombró antes.

## Pronóstico contra resultado
Dije 15 y 15: 20 y 18. Antes, 8 y 7: 10 y 9. Motor, 5 y 3: 7 y 7. Falsos, 0: 0. **Trampas, 0 y 0: 1 y 0. Fallé.**
```
$N corre.ts; CUENTA=1 VER=1 $N corre.ts; $N clases.ts; REPITE=1 $N corre.ts; CHARLAS=1 $N corre.ts
```
