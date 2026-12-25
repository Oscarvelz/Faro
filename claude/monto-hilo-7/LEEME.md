# `monto-hilo-7`: seguir la cuenta, ante cien preguntas de fuera

Motor **1.3.1074**, libros y frases sintéticos. No certifico mi trabajo: la casa reproduce y adjudica.

## Veredicto
**No pasa: se mete en 4 y 5 de 50 preguntas de fuera, y el contrato permite 1.** Acierta 26 de 30 en cada idioma, sin falsos en su territorio. Con 24 de fuera por idioma no se veía; con 50, sí.

| | español | inglés |
|---|---|---|
| Turnos bien, de 30 | 26 | 26 |
| Falsos en lo que toca | 0 | 0 |
| **De fuera en que se mete, de 50** | **4** | **5** |
| Bien en los siete vistos | 312 de 348 | 314 de 348 |
| De fuera en los siete vistos | 0 | 0 |

| Lo que dijo la persona | Lo que hizo la pieza | ¿Cuánto daño? |
|---|---|---|
| «what if two of us pay?» | «$2 plus 15% is $2.30. Yes…» | mucho: tomó dos personas por dos dólares |
| «¿y si ya van 200?» | contestó por gastar 200 | algo: ya los gastó |
| «what if I pay half myself?» | la mitad de todo | poco: es casi lo que preguntó |
| «¿y a la una?» | «1 por C$90» | algo |
| «what if I go out with 200?» | contestó por gastar 200 | poco |
| «gracias, son 300», «20% está bueno», «three is fine», «thanks, it's 300» | repite la cuenta | poco: sobra, no engaña |

## Pronóstico contra resultado
| | dicho | salió |
|---|---|---|
| Aciertos, de 30 | 27 · 27 | 26 · 26 |
| Falsos en lo que toca | 0 | 0 |
| Fuera, de 50 | 4 · 4 | 4 · 5 |
| ¿Pasa? | no | no |
| Turnos viejos que cambian | 8 | 8, los mismos |

## Corrección a `../monto-hilo-6`
Su tabla dice que todo junto, sin seguir la cuenta, acierta 0 en los dos exámenes. **En el de prisa, en inglés, acierta 2 de 52.** Está sellado; la corrección vive aquí.

## Lo que sigue: `../monto-hilo-8`, la última de esta veta por ahora
1. Sin «¿y…?», «¿y si…?» o «mejor…» delante, no hay cambio: «three is fine» no pregunta nada.
2. Una cifra pelada diez veces menor que la de antes no es dinero.
3. «Ya van», «already», «a la una» y «somos dos» la callan.

```
for x in examen sexta-a sexta-b primera segunda tercera cuarta quinta; do EX=$x $N corre.ts; done; CUENTA=1 $N corre.ts; VIEJAS=1 $N corre.ts; REPITE=1 $N corre.ts
```
