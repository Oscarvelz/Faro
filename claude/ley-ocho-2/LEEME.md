# `ley-ocho-2`: la ley 8, con las cuotas como las guarda la app

**Corrige a `../ley-ocho`.** Allí dije que «la peor es la categoría»: «¿cuánto gasté en transporte?» incluía una cuota. **Era un artefacto de mis libros**, que ponían la cuota en transporte. Lo dejé como reserva sin mirarlo; ahora lo miré. Motor **1.3.1073**. No curo nada. No certifico mi trabajo.

**Dónde pone la app una cuota** (`payLoan` y `loanCategory`, `src/lib/faro/loans.ts:228`):
- Préstamo en **Fijos**, lo que sale por defecto: en «Créditos».
- Préstamo en **Variables**: como ahí no hay categoría de deuda, en la primera visible, que es **«Casa»**, rubro «reparaciones».

Aquí las cuotas de los ocho libros de `../nada` se quitan y las vuelve a poner esa función.

| Se pregunta por | Préstamo en Fijos | Préstamo en Variables |
|---|---|---|
| Un mes, un año, tres meses, la semana pasada; promedios; ritmo | cumple | cumple |
| **El mes más caro** | **falla 8 de 8** | **falla 8 de 8** |
| **Entre dos fechas**, español | **falla 4 de 4** | **falla 4 de 4** |
| Entre dos fechas, inglés | no hace caso de las fechas | igual |
| Un solo día con solo una cuota | falla 2 de 8, pero la nombra | igual |
| Una categoría de gasto corriente | no le afecta | **«casa»: falla 8 de 8** |
| «Créditos» | da la cuota: es lo que hay ahí, y no dice que es pago de deuda | — |
| La categoría mayor | no le afecta | inglés falla 4 de 4; español acierta 3 de 3 |

**El fallo de verdad en Variables:** «¿cuánto gasté en casa en enero?» → «C$5,780 en Casa (fijos) y C$182 en Casa (variables)… en total C$5,962». Los C$182 son una cuota, y no lo dice en ningún sitio. Es también cosa de la app: pagar un préstamo queda escrito como una reparación de la casa.

**Con todo lo mío delante, la misma tabla**: mis piezas no lo arreglan ni lo empeoran.

## Lo que esto cambia
- En `../ley-ocho` avisé de que 382 filas de `historia`, `frecuencia` y `bocas2` heredaban el fallo de la categoría. **Con cuotas de verdad solo lo heredan las que pregunten por «casa», y con préstamos en Variables.** Siguen heredando el mes más caro `estacionalidad` y `bocas2`.
- El espécimen de la categoría mayor de `../especimenes-2` depende de lo mismo.

## Lee la salida con cuidado
`salida-1.3.1073.txt` cuenta «cumple» en «la categoría» y en «qué parte» con préstamos en Variables. **No es verdad en «la categoría», y en «qué parte» solo a medias:** la cifra buena aparece porque es la de la otra «Casa», la de fijos. Lo de la tabla lo leí a mano, respuesta por respuesta (`VER=1`). «Qué parte», en español, da solo la «Casa» de fijos y calla que hay dos: acierta la ley 8 por casualidad y falla la 16.

## Reservas
- Un préstamo por libro y cuotas pequeñas. Una tarjeta («abonos a tarjeta», también ley 8) no la probé.
- Si la persona escondió o renombró «Casa» o «Créditos», la cuota cae en otra parte.

```
REPITE=1 $N ley-ocho-2.ts   # en un árbol de la 1.3.1073; VER=1 enseña cada respuesta
```
