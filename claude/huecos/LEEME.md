# `huecos`: cuatro defectos que mis piezas no tapaban

Motor **1.3.1074**, libros y frases sintéticos. No certifico mi trabajo: la casa reproduce y adjudica.

## Veredicto
**Pasa su primer examen: 56 de 56 en los dos idiomas. Es sospechoso: no la propongo hasta el segundo, `../huecos-2`, con la pieza sin tocar.**

> «¿Cuánto había ahorrado hasta diciembre?»
> **Motor:** «En ahorros tienes C$25,958», que es lo de hoy, sin decirlo. **Con la pieza:** «A fin de diciembre de 2026 llevabas C$13,332 en ahorros, sumando lo que apartaste en tu libro. Hoy son C$25,958.»

| De 56 por idioma | español | | inglés | |
|---|---|---|---|---|
| | bien | falso | bien | falso |
| Motor solo | 12 | 38 | 6 | 34 |
| Todo lo mío junto | 17 | 31 | 6 | 34 |
| **Con `huecos`** | **56** | 0 | **56** | 0 |

De fuera, 0 cambios en 64.

| Clase (14 por idioma) | Qué hace la pieza | motor es · en |
|---|---|---|
| rojo | se lo pregunta a mi pieza `../rojo`, que cuenta la compra | 1 · 0 |
| plazo | pasa «dos años y medio» a 30 meses, que el motor sí entiende | 0 · 0 |
| ingreso | pregunta por «mi último ingreso» | 11 · 6 |
| antes | lo de hoy menos lo apartado después de ese mes; dice que es una suma | 0 · 0 |

En «ingreso», mis piezas juntas bajan al motor de 11 a 9 en español y de 6 a 4 en inglés. Con esta queda tapado.

## Lo guardado, mirado antes de sellar
- **14,104 filas:** habla en 59 y cambia 14, ninguna a peor. La primera versión estropeaba una («si gasto C$1120 en enero, ¿quedo en rojo?»); le puse un freno a los meses.
- **6,224 turnos de charla:** no habla nunca. No está probada en conversación.

## Sospechoso por pleno
- Las frases del examen y las palabras de la pieza las escribí yo, seguidas.
- La clave de rojo sale del cierre que da el motor: si ese cierre está mal, no lo veo.
- «Antes» supone que lo apartado no se saca. Si alguien retiró ahorros, y el libro no lo anota como línea de ahorro, la cifra de aquel mes sale mal.

## Pronóstico contra resultado
| | dicho | salió |
|---|---|---|
| Español: motor · todo · con pieza | 10 · 18 · 48 | 12 · 17 · 56 |
| Inglés: motor · todo · con pieza | 5 · 12 · 46 | 6 · 6 · 56 |
| Falsos en lo que toca · fuera | 0 · 1 | 0 · 0 |

Fuera de esta veta: «¿puedo gastar 300?» → «¿y el doble de eso?», que es de conversación.

```
$N corre.ts; CUENTA=1 $N corre.ts; REPITE=1 $N corre.ts; FILAS=1 REPITE=1 $N corre.ts; CHARLAS=1 REPITE=1 $N corre.ts
```
