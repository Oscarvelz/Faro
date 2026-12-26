# `compra`: cada número de la frase, su papel

Motor **1.3.1085**, libros sintéticos, sobre `../el-todo`.

## Veredicto
**Pasa la puerta en los dos idiomas. Es un pleno, y por tanto sospechoso.**

| De 28 por idioma | español | inglés |
|---|---|---|
| Bien: motor · `../el-todo` · **esto** | 0 · 16 · **28** | 0 · 17 · **28** |
| Falsos: motor · `../el-todo` · **esto** | 13 · 6 · **0** | 3 · 2 · **0** |
| Trampas que cambian, de 24 | **0** | **0** |

**Lo guardado:** cambia 1 de 14,104 filas, para bien, y ninguno de 6,224 turnos.

**Por qué desconfiar del pleno:** el examen lo escribí yo, con una clase por cada regla de esta carpeta. Mide que la pieza cumple sus reglas, no que entienda cómo compra la gente. La medida que vale es la ronda ciega (`../ciego-12`, 10 compras por idioma). En la anterior, `../ciego-11`, las piezas de `../kilos` tenían sus exámenes casi llenos y contestaron 1 y 2 de 10.

## Qué hace
Reparte los números de la frase: cuántas cosas, precio de cada una, precio de todas, cobro aparte, o lo que se tiene. Si uno se queda sin papel, calla.

| Pregunta | Contesta |
|---|---|
| «necesito 8 láminas a 12 cada una y 15 más del flete, ¿me alcanza?» | 8 láminas a $12 son $96 y flete, $15: $111 en total. Sí, puedes con ese gasto… |
| «¿puedo con 3 docenas de rosas a 2 la rosa?» | 3 docenas de rosas (36) a C$2 son C$72. Sí… |
| «con 100, ¿cuántas camisetas de 12 puedo comprar?» | Con $100, a $12 la unidad, te da para 8: son $96 y sobran $4. Es solo la cuenta: no he mirado tu mes. |
| «¿cuál sale más barato, la libra a 5 o el kilo a 12?» | $5 por libra contra $5.44 por libra, pasándolo a la misma medida. Así, sale más barato lo primero. |

## Lo que salió mal
- **La primera medida cambiaba 10 filas, dos a peor.** Leía «720 dividido en 12» como una compra, «8 of us live here at 1480» como ocho cosas, y 10 **meses** a C$260,000 como diez cosas. Y a un libro en dólares, C$36,400 le parecían $36,400. Añadí frenos (`NO2`) y la comprobación de la moneda.
- **Antes, por la sonda:** «vestido talla 12» contaba doce vestidos.
- Todo eso fue antes de correr el examen, pero después del sello A: el vocabulario sellado no bastaba. «Me venden 5 sillas en 80» también se quita a mano antes de mirar el «NO vender» sellado.
- **De redacción:** dice «y instalación», y es «e instalación».
- **El pronóstico se quedó corto:** 20 y 18.

## Lo que no se ha probado
- Compras con más de una moneda: calla.
- Más de cinco cosas en una frase: calla.
- «5 galones a 260», sin decir el galón: se deja a `../kilos`, que pregunta.

## Rehacerlo
```
H="node --import ../lineas-2/hook.mjs --experimental-strip-types --no-warnings"
REPITE=1 $H corre.ts; CUENTA=1 $H corre.ts; VER=1 $H corre.ts; CHARLAS=1 $H corre.ts
for p in 0 1 2 3: FILAS=1 PARTE=$p TROZOS=<carpeta> $H corre.ts; FILAS=1 TROZOS=<carpeta> $H corre.ts
```
Lo propuesto, junto: `junto.ts` (`junto64`, `Charla64`), con `../lineas-2/hook.mjs`.
