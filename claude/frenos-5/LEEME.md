# `frenos-5`: un gasto con algo más detrás

Motor **1.3.1078**, libros sintéticos. Sale de las malas de `../ciego-7`. **Propuesto; la casa reproduce y adjudica.**

## Cuenta (una sola corrida)
| De 16, bien | español | inglés |
|---|---|---|
| El motor | 0 | 0 |
| Todo lo mío, antes | 1 | 1 |
| **Con esto** | **15** | **15** |
| Trampas en que habla la pieza frenada, de 8 | 0 (antes 2) | 0 (antes 1) |
| Cambios en lo que no debía, de 14 | 0 | 0 |

- En lo que toca, 12 de 12 en los dos idiomas: **pleno, y por tanto sospechoso.** Las frases son mías y siguen las formas de `palabras.ts`.
- Lo guardado: **0 de 14,104 filas y 0 de 6,224 turnos.** Esta vez no hubo que arreglar nada mirando esas filas.
- **Pasa la puerta en los dos idiomas.** El sello A estaba confirmado en el remoto antes de escribir la pieza.

## Qué contesta
- «si gasto 80 en vez de pagar el alquiler…» → «Sin pagar «Alquiler», $310, y con $80 el 17 de febrero de 2027, febrero cerraría con $1,342. […] «Alquiler» seguiría pendiente: lo que pase por no pagarlo no está en tu libro.»
- «si gasto 80 y pago el alquiler de marzo…» → resta los 80 y añade: «No cuento «el alquiler de marzo»: no está entre lo programado que falta por salir este mes. Si sale este mes, dime cuánto es.»
- «3 camisas de 80, ¿cuánto me queda en total?» vuelve a ser 240. **Era un falso que metí yo con `../frenos-4`.**

## Lo que no hace
- «¿me alcanza para 2 entradas por 360 en total?»: calla en los dos idiomas. El motor dice que sí sin descontar lo programado.
- Ante un descuento («me rebajan 60 del alquiler») solo calla: la cuenta buena, sumarlos, no la hace.
- «Con mi hermano» también calla, y el motor contesta con otra cifra: el freno evita mi error, no el suyo.
- «…y pago la mitad del alquiler» sigue sin contestarse.
- El alquiler de marzo **sí** está en el libro. La respuesta dice que no toca este mes, no cuánto es.

## Pronóstico contra resultado
Dije 14 y 13, con 3 y 3 antes y una trampa en español. Salió 15 y 15, con 1 y 1, y ninguna trampa.
```
$N corre.ts; CUENTA=1 $N corre.ts; VER=1 $N corre.ts; REPITE=1 $N corre.ts; $N repaso.ts
```
