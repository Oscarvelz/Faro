# `porvenir-3`: lo que falta por pagar, sin ceder cuando solo coincide la cifra

Motor **1.3.1077**, libros y frases sintéticos. No certifico mi trabajo: la casa reproduce y adjudica.

## Veredicto
**Pasa su puerta en los dos idiomas** y **sustituye a `../porvenir-2`**. Lo propuesto junto pasa a ser **`./junto.ts`** (`junto25`, `Charla25`).

| De 24 por idioma | español | | inglés | |
|---|---|---|---|---|
| | bien | falso | bien | falso |
| Motor solo | 1 | 12 | 2 | 16 |
| `../porvenir-2/junto.ts` | 18 | 4 | 14 | 6 |
| **Con `porvenir-3`** | **24** | 0 | **23** | 0 |

- En lo que toca la pieza: 45 de 45 bien. De las 14 que no deben cambiar, 0 cambios por idioma.
- **Casi pleno, y el español pleno: sospechoso.** Es la tercera vuelta sobre el mismo terreno y la misma mano. Lo prueba a ciegas `../ciego-5`, con trampas ya selladas.

## Qué cambia
Solo dos cosas respecto a `../porvenir-2`:
1. Se queda lo de antes solo si coinciden **las cifras y las fechas**. A «¿cuánto me queda por pagar del agua este mes?» ya no se deja pasar «gastaste C$260 en Agua»: contesta que ya salió, y cuándo.
2. Unas maneras más: «¿qué me van a descontar…?», «what bills will I be getting…?», «how many bills land in March?».

## Lo guardado
Respecto a `../porvenir-2`, en la 1.3.1077: de 14,104 filas cambian 0; de 6,224 turnos, 0.

## Lo que no hace
- No entiende «what's the highest bill arriving in April?».
- Calla con tarjetas y con cobros. Repetir los pagos de cada mes sigue siendo la pregunta 15 para la casa.

## Pronóstico contra resultado
Dije 21 y 20; salió 24 y 23. `../porvenir-2`: dije 15 y 14; 18 y 14. Motor: dije 1 y 1; 1 y 2.

```
$N corre.ts; CUENTA=1 $N corre.ts; REPITE=1 $N corre.ts; CHARLAS=1 REPITE=1 $N corre.ts
for p in 0 1 2 3; do FILAS=1 PARTE=$p TROZOS=<carpeta> $N corre.ts & done; wait; FILAS=1 REPITE=1 TROZOS=<carpeta> $N corre.ts
```
