# Pronóstico · toque de la v3: contexto restaurado y fricciones del asiento (registrado antes de correr)

Registrado el 19 dic, antes de tocar el código y de correr las pruebas, en su propio commit.

## Qué cambia

1. **Contexto restaurado:** se trae a la v3 el toque de la v2 (`ContextoCasa` en `tipos.ts`, su resolución en `comun.ts`, `contrafactual.ts` y `negado.ts`, y `contexto.test.ts` con sus 14 pruebas), y se cablea también en la forma 7 (punto de medida de cuenta o de medida cuando la frase calla). La forma 8 recibe la moneda por omisión por el mismo camino que las formas 1 a 3.
2. **Clítica antepuesta en las formas afirmativas:** «si le/les/se/me/te/lo/la/los/las/nos hubiera…» abre la marca, como ya la abría la forma negada con una clítica («si no le hubiera…»).
3. **Sobrante en el resumen de la forma 8**, con su cifra, en los dos idiomas.
4. **Dos deudas nombradas** («the Visa and the Mastercard»): si las dos están en el libro, falta de ambigüedad nombrando las dos; si una no está, falta «no está en el libro» para esa.
5. **Regla estricta de la remesa:** el mes como nombre («la remesa de noviembre», «la de este mes», «November's remittance») se busca en la nota, nunca en la fecha; sin nota que lo diga, falta el hecho y nombra las dos lecturas (el mes nombrado como nombre en la nota, y la línea por fecha en ese mes).

## Pronóstico

- **Pruebas de la v3 (133):** 133 verdes, **0 expectativas movidas**.
- **Pruebas del contexto traídas de la v2 (14):** 14 verdes sin cambiarlas.
- **Pruebas nuevas (13):** 3 de la clítica, 2 del sobrante en el resumen, 2 de las dos deudas, 5 de la remesa, 1 del contexto en la forma 7. Las 13 verdes.
- **Total esperado: 160 de 160.** `tsc` estricto: 0 errores.
- El préstamo a Carlos con punto de medida en Chase vuelve a calcular (2,350 USD en el libro sintético de las pruebas).
- La fusión de la v2 en la v3 dará conflictos en `tipos.ts`, `contrafactual.ts`, `negado.ts` y `LEEME.md`; se resuelven a mano, sin perder nada de ninguna de las dos ramas.
