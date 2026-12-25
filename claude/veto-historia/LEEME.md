# `veto-historia`: «¿ya pagué X?» y «retiro, ¿cuánto?». Pasa su puerta

**PROPUESTO.** Motor **1.3.1071**, la que vive; en la 1.3.1060, las mismas cuentas. No certifico mi trabajo.

**Qué arregla:** «alquiler, ¿pagado?» contestaba «En este mes gastaste $0 en Alquiler». Ahora: «Todavía no: «Alquiler» sigue por pagar — $260, vence el 23 de febrero». Y «emergencias, ¿cuánto?» da lo que hay en el fondo, no lo gastado en él.

## La cuenta, por idioma

| Bien, de 44 | español | inglés |
|---|---|---|
| El motor solo | 22 | 18 |
| La base: la fila entera, y `bocas2` detrás en español | 12 | 18 |
| **Con la pieza** | **44** | **42** |
| Falsos con la pieza | 0 | 0 |

- **La base era peor que el motor en español:** 12 contra 22. `historia` tomaba 10 que el motor contestaba bien.
- **Las 16 de gasto** («¿cuánto pagué de luz en enero?») salen igual que antes, fila a fila.
- **Fuera:** no toma ninguna de las 12 por idioma.
- **Exámenes viejos:** cambia 39 filas de dentro; estaban bien 15 y quedan bien las 39. Toma 6 de las 4,358 de fuera (0.1 %): son «¿ya pagué el alquiler?» de otras vetas, y la respuesta es la misma que ya daba el motor.

**Pasa las cinco reglas de su puerta** en los dos idiomas.

## Qué se propone servir
`conVeto` de `pieza.ts`: envuelve la fila. Solo mira lo que `historia` iba a tomar y lo que nadie toma. Le hace al motor «¿Ya pagué el alquiler?» o «¿Cuánto tengo en mi retiro?»; no escribe cifras. El pago ha de estar **en el libro**: si no está, calla.

## Un pleno, y por eso sospechoso
- 74 tomadas en el examen y 74 bien. **Frases, pieza y juez son míos.** A `../metas` un pleno así se le cayó en el segundo examen, por meterse donde no era. Esta pieza tiene más freno, porque solo habla de pagos que el libro trae, pero **le falta su segundo examen**.
- Las listas de palabras para «pagado» son cerradas: con otras frases callará más.

## Lo que salió mal
- El pronóstico decía 34 y 34; salió 44 y 42.
- Las dos que no contesta: «I can't remember if I paid Tonada, can you tell me?». La palabra «can» está en mis vetos.
- **Dos de gasto en inglés salen falsas, y ya lo eran:** «restaurants in January» da $401 y son $336. Los $65 de más son un abono a una deuda que lleva esa categoría. Es la ley 8 otra vez, ahora dentro de una categoría: **espécimen del motor**.

## No probado
- Pagos partidos en dos en el mes, o dos pagos con el mismo nombre.
- Otros meses: «¿pagué el alquiler en diciembre?» se calla a propósito, y sigue contestando `historia` con lo gastado.
- Tarjetas: estos libros no traen.

## Sigue
El segundo examen de esta pieza. Y la ley 8 dentro de una categoría, para `especimenes`.

```
QUE=examen PARTE=0 PARTES=4 TROZOS=/tmp $N corre.ts   # y 1, 2, 3; QUE=ajenas para los viejos
QUE=examen REPITE=1 PARTES=4 TROZOS=/tmp $N corre.ts
V=1.3.1071 QUE=examen VER=1 $N corre.ts
```
