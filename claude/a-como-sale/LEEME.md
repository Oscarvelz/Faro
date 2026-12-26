# `a-como-sale`: cuentas de tienda

Motor **1.3.1085**, libros sintéticos, sobre `../mas-que-antes`.

## Veredicto
**Pasa la puerta en los dos idiomas, con pleno: sospechoso.**

| De 24 por idioma | español | inglés |
|---|---|---|
| Bien: motor · `../mas-que-antes` · **esto** | 1 · 4 · **24** | 0 · 4 · **24** |
| Falsos: motor · `../mas-que-antes` · **esto** | 13 · 9 · **0** | 6 · 5 · **0** |
| Trampas que cambian, de 20 | **0** | **0** |

**Por qué desconfiar:** son cuentas de una sola operación, con los números escritos en cifra y las frases de la misma mano que la pieza. En `../ciego-12` las compras de `../compra`, también pleno, cayeron a ninguna de diez. `../ciego-13` trae diez de estas por idioma.

**Lo guardado:** cambian 17 de 14,104 filas, ninguna a peor (todas eran frases fuera de lo que juzga su examen, y la cuenta nueva está bien), y 0 de 6,224 turnos.

## Qué hace
| Pregunta | Motor | Con esto |
|---|---|---|
| «5 libras de azúcar a 18, ¿cuánto es?» | calla, o contesta con el calendario | 5 libras de azúcar a C$18 cada una son C$90. Es solo la cuenta: no he mirado tu mes. |
| «pagué 240 por 8 libras, ¿a cómo me salió la libra?» | «No: en este mes fueron…» | $240 entre 8 libras: cada una sale a $30. |
| «un mueble de 900 en 6 meses, ¿cuánto es al mes?» | lo trata como ahorro | $900 en 6 partes iguales son $150 al mes, sin intereses. |
| «di 200 y me devolvieron 65, ¿cuánto fue?» | — | Si diste $200 y te devolvieron $65, costó $135. |

## Lo que hay que saber
- **«4 libras a 30» se toma por el precio de cada una,** y se dice. En «¿puedo comprar 5 galones a 260?» se sigue preguntando (`../kilos`): son dos respuestas distintas a la misma duda. La casa puede preferir que aquí también se pregunte (pregunta aparcada 21).
- **«Sin intereses»** se dice siempre; si los hay, la cuota real es mayor.
- No se apunta nada: «pagué 240» solo sirve para la cuenta.

## Lo que salió mal, antes de medir
**La criba cogía 255 filas;** con frenos para «cuántos», pagos ya hechos, préstamos y primas quedaron 20, y de ellas cambian 17. Esos frenos se escribieron viendo filas guardadas: lo guardado no es aquí una medida a ciegas.

## Contra el pronóstico
Dije 20 y 19, con un falso por idioma. Son 24 y 24, sin falsos. Del motor dije seis falsos en español, y son trece.

## Rehacerlo
```
H="node --import ../lineas-2/hook.mjs --experimental-strip-types --no-warnings"
REPITE=1 $H corre.ts; CUENTA=1 $H corre.ts; VER=1 $H corre.ts; CHARLAS=1 $H corre.ts
for p in 0 1 2 3: FILAS=1 PARTE=$p TROZOS=<carpeta> $H corre.ts; FILAS=1 TROZOS=<carpeta> $H corre.ts
```
Las filas y las charlas se miden con el atajo de `../ha-subido`: donde la pieza no contesta, no se repite la cuenta.

Lo propuesto, junto: `junto.ts` (`junto71`, `Charla71`), con `../lineas-2/hook.mjs`.
