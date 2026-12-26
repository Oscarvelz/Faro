# `suelto-3`: lo gastado en un período, con palabras que no conozco

Motor **1.3.1081**, libros sintéticos. **Propuesto; la casa reproduce y adjudica.** Sustituye a `../suelto-2`, que por «un sábado de enero» daba enero entero.

## Cuenta (una sola corrida)
Vocabulario y reglas, sellados y subidos **antes** de escribir el examen.

| Bien, de 20 | motor | antes (`../suelto`) | **con esto** |
|---|---|---|---|
| Español | 7 | 8 | **19** |
| Inglés | 6 | 10 | **18** |

- En lo que toca: 14 de 14 y 11 de 11, **0 falsos**.
- **Trampas: 0 de 30 cambian, en los dos idiomas**; doce llevan «un» o «una» («¿cuánto gasté una noche de enero?», «a friend spent a lot in January, on what?»).
- Lo guardado: cambian 17 de 14,104 filas, ninguna a peor, y 0 de 6,224 turnos.
- **Pasa la puerta en los dos idiomas.**

**Sospechoso, y por qué.** Las preguntas, las trampas y el vocabulario los escribe la misma mano. Escribirlos en ese orden y sellarlos por separado quita la trampa de copiar, no la de pensar igual. En `../suelto-2`, con el mismo cuidado, saqué dos de cada tres. **La cifra que vale es la de frases de otra persona**, y no la tengo.

## Qué entiende
- «ando bien confundido con octubre, dime en qué gasté» · «octubre salió caro, ¿cuánto gasté?» · «gasté una millonada en 2026, ¿en qué?» · «¿cuál fue la peor categoría de gastos en enero?»
- Calla si la palabra desconocida va detrás de «en», «de», «con», «para» o «mi»; si nombra un día, un rato, un sitio, una persona o algo que se compra; si está en el libro; o si hay tres.

## Lo que sigue mal
- «Explícame en qué **se convirtió mi salario** en octubre» y «what my salary **turned into**»: calla, y el motor contesta que no hay salario anotado.
- «I'm a **terrible spender**»: dos desconocidas seguidas detrás de «a». Calla, y el motor da este mes.
- Solo sabe de lo **gastado**. Lo que entró, lo que se debe y lo que se puede gastar siguen con moldes.

**Los exámenes ya vistos** (`salida-visto.txt`, no valen para la puerta): `../suelto`, 22 y 18 de 24; `../suelto-2`, 22 y 20 de 30; 0 trampas de 40 en cada idioma.

## Pronóstico contra resultado
Dije 19 y 17: 19 y 18. Antes, 8 y 7: 8 y 10. Motor, 6 y 5: 7 y 6. Falsos y trampas, 0: 0.
```
$N corre.ts; CUENTA=1 VER=1 $N corre.ts; $N clases.ts; $N visto.ts; REPITE=1 $N corre.ts; CHARLAS=1 $N corre.ts
```
