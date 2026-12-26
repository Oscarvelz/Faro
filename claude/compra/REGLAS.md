# Reglas · `compra`
Escritas antes del examen y de la pieza. Motor **1.3.1085**. Hace falta `../lineas-2/hook.mjs`.

**De dónde sale:** cinco versiones de `../kilos` reconocen moldes de frase, y en `../ciego-11` solo contestan 1 y 2 de 10 compras. El motor es peor que callar: suma todos los números («3 libras a 95 y un galón en 140» → «sí, con C$238»). Las frases de `../ciego-11` ya están vistas: construyen, no miden.

**Otra manera:** en vez de moldes, se da un papel a **cada número** de la frase: cuántas cosas, precio de cada una, precio de todas, cobro aparte o dinero que se tiene. **Si un solo número se queda sin papel, la pieza calla.**

1. **«N cosas a P» y «N cosas de P»** son P cada una. Con medida («5 galones a 260»), solo si se dice «el galón», «cada», «por»…; si no, se deja a `../kilos`, que pregunta.
2. **«N cosas en P» o «por P», «las 6», «todo»:** P es el precio de todas.
3. Docena, par, media docena y cuarto, medio o tres cuartos se cuentan por lo que son. «2 docenas a 15 **el plato**» son 24 platos; «a 90 **la docena**», 2 docenas.
4. **Un cobro aparte** («y la mano de obra de 25», «12 más del flete») se suma una vez.
5. **«¿Puedo…?», «¿cómo quedo?»** → se dice la cuenta y se pregunta al motor por el importe entero. **«¿Cuánto es?»** → solo la cuenta.
6. **«¿Para cuántos me da con 150?»** → los enteros que caben y lo que sobra. Se dice que no se ha mirado el mes.
7. **«¿Qué conviene más, el litro a 48 o el galón a 170?»** → lo que sale cada uno en la misma medida. Se dice cuál es más barato por medida, no cuál comprar. Un galón son 3.785 litros; un kilo, 2.2046 libras; una libra, 16 onzas.
8. Si la respuesta que ya se iba a dar lleva el total correcto, no se toca.
9. No se tocan ventas, pagos mensuales, cuotas, lo ya gastado, descuentos ni tasas.

**Puerta, por idioma:** más bien que `../el-todo`; **0 falsos, y es falso contestar por otro importe**; ninguna trampa cambia; nada guardado a peor.
