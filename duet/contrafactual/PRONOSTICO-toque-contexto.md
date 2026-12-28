# Pronóstico · toque del contexto en la v2 (registrado antes de correr)

Registrado el 19 dic, antes de escribir el código y de correr las pruebas.

## Qué cambia

1. `Opciones` gana un campo opcional `contexto` con dos datos de la casa:
   - `monedaPorOmision`: se aplica solo a un monto **sin moneda** en la frase y solo si todas las líneas legibles del libro están en esa moneda. «Pesos» no es un monto sin moneda: queda como `PESOS`.
   - `puntoDeMedida`: `{ cuenta: '<nombre>' }` o `{ medida: 'ahorro' | 'gasto' }`; se usa solo cuando la frase no nombra dónde medir (formas 2 y 5).
   Todo uso del contexto se declara en el resultado.
2. Propuesta de la remesa por persona y mes: solo texto en el LEEME, sin código.

## Pronóstico

- **Pruebas anteriores (107):** 107 verdes, **0 expectativas movidas**. Sin `contexto`, el módulo se comporta igual.
- **Pruebas nuevas:** 14 en `contexto.test.ts`, las 14 verdes. Total esperado: **121 de 121**.
- Con `monedaPorOmision: 'USD'` y un libro solo en USD, «Si hubiera guardado 50 mensual, ¿cuánto hubiera tenido a fin de mes?» calcula 50 USD (antes: falta la moneda). Con un libro de dos monedas, sigue faltando la moneda.
- El espécimen de pesos de la forma 2 sigue pidiendo la tasa PESOS→USD aunque haya moneda por omisión.
- Con `puntoDeMedida: { cuenta: 'Chase' }`, «Si hubiera metido $100, ¿cuánto tendría?» calcula 4,250 USD (4,150 + 100), y «Si no le hubiera prestado $250 a Carlos, ¿cuánto tendría?» calcula 2,350 USD (antes: las dos piden la cuenta).
- Una cuenta de la frase manda sobre la del contexto.
- `tsc` estricto: 0 errores.
