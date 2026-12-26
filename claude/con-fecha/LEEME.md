# `con-fecha`: gastar o pagar algo en una fecha

Motor **1.3.1076**, libros y frases sintéticos. No certifico mi trabajo: la casa reproduce y adjudica.

## Veredicto
**Pasa su puerta en los dos idiomas.** Lo propuesto junto pasa a ser **`./junto.ts`** (`junto20`, `Charla20`).

| De 30 por idioma | español | | inglés | |
|---|---|---|---|---|
| | bien | falso | bien | falso |
| Motor solo | 2 | 12 | 0 | 17 |
| Todo lo mío junto (`../porvenir/junto.ts`) | 5 | 12 | 4 | 16 |
| **Con `con-fecha`** | **30** | 0 | **30** | 0 |

- **30 de 30 en los dos idiomas es un pleno: sospechoso.** El vocabulario se selló antes que las frases y ninguna pasó por la pieza, pero son frases cortas, de la misma mano. Lo repito con frases más sueltas en `../fechas-2`.
- De las 16 que no deben cambiar, 0 cambios por idioma.

## El defecto del motor
**Suma el día a la cantidad.** Es dinero mal contado, y pasa en frases corrientes:

| Pregunta (libro `N2`) | El motor |
|---|---|
| «si gasto 80 el 5 de marzo, ¿cuánto me queda?» | «…te quedarían $1,449: la resta del mes ($1,534) menos los **$85** que gastarías (**$80 y $5**)» |
| «si pago el alquiler el 26 de febrero, ¿cuánto me queda?» | «…menos los **$26** que gastarías» |
| «si pago el alquiler, ¿cuánto me queda?» | «Ese precio no está en tu libro». El alquiler está programado |

## Qué contesta (en `K1`, libro de prueba)
- **Una cantidad, este mes:** «Alcanza: con $80 el 24 de febrero de 2027, febrero cerraría con $188. Ahí ya está descontado lo programado que falta: «Internet», $32; «Alquiler», $260…»
- **Una cantidad, el mes que viene:** «Ese gasto no toca este mes: febrero cierra con $268… El 5 de marzo de 2027, después de lo programado hasta ese día («Agua», $14) y de esos $80, te quedarían $174, sin contar lo que entre en marzo.»
- **Un pago programado:** «Alquiler», $260, ya está descontado: sale el 23 de febrero de 2027. Con eso pagado, febrero cierra con $268…»
- **Ese pago, movido al mes que viene:** «…febrero cerraría con $528, no con $268. Esos $260 pasan a marzo.»

## Lo guardado
De 14,104 filas cambian 18, ninguna a peor según las leí yo: los jueces viejos no las cuentan. De 6,224 turnos, 0.

## Lo que salió mal, antes de sellar
La segunda versión contestaba «sin pagar el alquiler, ¿con cuánto cierro?» como si se pagara: estropeaba cinco filas buenas. Se vio en las filas viejas y ahora calla.

## Lo que no hace
- Calla con tarjetas, con presupuestos reservados, con cuentas (el motor dice entonces el cierre de otra manera), con más de dos meses por delante y con una cantidad y un pago a la vez («si pago 80 de internet el 25»).
- «Lo que quedaría en marzo» arrastra lo que sobra de febrero. Vale en un libro sin cuentas (ley 13).

## Pronóstico contra resultado
Dije 26 y 25 con la pieza; salió 30 y 30. Dije 1 y 1 el motor; salió 2 y 0.

```
$N corre.ts; CUENTA=1 $N corre.ts; REPITE=1 $N corre.ts; CHARLAS=1 REPITE=1 $N corre.ts
for p in 0 1 2 3; do FILAS=1 PARTE=$p TROZOS=<carpeta> $N corre.ts & done; wait; FILAS=1 REPITE=1 TROZOS=<carpeta> $N corre.ts
```
