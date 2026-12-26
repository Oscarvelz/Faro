# `ciego-14`: las cuatro últimas piezas, con frases que no siguen sus reglas

Motor **1.3.1085** y todo lo propuesto junto (`../compra-2/junto.ts`). 80 frases por idioma, selladas antes de correr y leídas todas a mano (`juicio.json`).

## Veredicto
**No cumple: el tope era 2 falsos por idioma y hay 5 en cada uno.** En español las piezas casi no suman aciertos: 27 contra 23 del motor solo. Lo que hacen es quitar falsos, de 12 a 5. En inglés suman 13 aciertos y un falso.

| De 80: bien (falsos) | español | inglés |
|---|---|---|
| Motor solo | 23 (12) | 16 (4) |
| **Todo junto** | **27 (5)** | **29 (5)** |

| Bien, todo junto (motor) | español | inglés |
|---|---|---|
| De dónde entra, de 12 | 2 (2) | 6 (1) |
| Días sin gastar y extremos, de 12 | 3 (2) | 3 (1) |
| Compras con cosas, de 14 | 2 (0) | 2 (1) |
| Dichas a alguien, de 14 | **7 (10)** | 7 (6) |
| Sueltas, de 28 | 13 (9) | 11 (7) |

**Las cuatro piezas con pleno, o casi, en su examen cogen aquí muy poco:** `../quien-paga` contesta bien 5 de 24; `../compra-2`, 1 de 28; `../rachas`, **ninguna** de 24.

## Lo que estropean las piezas
**Cuatro aciertos del motor se pierden, todos por `../el-todo`,** que toma un rodeo por algo que no entiende y calla:
«ey, **ando perdido**, ¿cuánto llevo gastado?», «**si no es mucha molestia**, quiero ver mis gastos de ayer», «**olvida eso y** dime cuánto gané en enero» y «**oh my god**, how much did I spend this week?». Por eso en español las frases dichas a alguien van peor con las piezas que sin ellas.

**Dos falsos son de `../compra-2`, en inglés, donde el motor callaba:**
- «an adult fare is 10 and a child's is 5, I'm going with my two kids» → $15 en total. Son $20.
- «6 chairs if the first is 400 and the rest are 300» → C$700. Son C$1,900.

**Pide lo que ya tiene:** «un curso de 12 clases a 9 cada clase» → «Falta el precio de "curso"». «Un carro de 9000 si doy 2000 ahorita» → «Falta el precio de "ahorita"». En inglés, igual.

## Los otros ocho falsos, del motor
- **Compras,** cinco: suma las cifras de la frase o coge una sola. «Lentes de 120 al 2x1» da $123; «24 la tela de cada uno y 10 la hechura», C$39; «five of us for pizza, 80 each», C$80.
- **«¿Cuánto pago de alquiler?» → «Ese precio no está en tu libro»,** con quince meses de alquiler anotados. Lo mismo a «¿cuánto llevo pagado de alquiler desde agosto?».
- **«If I make 5000 more, where does that leave me?» → «If you spent that…»:** resta en vez de sumar.

## Lo que no se entiende, y son preguntas corrientes
«¿Por dónde me entra el dinero?», «¿qué fue lo que mejor me pagó en diciembre?», «¿cuántos cobros llevo este mes?», «¿pasé algún día de enero en cero?», «¿cuánto me falta cobrar?», «what made January so expensive?», «how big are my purchases usually?». **El conjunto sabe contestar casi todas si se preguntan de otra manera.**

## Contra el pronóstico
Dije 34 y 32 bien, y son 27 y 29; 8 falsos por idioma, y son 5. Del motor dije 12 y 11 bien, y son 23 y 16: lo subestimé.

## Lo que hay que saber
- Las mismas manos escriben frases, piezas y juicio.
- `../compra-2` y `../quien-paga/junto.ts` cambiaron después de sellar estas frases, por exámenes viejos y por las filas guardadas. Estas frases no se habían corrido.
- **«¿Cuánto gasté en la boda de mi prima?» ya estaba en `../el-todo`.** Está bien en los dos lados: sin ella, 26 contra 22 en español.
- «So I need to know how much went on coffee in January» se escribió para un libro que no tiene café. Decir que no lo encuentra es lo correcto.
- Lo dudoso: a «¿qué fue eso de 145 del martes?» se contesta el importe sin decir que fue café; lo conté como otra pregunta.

## Lo que sigue
**Dos rondas seguidas dicen lo mismo, y ya no es casualidad:** otra tanda de reglas por frase rinde poco con frases nuevas. Después de `../regresos` toca lo que lleve una frase libre a la pregunta que alguna pieza ya sabe.

## Rehacerlo
```
H="node --import ../lineas-2/hook.mjs --experimental-strip-types --no-warnings"
REPITE=1 $H corre.ts; LEE=1 $H corre.ts; CUENTA=1 $H corre.ts
```
