# `rachas`: días sin gastar, rachas, lo que sale cada compra

Motor **1.3.1085**, libros sintéticos, sobre `../quien-paga`.

## Veredicto
**Inglés: pasa, con pleno: sospechoso. Español: no pasa,** porque cambia una trampa, y la puerta pedía ninguna.

| De 24 por idioma | español | inglés |
|---|---|---|
| Bien: motor · `../quien-paga` · **esto** | 0 · 0 · **24** | 0 · 2 · **24** |
| Falsos: motor · `../quien-paga` · **esto** | 16 · 17 · **0** | 13 · 8 · **0** |
| Trampas que cambian, de 22 | **1** | **0** |

**La trampa:** «¿cuánto queda del mes?». Antes contestaba con el dinero que queda, y ahora con los días: «Faltan 11 días». Quien lo pregunta en una app de cuentas casi siempre habla de dinero. **Es un retroceso.** La pieza está sellada: se quita en `../regresos`, y hasta entonces no debería entrar sin ese arreglo.

**Lo guardado:** cambian 4 de 14,104 filas, todas «¿cuántos días quedan del mes?» y parecidas, y ninguna a peor (una pasa de «mudo» a «otra pregunta» según el juez de su examen, que esperaba callar; la cuenta de días está bien), y 0 de 6,224 turnos.

## Qué hace
| Pregunta | Motor | Con esto |
|---|---|---|
| «¿cuántos días tuve sin gastos en diciembre?» | el total de diciembre | 17 días sin gastos, de 31. En los otros 14 sí gastaste. |
| «¿cuál ha sido mi racha más larga sin comprar?» | calla | 16 días seguidos, y de cuándo a cuándo. |
| «¿gasté todos los días en enero?» | — | No: hubo gastos en 14 de 31 días. |
| «¿cuál es mi compra promedio?» | — | $86.60: $13,769 en 159 gastos anotados. |
| «¿cuántos días quedan del mes?» | calla | 11 días, sin contar hoy. |

## Lo que hay que saber
- **«Sin gastar» es sin ningún gasto anotado.** Lo que no se apunta no sale.
- El alquiler y las remesas cuentan como una compra más: el promedio por compra los lleva dentro.
- «Fin de semana» frena la pieza: contar días de fin de semana no lo hace.
- Mínimo y máximo por mes salen de 13 meses completos. En otras piezas son 14, porque allí el primer mes, que empieza el día 1 o 2, cuenta. **Dos cuentas de lo mismo en el conjunto:** la casa debería fijar una.
- Dos trampas del examen habían salido en la sonda; se cambiaron antes de sellarlo. «Which days didn't I…?» se añadió tras la sonda.

## Contra el pronóstico
Dije 20 y 18, con un falso por idioma y ninguna trampa. Son 24 y 24, sin falsos y con una trampa.

## Rehacerlo
```
H="node --import ../lineas-2/hook.mjs --experimental-strip-types --no-warnings"
REPITE=1 $H corre.ts; CUENTA=1 $H corre.ts; VER=1 $H corre.ts; CHARLAS=1 $H corre.ts
for p in 0 1 2 3: FILAS=1 PARTE=$p TROZOS=<carpeta> $H corre.ts; FILAS=1 TROZOS=<carpeta> $H corre.ts
```
Las filas y las charlas se miden con el atajo de `../ha-subido`: donde la pieza no contesta, no se repite la cuenta.

Lo propuesto, junto: `junto.ts` (`junto76`, `Charla76`), con `../lineas-2/hook.mjs`.
