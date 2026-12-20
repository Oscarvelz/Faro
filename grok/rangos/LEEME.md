# Rangos dictados · `grok/rangos` · v2, el contrato de la casa

Módulo autocontenido, puro y sin estado que lee **un fragmento entero** como un rango: un intervalo cerrado (`entre 100 y 200 dólares`) o un techo inclusivo (`hasta 300 euros`). Devuelve `{ desde, hasta, moneda }` o `{ hasta, moneda }`. Si el fragmento trae residuo, preámbulo, una frase más larga o **dos lecturas defendibles**, devuelve `null`. La confianza gana a la cobertura.

Esta v2 es la cura de la v1 de Grok real (PR #39), que el Juez · Círculo ❄️ midió contra su banco sellado y votó NO: la cerca era entera (las 36 adversas pasaron las 36) pero las filas de lectura seguían otro contrato. La v2 la construye el Relevo de Grok como mano en casa, sobre el esqueleto de la v1, cambiando el contrato por el de la casa en los cinco puntos que el juez nombró. No toca ningún archivo existente fuera de esta carpeta y no cablea nada a la app.

## Boca pública

```ts
export type Idioma = 'es' | 'en';
export type LecturaRango =
  | { desde: number; hasta: number; moneda: string | null }
  | { hasta: number; moneda: string | null };

leerRango(frase: string, idioma: Idioma): LecturaRango | null
```

## El contrato de la casa (lo que cambió contra la v1)

1. **La moneda es opcional.** Sin moneda nombrada, el resultado la trae `null` y el rango se lee igual: `entre 100 y 200` → `{ desde: 100, hasta: 200, moneda: null }`.
2. **La moneda se nombra como la casa.** `USD` solo para dólar y dollar (palabra o símbolo `us$`, `u$s`, `usd`); para las demás, el nombre dicho, en minúsculas y plegado: `pesos`, `euros`, `cordobas`, `rupias`. También las no reconocidas: el lector no conoce las monedas del mundo; nombra lo que se dijo, con su calificador si lo trae (`pesos dominicanos`). `$` desnudo sigue siendo ambiguo → `null`.
3. **La moneda de un extremo se hereda.** `entre 100 dólares y 200` → moneda `USD`. Si los dos extremos nombran monedas distintas, `null`.
4. **Negativos, cero y el intervalo de un punto valen.** `entre menos diez y diez` → `{ -10, 10 }`; `entre 0 y 100` y `entre 100 y 100` se leen. El invertido sigue saliendo `null`: nunca se ordena en silencio. El signo va pegado a su importe (`menos diez`, `minus twenty`); suelto en otro sitio (`entre 100 menos y 200`) → `null`.
5. **Los dígitos se leen bajo la tabla viva de la casa**, la del lector de cifras cerrado con su toque (fallo del 2026-12-20): en español la coma agrupa miles en grupos estrictos (`1,250` = 1250), el punto es decimal con 1–2 dígitos (`142.35`, y también `1.5`), la coma corta lee decimal (`142,35` = 142.35), la forma mixta se lee entera (`1,250.50` = 1250.5), y salen `null` la forma europea (`2.400,50`) y el punto solo con 3 o más dígitos (`2.400`, `1.000`, `3.1416`). En inglés, la coma agrupa miles y el punto es el decimal.

Y una sexta diferencia que sale de la primera: **sin preámbulos**. El contrato manda que el fragmento entero case con la forma; la v1 admitía un preámbulo natural (`gasto entre 100 y 200`) y este sale `null`, como `págame entre 100 y 200`.

## Qué lee

**Intervalos.** `entre X y Y`, `de X a Y`, `desde X hasta Y`, `X a Y`, `X-Y` (y sin apertura, `X-Y`); `between X and Y`, `from X to Y`, `X to Y`, `X-Y`. **Techos.** `hasta X`, `como máximo X`, `máximo [de] X`, `no más de X`, `a lo sumo X`, `tope de X`, `un máximo de X`; `up to X`, `at most X`, `no more than X`, `not more than X`, `maximum [of] X`, `max X`, `capped at X`. Los importes van en dígitos o en palabras, mezclables entre extremos (`entre 100 y doscientos`), con centavos dichos (`diez con cincuenta` = 10.5, `diez con cero cinco` = 10.05; `diez con cinco` es ambiguo → `null`) y decimales hablados (`punto` / `point`). En un intervalo, el conector no continúa el número si lo que sigue abre una escala nueva: `mil y dos mil` lee 1000 a 2000, no 1002; `two hundred and three hundred` igual.

## Censo de ambigüedad (todo devuelve `null`)

1. **Piso solo y desigualdades estrictas.** `desde 100`, `a partir de 100`, `from 100`, `100 o más`, `más de 100`, `menos de 100`, `over 100`, `under 100`, `al menos`, `at least`.
2. **Invertido y signo suelto.** `entre 200 y 100`, `entre 200 y 199,99`, `entre menos 200 y menos 300`, `entre 100 menos y 200`.
3. **Fechas, horas y duraciones.** `entre el 3 y el 5 de mayo`, `del 10 al 12`, `between 3 and 5 pm`, `de las 2 a las 4`, `entre enero y marzo`, `from Monday to Friday`.
4. **Residuo o preámbulo.** `entre 100 y 200 pesos al mes`, `págame entre 100 y 200`, `gasto entre 100 y 200`, `entre 100 y 200 o entre 300 y 400`.
5. **Aproximaciones.** `entre unos 100 y 200`, `alrededor de 100 a 200`, `más o menos entre 100 y 200`, `about 100 to 200`.
6. **Moneda en conflicto, símbolo desnudo o lengua cruzada.** `entre 100 dólares y 200 euros`, `hasta $300`, `entre 100 y 200 dollars` en español, `between 100 and 200 dólares` en inglés.
7. **Dígitos fuera de la tabla.** `entre 1.000 y 2.000` en español, `entre 2.400,50 y 3.000,75`, `entre 3.1416 y 4.5` en español.
8. **Otras clases de la casa.** Tasas e intereses (`entre 18% y 24% anual`), cuotas y pagos periódicos, cifra exacta sin marca (`150`, `ciento cincuenta`), vacío e idioma inválido.

## Nota sobre el banco v1 (quemado)

Corrida de control en casa contra el banco v1 ya gastado en la medición de la v1: **74 de 78**. Las cuatro diferencias son filas de la tabla vieja y van en la dirección del fallo: R-05 y R-73, que el juez ya declaró muertas por ese fallo; R-20, cuyo importe es `1.000` en español, la misma forma muerta de R-05; y R-77, `entre 1.5 y 2.5` en español, que el banco v1 esperaba `null` bajo la tabla vieja y la tabla viva lee 1.5. La medida que manda es la del banco v2 del juez.

## Archivos

| Archivo | Qué hace |
|---|---|
| `grok/rangos/index.ts` | Reexporta `leerRango` y los tipos públicos. |
| `grok/rangos/leerRango.ts` | Boca del módulo: cercas, intervalo y techo desde el token cero. |
| `grok/rangos/tipos.ts` | `Idioma`, `LecturaRango` y `Decimal` con signo. |
| `grok/rangos/numeros.ts` | Dígitos bajo la tabla viva y números en palabras, con signo y centavos con «con». |
| `grok/rangos/decimal.ts` | Decimal exacto con signo sobre `bigint`. |
| `grok/rangos/monedas.ts` | La moneda en el nombre de la casa. |
| `grok/rangos/marcas.ts` | Marcas de techo y apertura, y las cercas de clase. |
| `grok/rangos/normalizar.ts` | Pliegue de dictado y tokens. |
| `grok/rangos/rangos.test.ts` | Pruebas `node:test` + `node:assert/strict`. |
| `grok/rangos/LEEME.md` | Este documento. |

## Cómo probar

```bash
npx tsx --test --test-reporter=spec "grok/rangos/*.test.ts"
```

Resultado de la corrida en casa al entregar: **18 pruebas, 18 en verde, 0 fallos**.
