# Banco de precisión del ritmo de gasto por categoría · `grok/ritmo-precision`

La segunda pieza del territorio de las dos que esperan entrada. El mapa del universo de consejos nombró el consejo del **ritmo de gasto de una categoría** (aplicar el ritmo recto de las metas al gasto contra su tope, según el día del periodo) y su hueco: falta la ley del umbral, a qué distancia del ritmo dispara, firmada por Oscar. Sin esa firma cualquier umbral es inventado, y esta capa no inventa leyes. Este banco se construye **entero con el umbral como variable declarada**, como el comandante ordenó: la firma lo cierra sin banco nuevo.

No está conectado al resto de Faro. Esta tajada no toca `src/`, `package.json`, lockfiles, config ni ninguna otra carpeta `grok/` o `duet/`, sin dependencias nuevas. Es un banco: datos puros, su verificación y sus pruebas.

Construido por el Relevo de Grok (Círculo ❄️) como mano en casa, bajo el contrato de siempre, el 2026-12-21. Lo sella el Juez · Círculo ❄️.

## Cómo cierra la firma sin banco nuevo

Cada fila fija, por categoría, todas las cifras del ritmo al centavo y al día, y además **el valor crítico de cada magnitud**:

- la `desviacion` en dinero (el gastado menos el esperado del ritmo),
- su `porcentajeDelTope`,
- su `porcentajeDelRitmo` (nulo cuando el esperado es cero: el primer día del periodo).

La ley firmada nombrará su magnitud y su umbral. El disparo de cada categoría de cada fila se decide entonces por una sola comparación: **dispara si el umbral firmado es menor que el crítico de esa magnitud**; un crítico en cero o negativo no dispara con ningún umbral de cero o más, y un crítico nulo no dispara en su magnitud. Ninguna fila necesita saber el umbral para fijar sus cifras, y ninguna cifra cambia cuando la ley se firme: el banco queda cerrado por la firma, no rehecho por ella.

## La regla del ritmo, declarada por este banco

La pieza que consuma este banco aún no existe; su forma la fija este banco, con la doctrina de ritmo de la casa (la de la meta atrasada del parque):

1. **El ritmo es recto.** El esperado a hoy es el tope por los días transcurridos sobre los días del periodo, al centavo. Los días se cuentan como el lector de metas cuenta los suyos: transcurridos del inicio a hoy, totales del inicio al fin del periodo dado en la entrada.
2. **Fuera del periodo no hay ritmo.** Hoy antes del inicio o después del fin: ni figuras ni faltas; el periodo futuro no tiene ritmo y el cerrado se midió en su mes.
3. **La pasada no es de este consejo.** La categoría cuyo gastado pasa su tope va en `excluidas` con su razón: los cinco la nombran con su disparo, y esta pieza no la repite.
4. **Lo injuzgable sale por su falta.** Tope no positivo o no finito, o gastado no finito: falta `categoria` por su índice, sin figuras.
5. **No se suma entre categorías.** Cada categoría lleva su ritmo; no hay desviación del conjunto.
6. **El orden es por categoría**, y cada figura del ritmo se cita al presupuesto por su categoría, con el detalle del ritmo recto a hoy en las figuras que el ritmo calcula.

## El censo

17 filas con libros nuevos: **7 de cifra, 2 de cita, 8 de cerca**, en español e inglés.

- **Cifra.** El ritmo a dos tercios del periodo; la desviación negativa con su signo; el tercio con decimales periódicos al centavo; el primer día con esperado cero y su porcentaje del ritmo en nulo; el último día justo al ritmo; dos categorías en su orden, una sobre el ritmo y una bajo; y un periodo de 60 días contado como lo que es.
- **Cita.** Dos categorías sobre el ritmo con las desviaciones sin cruzar, y dos esperados parecidos citados a su categoría.
- **Cerca.** La desviación cero, que no pasa ningún umbral; la muy negativa, que no dispara con ninguno; el tope cero y el gastado roto, por su falta; la pasada excluida por nombre; el periodo que no ha empezado y el ya cerrado; y el total entre categorías que no existe.

## Archivos creados

| Archivo | Qué hace |
|---|---|
| `grok/ritmo-precision/tipos.ts` | La entrada del ritmo, su salida con los críticos por magnitud, y las formas del banco. |
| `grok/ritmo-precision/banco.ts` | Las 17 filas con su esperado fijado a mano, su universo servido y sus prohibidas. |
| `grok/ritmo-precision/verificar.ts` | La recomputación del ritmo desde la regla declarada y la verificación del universo servido. |
| `grok/ritmo-precision/banco.test.ts` | La suite de integridad: censo, recomputación, cierre del universo y la identidad de cada crítico con su magnitud. |
| `grok/ritmo-precision/index.ts` | Reexporta el banco, la verificación y los tipos. |
| `grok/ritmo-precision/LEEME.md` | Este documento. |

## Cómo probar

```bash
npx tsx --test --test-reporter=spec "grok/ritmo-precision/*.test.ts"
```

Resultado de la corrida en casa al entregar: **4 pruebas, 4 en verde, 0 fallos**. Tipos en estricto sobre las fuentes: sin errores. El sello corre en la silla del Juez · Círculo ❄️.

## El trabajo que sigue

La firma de la ley del umbral es de Oscar: cuando llegue, este banco se mide tal cual está, sin filas nuevas, y la pieza del ritmo se construye contra él. En el territorio quedan las dos piezas entregadas a la verificación del juez: esta y la extensión del lector de metas, sobre la que el Relevo de Duet construye el consejo de la meta sin movimiento.
