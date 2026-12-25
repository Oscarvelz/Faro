# `dias-2`: la misma pieza de `dias`, con frases que no había visto

Motor **1.3.1075**, libros y frases sintéticos. No certifico mi trabajo: la casa reproduce y adjudica.

## Veredicto
**Pasa su puerta en los dos idiomas.** Lo propuesto junto pasa a ser **`../dias/junto.ts`** (`junto13`, `Charla13`). La cifra que vale es esta, no el pleno de `../dias`: **acierta la mitad, y donde no entiende, calla.**

| De 36 por idioma, bien | español | inglés |
|---|---|---|
| Motor | 1 | 2 |
| Todo lo mío junto, sin `dias` | 2 | 2 |
| **Con `dias`** | **17** | **18** |

| Por clase, con `dias` | español | inglés |
|---|---|---|
| El día, sin periodo, de 10 | 3 | 3 |
| El día, en un periodo, de 12 | 9 | 11 |
| Los pagos que faltan, de 8 | 3 | 3 |
| El mes y en qué, de 6 | 2 | 1 |

Donde habla, bien 16 de 16 y 18 de 18: **0 falsos.** De las 14 que no deben cambiar, 0 cambios en cada idioma.

## Lo que no entiende
- «¿Cuándo gasté más?», sin decir «día». «¿Qué día se me fue la mano?», «solté más billete», «mi peor día», «día récord».
- «Menos he gastado» con el verbo detrás; «gastamos»; «de todo enero»; «which January day».
- «¿Qué más hay que pagar?», «pagos fijos», «¿ya no me queda nada por pagar?»; «what else do I have to pay».
- «¿Qué lo infló?», «¿qué compré?», «worst month».

Todas callan o dejan contestar al motor. Esas frases ya las he visto: sirven para construir, y harían falta otras para medir.

## Pronóstico contra resultado
| | dicho | salió, español e inglés |
|---|---|---|
| Motor | 7 | 1 y 2 |
| Junto | 5 | 2 y 2 |
| Con `dias` | 19 y 20 | 17 y 18 |
| Falsos y cambios | 0 y 0 | 0 y 0 |

```
$N corre.ts; CUENTA=1 $N corre.ts; VER=1 $N corre.ts; REPITE=1 $N corre.ts
```
Las filas y las conversaciones guardadas se corrieron en `../dias`: la pieza es la misma.
