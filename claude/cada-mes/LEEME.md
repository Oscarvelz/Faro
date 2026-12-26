# `cada-mes`: un gasto nuevo que se repite

Motor **1.3.1077**, libros y frases sintéticos. No certifico mi trabajo: la casa reproduce y adjudica.

## Veredicto
**Pasa su puerta en los dos idiomas.** Lo propuesto junto pasa a ser **`./junto.ts`** (`junto27`, `Charla27`).

| De 16 por idioma | español | | inglés | |
|---|---|---|---|---|
| | bien | falso | bien | falso |
| Motor solo | 10 | 4 | 2 | 2 |
| `../frenos-3/junto.ts` | 8 | 2 | 1 | 2 |
| **Con `cada-mes`** | **15** | 1 | **13** | 0 |

- En lo que toca la pieza: 24 de 24 bien. De las 20 que no deben cambiar, 0 cambios por idioma.
- El falso que queda es del motor.
- **Corrige un daño mío.** `factibilidad` y `cabe` contestaban «con el gasto de una vez» a «¿puedo pagar una suscripción de 60?», donde el motor, en español, ya decía «el gasto que se repite». Por eso lo propuesto hasta ayer daba menos que el motor solo: 8 contra 10 y 1 contra 2.

## Qué contesta
«¿Puedo pagar un alquiler de 300 al mes?», en un libro piloto:

> No alcanza: con esos $300 contados desde este mes, a febrero le faltarían $32. Mes a mes cabe en tu mes típico, que deja $855 (la mediana de tus 15 meses, con febrero a medias); al año serían $3,600. Ojo: en 2 de tus últimos 6 meses completos quedó menos que eso. Lo cuento aparte de «Alquiler», $260, que ya pagas; si lo sustituye, serían $40 más al mes.

Y nombra lo programado que ya está descontado (ley 22). La mediana es la que nombra el motor; una prueba compara las dos en los cinco libros en español.

**El «ojo» importa.** En estos libros los pagos fijos empiezan en agosto, y la mediana de quince meses dice que cabe cuando los últimos meses van justos.

**Si el motor ya lo dice** con el mismo cierre y la pieza no tiene nada que añadir, contesta el motor.

## Lo guardado
Respecto a `../frenos-3`, en la 1.3.1077: de 14,104 filas cambian 14, todas fuera de clave. En 6 el motor callaba; en 8 daba una cuenta sin los demás meses. De 6,224 turnos, 0.

## Lo que salió mal
- La primera versión pisaba a `../simulador` en «si abono 32 mensuales, ¿en cuánto termino?» (2 filas buenas) y tomaba «50 on the gym» por un gasto de cada mes. Ahora calla en las dos.
- **No entiende** «si meto un gasto…», «add an expense», «fixed expense» ni «each month» con «more»: en inglés falta «expense» en mi vocabulario. No lo amplío: el examen ya está escrito.

## Lo que no hace
- Pagos que duran unos meses («80 al mes durante un año»), semanales o anuales. A «una suscripción de 80 al año» el motor contesta como si fuera al mes.
- Con tarjetas en el libro, calla.
- «¿Puedo comprar un teléfono de 600?» sigue siendo un gasto de una vez, y está bien.

## Pronóstico contra resultado
Con `cada-mes`: dije 13 y 12, salió 15 y 13. Motor: dije 7 y 0, salió 10 y 2. Junto: dije 5 y 0, salió 8 y 1.

```
$N corre.ts; CUENTA=1 $N corre.ts; REPITE=1 $N corre.ts; CHARLAS=1 REPITE=1 $N corre.ts
for p in 0 1 2 3; do FILAS=1 PARTE=$p TROZOS=<carpeta> $N corre.ts & done; wait; FILAS=1 REPITE=1 TROZOS=<carpeta> $N corre.ts
```
