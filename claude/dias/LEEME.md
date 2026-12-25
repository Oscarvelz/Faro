# `dias`: qué día gasté más, qué pagos me faltan, y en qué se fue el mes más caro

Motor **1.3.1075**, libros y frases sintéticos. No certifico mi trabajo: la casa reproduce y adjudica.

## Veredicto
**Pasa su puerta con un pleno, 84 de 84, y ese pleno no vale como prueba.** Escribí la pieza con las frases del examen delante: las pasé por el lector de periodos para ver cómo las leía. Las palabras sí se sellaron antes que el examen. **No se propone todavía:** la misma pieza, sin tocar, va a otro examen en `../dias-2`.

| De 42 por idioma, bien | español | inglés |
|---|---|---|
| Motor | 8 | 6 |
| Todo lo mío junto (`../frenos/junto.ts`) | 2 | 5 |
| Con `dias` | 42 | 42 |

- **Lo mío estropeaba al motor en español**, de 8 a 2: a «¿qué día gasté más?» él daba la fecha y mis piezas el día de la semana.
- El motor no respeta el mes: a «¿qué día gasté más en enero?» contesta con agosto.
- Lo que toca, bien: 41 y 42; falsos, 0. De las 16 que no deben cambiar, 0 cambios.

## Qué contesta
- «El día en que más gastaste en enero de 2027 fue el 24 de enero de 2027: C$4,800, en «Alquiler».» Si empata con otros, lo dice. «Menos» se mira entre los días con algún gasto, y lo dice.
- «Este mes (…) te tocan 2 pagos por C$5,520 en total: «Internet», C$720, el 19…; «Alquiler», C$4,800, el 24…». Antes nombraba solo el primero.
- «El mes en que más gastaste fue diciembre de 2026: C$12,496. La categoría que más se llevó en diciembre fue Casa».
- «¿Qué día **gasto** más?», en presente, sigue siendo el día de la semana. **Es lectura mía.**
- Un préstamo con día de pago decía «sin cuota anotada» aunque ya se le hubiera pagado. Ahora dice lo último que se le pagó.

## Lo guardado
De 14,104 filas cambian 33: 32 dan todos los pagos en vez del primero y una calla. El juez viejo de `agenda` marca muchas como peores: solo conocía el formato del primer pago. Las leí y los datos son los mismos o más. De 6,224 turnos cambian 17, ninguno a peor.

## Lo que no se probó o falla
- Con alquiler, el día más caro es siempre el del alquiler. Es verdad y sirve de poco; no se ofrece «sin contar lo programado».
- El mes empatado con otro: calla. «El segundo día», «por qué ese día» y dos periodos: callan.
- «¿Qué hago si no puedo pagar el alquiler?» sigue recibiendo la aritmética de si no se paga. Callar dejaba hablar al motor, que contesta que no hay nada anotado de alquiler: peor.
- «¿Qué es lo próximo que cobro?» sigue hablando de deudas, no del sueldo.

## Pronóstico contra resultado
| | dicho, español e inglés | salió |
|---|---|---|
| Motor | 13 y 11 | 8 y 6 |
| Junto | 5 y 11 | 2 y 5 |
| Con `dias` | 34 y 33 | 42 y 42 |

La corrección a `../ciego-3` y su pregunta aparcada están en `REGLAS.md`.
```
$N corre.ts; CUENTA=1 $N corre.ts; VER=1 $N corre.ts; REPITE=1 $N corre.ts; CHARLAS=1 REPITE=1 $N corre.ts
for p in 0 1 2 3; do FILAS=1 PARTE=$p TROZOS=<carpeta> $N corre.ts & done; wait; FILAS=1 REPITE=1 TROZOS=<carpeta> $N corre.ts
```
