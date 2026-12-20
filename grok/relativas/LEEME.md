# Cantidades relativas dictadas · `grok/relativas`

Módulo autocontenido, puro y sin estado que lee **un fragmento entero** como una sola cantidad relativa: una fracción dicha en palabras (`la mitad`, `un tercio`, `tres cuartos`, `two thirds`) o un multiplicador entero (`el doble`, `triple`). Devuelve la fracción exacta reducida `{ numerador, denominador }`. Si el fragmento trae base, residuo, una frase más larga o **dos lecturas defendibles**, devuelve `null`. La confianza gana a la cobertura.

No está conectado al resto de Faro. Esta tajada no toca `src/`, `package.json`, lockfiles, config ni ninguna otra carpeta `grok/`. El análisis vive entero dentro de `grok/relativas/`. No hay reloj, no hay estado mutable y no hay escrituras.

Construido por el Relevo de Grok (Círculo ❄️) como mano en casa, bajo el contrato de siempre, el 2026-12-20.

## Boca pública

```ts
export type Idioma = 'es' | 'en';
export interface CantidadRelativa { numerador: number; denominador: number }

leerCantidadRelativa(frase: string, idioma: Idioma): CantidadRelativa | null
```

- Solo `'es'` y `'en'`. Cualquier otro idioma, o un cruce de lengua, devuelve `null`.
- La fracción sale **reducida**: `dos cuartos` se lee 1/2 y `cuatro sextos` 2/3, porque esa es la cantidad dicha. Los multiplicadores llevan denominador 1: `el doble` = 2/1.
- Siempre positiva: no hay forma negativa en el censo (`menos la mitad` no es una cantidad relativa limpia → `null`).

## Qué lee

**Español.** `la mitad`, `mitad`, `una mitad`, `un medio` → 1/2. Multiplicadores: `[el] doble` 2/1, `[el] triple` 3/1, `[el] cuádruple` 4/1, `[el] quíntuple` 5/1. Fracciones con nombre: `un tercio`, `un cuarto`, `un quinto`, `un sexto`, `un séptimo`, `un octavo`, `un noveno`, `un décimo` → 1/d; ordinal con parte: `[la|una] tercera parte` … `décima parte` → 1/d; con numerador: `dos tercios`, `tres cuartos`, `dos quintos` … y `dos terceras partes`, `tres cuartas partes` → n/d reducido, solo si n < d.

**Inglés.** `half`, `a half`, `one half` → 1/2. `double` 2/1, `triple` 3/1, `quadruple` 4/1, `quintuple` 5/1. `a|one third|quarter|fifth|sixth|seventh|eighth|ninth|tenth` → 1/d; `two thirds`, `three quarters`, `four fifths` … → n/d reducido, solo si n < d.

## Decisiones de diseño

### Normalización de dictado

Recorte, espacios simples, minúsculas y pliegue de acentos (`séptimo` → `septimo`, `cuádruple` → `cuadruple`), con puntuación de borde admitida (`la mitad.`). El fragmento entero tiene que ser la cantidad: nunca se extrae de dentro de una oración.

### La base queda fuera

`la mitad de mi quincena` nombra una cantidad **de algo**: sin la base no hay importe, y con la base ya no es el fragmento de este lector. La forma con base es trabajo del asiento que componga cantidad y base; aquí sale `null`, igual que `el doble de ayer` y `half of my paycheck`.

### `medio` suelto no entra; `mitad` suelto sí

Asimetría declarada: en español, `medio` como fragmento suelto carga usos no fraccionarios dominantes (el medio, en medio, medio día) y su lectura de 1/2 exige el artículo y la forma `un medio`, que sí entra. `mitad` suelto no tiene ese vecindario y entra. En inglés `half` suelto entra: no arrastra ese vecindario.

### Fronteras con los demás lectores

- **Porcentajes** (`cincuenta por ciento`, `fifty percent`): son cifras con marca, territorio de `grok/cifras` → `null`.
- **Dígitos y barra** (`1/2`, `0.5`, `150`): no son palabras de cantidad relativa → `null`.
- **Cantidades absolutas con nombre social** (`una docena`, `un par`, `a dozen`): son conteos, no fracciones de un todo → `null`.

## Censo de ambigüedad (todo devuelve `null`)

1. **Frase con base o residuo.** `la mitad de mi quincena`, `la mitad de`, `el doble de ayer`, `half of my paycheck`, `gasté la mitad`, `la mitad de la mitad`.
2. **`medio` suelto y vecinos.** `medio`, `dos mitades` (dos mitades son un entero, no la fracción reducida del censo), `una docena`, `un par`, `a dozen`.
3. **Numerador que no cabe.** `cinco quintos`, `tres tercios`, `nueve quintos`, `five fifths`: n ≥ d no es la forma fraccionaria limpia (es un entero o un impropio que el dictado dice de otra manera).
4. **Porcentajes, dígitos, barra.** `cincuenta por ciento`, `el cincuenta por ciento`, `fifty percent`, `1/2`, `0.5`, `150`.
5. **Lengua cruzada, vacío, idioma inválido.** `la mitad` con `en`, `a third` con `es`, `el doble` con `en`, `""`, `idioma = 'fr'`.

## Archivos creados

| Archivo | Qué hace |
|---|---|
| `grok/relativas/index.ts` | Reexporta `leerCantidadRelativa` y los tipos públicos. |
| `grok/relativas/leerRelativa.ts` | Boca del módulo: censo de formas por idioma y reducción. |
| `grok/relativas/tipos.ts` | `Idioma` y `CantidadRelativa`. |
| `grok/relativas/normalizar.ts` | Pliegue de dictado y tokens. |
| `grok/relativas/relativas.test.ts` | Pruebas `node:test` + `node:assert/strict`. |
| `grok/relativas/LEEME.md` | Este documento. |

## Cómo probar

```bash
npx tsx --test --test-reporter=spec "grok/relativas/*.test.ts"
```

Resultado de la corrida en casa al entregar: **14 pruebas, 14 en verde, 0 fallos** (5 suites: mitades y multiplicadores, fracciones con nombre en español, fracciones y multiplicadores en inglés, censo de ambigüedad, pureza y determinismo).
