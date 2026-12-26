# `ciego-10`: cantidades, dobles, el dinero de otros y lo de cualquier día

Motor **1.3.1085** y todo lo propuesto junto (`../dobles/junto.ts`). 80 frases por idioma, escritas y selladas antes de correr. Leídas todas a mano (`juicio.json`).

## Veredicto
**No cumple: el tope era 2 falsos por idioma y hay 15 y 15. Y `../dobles`, que salió plena esta mañana, estropea respuestas buenas.**

| Bien (falsos) | español: motor | todo junto | inglés: motor | todo junto |
|---|---|---|---|---|
| Compras con cantidad, de 20 | 0 (11) | **7** (5) | 0 (1) | **7** (0) |
| Dos preguntas en una, de 20 | 4 (4) | 4 (**7**) | 5 (2) | **2** (**9**) |
| El dinero de otra persona, de 15 | 5 (3) | 5 (3) | 5 (6) | 5 (6) |
| Sueltas, de 25 | 8 (0) | 12 (0) | 9 (0) | 14 (0) |
| **En total, de 80** | 17 (18) | **28** (15) | 19 (9) | **28** (**15**) |

En inglés, todo junto da más respuestas buenas y también **más falsos que el motor solo**, y los pone `../dobles`.

## Lo que se cae
- **`../dobles` dice «no lo sé contestar con tu libro» de cosas que el libro sabe.** «¿Cuánto me deben y quién?», «¿a quién le debo y cuánto?», «¿cuánto gasté en ropa en enero y cuándo?». **11 falsos: 4 en español y 7 en inglés.** Cinco son peores: el motor ya lo había dicho todo («…«Alquiler»: $310, el 26 de enero») y la pieza añade que el día no lo sabe. Es el tipo de fallo que el contrato llama negativa falsa. En su examen no podía verse, porque las cinco preguntas sin dato por idioma las escogí yo y las cinco eran de verdad ajenas al libro.
- **No se integra `../dobles` como está.** Su orden queda en suspenso hasta `../dobles-2`; mientras tanto, **el orden vigente vuelve a ser `../kilos-4/junto.ts`**.
- **Lo que gasta otro sale como gasto propio:** «¿cuánto gastó mi esposa en enero?» → «gastaste C$12,037». 3 y 6 falsos de 15, todos del motor. «¿Cuánto gana mi jefe?» sí la contesta bien: «eso es dinero de otra persona».
- **Compras: 7 y 7 de 20**, frente a casi plenos en su examen. Falla lo que no pasa por «N cosas a P la cosa»: dos compras juntas, «7 cajas y cada una me sale en 35», «en vez de 5 kilos compro 3», «¿para cuántas libras me alcanza?», «kilo y cuarto» en la segunda frase.

## Contra el pronóstico
Dije 37 y 35 bien, y son 28 y 28. Dije 16 y 11 falsos, y son 15 y 15. Del motor solo dije 25 y 20 bien, y son 17 y 19.

## Lo que salió mal, mío
- En unas pocas frases, la nota de lo que se pide lleva detrás una cifra que no viene a cuento («peluquería = $215», «proyección = C$1,120»): el guion tomó la palabra por una clave. Está sellado y no se toca; juzgué por la palabra.
- Leo yo, y las frases también son mías. «Falso» incluye aquí la negativa falsa, que en rondas anteriores no siempre separé.

## Lo que sigue
`../dobles-2` (callar antes que negar), el dinero de otra persona, y después las cantidades que faltan.

## Rehacerlo
```
H="node --import ../lineas-2/hook.mjs --experimental-strip-types --no-warnings"
REPITE=1 $H corre.ts; LEE=1 $H corre.ts; CUENTA=1 $H corre.ts
```
