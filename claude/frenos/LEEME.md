# `frenos`: lo que `ciego-2` enseñó

Motor **1.3.1075**, libros y frases sintéticos. No certifico mi trabajo: la casa reproduce y adjudica.

## Veredicto
**No pasa su puerta en español, por una regla que escribí mal; en inglés pasa.** La regla decía que mis piezas hablaran en 1 trampa de 22 como mucho, y en español hablan en 2. Las dos respuestas son de `agenda`, que no toqué, y me parecen buenas: a «¿qué pagos caen en sábado?» contesta «El sábado 20 de febrero de 2027 te toca pagar: «Teléfono»». Debí contar las que contestan **mal**. No cambio la regla después de ver el resultado: la misma pieza va a otro examen, `../ciego-3`, con la regla bien escrita.

| Por idioma | español | | inglés | |
|---|---|---|---|---|
| | antes | con frenos | antes | con frenos |
| «Cuántas veces», de 20, bien | 0 | **20** | 0 | **19** |
| Fechas que no existen, de 10, bien | 0 | **10** | 0 | **10** |
| Trampas en que habla una pieza, de 22 | 4 | 2 | 3 | 1 |
| Las 28 que no deben cambiar: cambios | | 0 | | 0 |

- «Antes» es todo lo mío junto (`../me-mandan`). **El motor solo acertaba 7 y 9 de «cuántas veces», y mi pieza `frecuencia` se los quitaba todos**: contestaba con las veces de este mes.
- Lo que toca, bien: 59 de 59.
- 14,104 filas viejas: cambian 35, ninguna a peor. De 6,224 turnos de charla, cambian 3: dos callan una proyección que nadie pedía y el otro mejora.

## Qué hace
1. «¿Cuántas veces he pagado internet?», sin periodo, cuenta todo el libro y lo dice: «En total fueron 6 veces».
2. «¿Cuánto gasté el 31 de abril?» → «El 31 de abril no existe: abril solo tiene 30 días». El motor contestaba «ese día no salió nada».
3. El oído pequeño solo da «lo que queda» si la frase habla de gastar o de lo que queda, y «ahorro futuro» si habla de ahorrar.
4. `ranking` calla cuando se comparan dos cosas.

## Lo que falla o no se probó
- «Number of times I've bought coffee», sin signo de pregunta: el motor la toma por algo que anotar.
- El 29 de febrero se da por inexistente si ningún año del libro es bisiesto. Un libro que pase por 2028 no lo dirá.
- Que sin periodo se cuente todo el libro es la ley 12 llevada a contar veces. **Es lectura mía.**

## Pronóstico contra resultado
| | dicho | salió |
|---|---|---|
| Cuántas veces, por idioma: antes · ahora | 7 · 18 | 0 · 20 y 19 |
| Fechas que no existen, por idioma | 9 | 10 |
| Trampas en que habla una pieza: antes · ahora | 4 · 1 | 4 y 3 · 2 y 1 |

```
$N corre.ts; CUENTA=1 $N corre.ts; VER=1 $N corre.ts; REPITE=1 $N corre.ts; CHARLAS=1 REPITE=1 $N corre.ts
for p in 0 1 2 3; do FILAS=1 PARTE=$p TROZOS=<carpeta> $N corre.ts & done; wait; FILAS=1 REPITE=1 TROZOS=<carpeta> $N corre.ts
```
