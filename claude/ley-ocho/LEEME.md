# `ley-ocho`: dónde cumple el motor la ley 8 y dónde no

Ley 8: «gasté» no cuenta cuotas de préstamo; se nombran aparte. Motor solo, **1.3.1071**, y la 1.3.1060 al lado. Ocho libros sintéticos, los de `../nada`, que llevan cuotas. **No curo nada.** No certifico mi trabajo.

| Se pregunta por | español | inglés |
|---|---|---|
| Un mes, un año, tres meses, la semana pasada | cumple 16 de 16 | cumple 16 de 16 |
| El promedio al mes y al día, el ritmo | cumple 12 de 12 | cumple 12 de 12 |
| **Una categoría** («¿cuánto gasté en transporte en enero?») | **falla 4 de 4** | **falla 4 de 4** |
| **Qué parte fue una categoría** | **falla 4 de 4** | **falla 4 de 4** |
| **El mes más caro** | **falla 4 de 4** | **falla 4 de 4** |
| **Entre dos fechas** | **falla 4 de 4** | no hace caso de las fechas: da el mes entero, 4 de 4 |
| Un rubro («parking») | cumple 4 de 4 | falla 2 de 4 |
| Un solo día | falla 1 de 4 | falla 1 de 4 |
| Mes a mes | da solo este mes, 4 de 4 | da solo este mes, 4 de 4 |

**La peor es la categoría.** «¿Cuánto gasté en transporte en enero?» → C$412, y son C$230: los otros C$182 son una cuota. Es la forma más corriente de preguntar.

**La 1.3.1070 ya había curado tres**: este mes en inglés, el promedio al día y el ritmo. Con las cuatro de `../especimenes-2` que no están aquí (el cierre, a estas alturas, entre dos meses y la categoría mayor), esto es lo que falta.

## Lo que toca a mis piezas
Mis piezas no escriben estas cifras: le hacen la pregunta al motor, y **heredan el fallo**. En los exámenes de `../conjunto2` hacen estas preguntas:

| Pregunta que hacen | Pieza | Filas |
|---|---|---|
| «¿Cuánto gasté en X…?» | `historia`, `frecuencia`, `bocas2` | 382 |
| La categoría mayor | `ranking`, `bocas2` | 62 |
| El mes de más gasto | `estacionalidad`, `bocas2` | 30 |

Casi todos esos exámenes usan libros **sin cuotas**, y por eso no se vio. Sus cuentas valen para libros sin préstamos; **con préstamos, no lo tienen medido**, y con estos libros fallarían donde falla el motor.

## Reservas
- En estos libros la cuota lleva la categoría de un gasto corriente, porque así los hice. Si la app guarda las cuotas sin categoría o en una propia, el fallo de la categoría no se vería. No lo miré.
- Un solo día: cuando ese día solo hubo una cuota, dice «salieron $50: Abono · Gumersindo». La nombra, y eso puede ser lo correcto; lo cuento como fallo porque la pregunta decía «gasté».
- Las frases las elegí yo: una por caso.

```
REPITE=1 $N ley-ocho.ts   # compara con la salida de esta versión
VER=1 $N ley-ocho.ts      # cada respuesta, con las dos cuentas
```
