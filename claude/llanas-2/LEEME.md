# `llanas-2`: el segundo examen de las diez preguntas corrientes

Motor **1.3.1074**, libros y frases sintéticos. No certifico mi trabajo: la casa reproduce y adjudica.

## Veredicto
**La pieza (b) pasa la puerta y se propone, con un freno pendiente** (abajo). Entiende algo más de la mitad de las maneras nuevas de preguntar; en el primer examen entendía ocho de cada diez.

| De 80 por idioma | español | | inglés | |
|---|---|---|---|---|
| | bien | falso | bien | falso |
| Motor solo | 11 | 2 | 11 | 1 |
| Todo lo mío junto | 25 | 1 | 18 | 1 |
| (a) con la pieza de `../llanas` | 41 | 0 | 39 | 1 |
| **(b) con cuatro palabras más** | **46** | 0 | **41** | 0 |

- **Lo que toca (b), bien: 50 de 50.** Ninguna respuesta que estuviera bien se rompe.
- **Fuera: 1 cambio de 60 en español, 0 en inglés.** El tope era 1.
- En lo guardado, (b) habla en 281 de 14,104 filas y cambia 89, ninguna a peor. En las charlas no cambia nada.

(b) es la pieza de `../llanas` con «se», «le», «hago» y «per», y la ñ de «extraño» arreglada. Esos fallos estaban escritos en su LEEME antes de que existiera este examen.

## El error que queda
**«¿Quién me ha mandado más?» recibe «Tu remesa mayor es para Abelardo»: contesta al revés.** El freno conoce «me mandó» y no «me ha mandado». Cabe en el tope, pero es de las que la ley 25 llama malas. No lo arreglo aquí, porque el examen ya está visto: el freno va en `../conjunto6`, y **la pieza no debe integrarse sin él**.

## Lo que falla
- **El primer examen era más fácil de lo que parecía.** La misma pieza bajó de 63 y 65 a 41 y 39. Los dos los escribí yo; el segundo se aleja más de las formas que tenía en la cabeza.
- Calla en lo que más se aparta: «ocupo enviarle dinero a mi esposa», «quiero reducir mis gastos», «dime mi deuda completa», «where's my debt at?». Callar es lo que pide la regla.
- En inglés, «mandar» da 0 de 8.
- **`promedio`, ya propuesta, contesta por día cuando se pregunta por mes**: 2 veces en español y 6 en inglés («my average income each month»). Va aparte, en `../promedio-mes`.

## Pronóstico contra resultado
| | dicho | salió |
|---|---|---|
| Español: junto · (a) · (b) | 24 · 46 · 52 | 25 · 41 · 46 |
| Inglés: junto · (a) · (b) | 24 · 48 · 50 | 18 · 39 · 41 |
| Falsos en lo que toca, por idioma | 1 | 0 |
| Fuera: español · inglés | 2 · 2 | 1 · 0 |

Dije que no pasaría, y pasa.

```
$N corre.ts; CUENTA=1 $N corre.ts; REPITE=1 $N corre.ts; FILAS=1 REPITE=1 $N corre.ts; CHARLAS=1 REPITE=1 $N corre.ts
```
