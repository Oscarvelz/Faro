# Cifras dictadas · `grok/cifras`

Módulo autocontenido, puro y sin estado que lee **un fragmento entero** como una sola cifra. Si el fragmento es un número limpio —en dígitos o en palabras, con signo inicial y/o moneda nombrada— devuelve `{ valor }` o `{ valor, moneda }`. Si hay basura, una frase más larga o **dos lecturas defendibles**, devuelve `null`. La confianza gana a la cobertura: nunca se adivina la lectura «más común».

No está conectado al resto de Faro. Esta tajada no toca `src/`, `package.json`, lockfiles, config ni `grok/cordialidad/`.

## Qué se construyó

Boca pública:

```ts
leerCifra(fragmento: string, idioma: 'es' | 'en'): { valor: number; moneda?: string } | null
```

- El fragmento entero tiene que ser una sola cifra limpia. Nunca se extrae un número de dentro de una oración.
- Si no se nombra moneda, el objeto **omite** la clave `moneda` (`{ valor }`, no `{ valor, moneda: undefined }`).
- Si `idioma` no es `'es'` ni `'en'`, devuelve `null`.
- Aritmética interna en enteros/`bigint`. El `number` IEEE se construye al final desde la cadena decimal exacta. Nunca se redondea ni se aproxima. Nunca se devuelve `-0`.

## Decisiones de diseño

### Normalización de dictado

Sobre el texto: recorte, espacios simples, minúsculas y pliegue de acentos (`millón` → `millon`, `dólares` → `dolares`, `córdobas` → `cordobas`, `dieciséis` → `dieciseis`, `veintidós` → `veintidos`). Se admite puntuación de borde (`ciento cincuenta.`). El guion de `twenty-five` / `forty-five` se trata como espacio entre letras. Un `-` que no une dos letras es signo o resta.

### Contrato de separadores en dígitos

| Idioma | Miles | Decimal | Ejemplos válidos | Agrupación inválida |
|---|---|---|---|---|
| `es` | `.` en grupos estrictos de 3 | `,` | `1.200` → 1200, `1.200.000` → 1200000, `1.200,50` → 1200.5, `50,25` → 50.25, `1,200` → 1.2 | `50.25`, `1.20`, `1.2000` → `null` |
| `en` | `,` en grupos estrictos de 3 | `.` | `1,200` → 1200, `1,200,000` → 1200000, `1,200.50` → 1200.5, `50.25` → 50.25, `1.200` → 1.2 | `50,25`, `1,20`, `1,2000` → `null` |

Sin separador de miles, la parte entera es una tira de dígitos (`150`, `1200`). El primer grupo de miles tiene 1–3 dígitos; los siguientes, exactamente 3. No se admite espacio como separador de miles (`10 20` son dos números → `null`).

### Palabras

**Español.** 0–999 con compuestos canónicos: `cero`, `uno`/`un`/`una`, `veintiuno`…`veintinueve`, `treinta y uno`…`noventa y nueve` (la `y` es obligatoria), `cien`, `ciento cincuenta`, `doscientos treinta y cuatro`, `quinientos`, `setecientos`, `novecientos`. Se aceptan femeninos (`doscientas`, `quinientas`, `una`, `veintiuna`) con el mismo valor. Miles: `mil`, `mil doscientos`, `cuarenta y cinco mil`, `doscientos cincuenta mil trescientos`, `cien mil`, `ciento un mil`. Millones: `un millón`, `un millón doscientos mil`, `dos millones`. `millón y medio` y `un millón y medio` valen `1500000`; `N millones y medio` suma medio millón. Ante `mil`/`millón` se exige `un`/`veintiún`/`treinta y un`, no `uno`.

**Inglés.** 0–999: `zero`, `fifty`, `twenty-five` / `twenty five`, `a hundred and fifty`, `one hundred fifty`, `three hundred fifty`. Miles: `two thousand five hundred`, `forty-five thousand`, `a thousand`. Millones: `one million two hundred thousand`, `a million`, `a million and a half` = `1500000`, `one million and a half` = `1500000`. `and` es opcional tras `hundred`/`thousand`/`million`.

Un compuesto inglés bien formado se lee como número, no como dinero: `one hundred fifty` = 150, `twenty five` = 25. El dinero inglés solo entra cuando el fragmento **no** es un número compuesto.

### Dinero con centavos

**Español.** Patrón exacto: `<entero> con <centavos>`, con `0 <= centavos < 100`.

- `diez con cincuenta` = 10.5
- `diez con diez` = 10.1
- `diez con cero cinco` = 10.05 (el `cero` inicial deja inequívocos los céntimos)
- `diez con 50` = 10.5; `diez con 05` = 10.05
- Centavos ≥ 100 (`diez con cien`, `diez con 100`) → `null`

**`diez con cinco` es ambiguo** y se rechaza. Puede oírse como 10.05 (cinco céntimos) o como 10.50 (cinco = media unidad, por analogía con «diez cincuenta»). Lo mismo vale para cualquier centavo de un solo dígito 1–9, en palabras o en un solo dígito (`diez con 5`). Sin `con`, `diez cincuenta` son dos números → `null`.

**Inglés.** Patrón exacto: `<entero que no forma compuesto con lo que sigue> <centavos>`, centavos 10–99, o `oh`/`zero` + unidad (`ten oh five` = 10.05).

- `ten fifty` = 10.5
- `ten thirty` = 10.3
- Un centavo de un dígito (`ten five`) es ambiguo entre 10.05 y 10.50 → `null`
- Pares de año `19xx` / `20xx` (`nineteen fifty`, `twenty twenty`, `twenty fifteen`) → `null`
- `10 20` en dígitos con espacio son dos números, no dinero

### Moneda nombrada

La moneda, si aparece, va **al final**. Tabla de normalización:

| Formas aceptadas | `idioma` | `moneda` |
|---|---|---|
| `dólar`, `dólares`, `dolar`, `dolares` | `es` | `USD` |
| `dollar`, `dollars` | `en` | `USD` |
| `peso`, `pesos` | `es` / `en` | `pesos` |
| `euro`, `euros` | `es` / `en` | `euros` |
| `córdoba`, `córdobas`, `cordoba`, `cordobas` | `es` / `en` | `córdobas` |

`pesos`, `euros` y `córdobas` son nombres compartidos. `dólar(es)` solo entra con `es`; `dollar(s)` solo con `en`.

### Política de lengua cruzada

Las palabras del número tienen que pertenecer al `idioma` pedido. Un fragmento mixto (`ciento fifty`, `cien dollars`, `one hundred dólares`) devuelve `null`. Los dígitos son neutros, pero la moneda de lengua marcada tiene que coincidir con `idioma`: `150 dollars` con `es` → `null`; `150 dólares` con `en` → `null`. `150 pesos` vale en ambos.

### Signo

`menos` (`es`), `minus` (`en`) o `-` (dígitos) **solo al frente** niegan el valor. En cualquier otra posición, repetidos, o en una resta (`diez menos cinco`) → `null`. `menos cero` y `-0` devuelven `0`.

### Símbolo `$`

`$` no nombra una moneda: en el uso real puede ser USD, peso u otra. `$150`, `150$` y `$` → `null`. Lo mismo para `€` y `£`.

## Censo de ambigüedad

Cada clase, con ejemplos y por qué sale `null`.

1. **Mitad bajo el millón.** `dos mil y medio`, `mil y medio`, `two thousand and a half`, `a thousand and a half`. Puede ser N+0.5 o N+500 (media unidad de mil). Dos valores defendibles.
2. **Mitad de un ciento.** `one hundred and a half`: 100.5 vs 150. Se rechaza. La mitad solo es inequívoca junto a millón (`un millón y medio` = 1500000).
3. **Centavos de un dígito en español.** `diez con cinco`, `diez con uno`, `diez con 5`. 10.05 vs 10.50.
4. **Centavos de un dígito en inglés.** `ten five`. 10.05 vs 10.50.
5. **Par año / dinero / dos números.** `twenty twenty`, `veinte veinte`, `nineteen fifty`, `twenty fifteen`. Año, hora informal o par de cifras.
6. **Dos números en un fragmento.** `ciento cincuenta y doscientos`, `fifty and sixty`, `10 20`. No hay una sola cifra.
7. **Escalas repetidas o mal formadas.** `mil mil`, `cien cien`, `thousand thousand`, `million million`. No hay composición canónica.
8. **`cien` + resto / `ciento` suelto.** `cien cincuenta` no es la forma canónica (`ciento cincuenta`). `ciento` solo no es 100 (`cien` lo es).
9. **Decena sin `y`.** `treinta uno` no es `treinta y uno`.
10. **`$` / `€` / `£`.** El símbolo no desambigua la moneda.
11. **Lengua cruzada.** `ciento fifty`, `cien dollars`, `one hundred dólares`, `150 dollars` con `es`, `150 dólares` con `en`.
12. **Fechas con mes.** `15 de marzo`, `March 15`. Son fechas, no una cifra suelta.
13. **Horas.** `las tres y media`, `three thirty pm`, `3:30`. Reloj, no cantidad.
14. **Fracciones y expresiones.** `mitad de cien`, `diez menos cinco`, `ten minus five`. Hay operación o parte, no una cifra dictada.
15. **Resta o signo fuera del frente.** `ciento menos`, `menos menos cinco`, `150-`, `15-20`.
16. **Frase más larga.** `tengo 150`, `about fifty`, `son ciento cincuenta dólares en total`. Extraer el número violaría el contrato del fragmento entero.
17. **No-números, vacío, idioma inválido.** `hola`, `hello`, `suma cien`, `""`, `"   "`, `idioma = 'fr'`.
18. **Agrupación de miles inválida.** `50.25` en `es`, `50,25` en `en`, `1.20`, `1,20`. El separador no forma grupos de 3 y tampoco es el decimal de ese idioma.
19. **Centavos fuera de rango.** `diez con cien`, `diez con 100`.
20. **`hundred` / `thousand` / `million` sin cuantificador.** En inglés hace falta `a`/`one`/un número delante.

## Archivos creados

| Archivo | Qué hace |
|---|---|
| `grok/cifras/index.ts` | Reexporta `leerCifra` y los tipos públicos. |
| `grok/cifras/leerCifra.ts` | Boca del módulo: signo, moneda, dígitos, palabras, dinero. |
| `grok/cifras/tipos.ts` | `Idioma`, `CifraLeida`, decimal exacto interno. |
| `grok/cifras/decimal.ts` | Aritmética exacta y conversión final a `number`. |
| `grok/cifras/normalizar.ts` | Pliegue de dictado, bordes y partición en palabras. |
| `grok/cifras/digitos.ts` | Contrato de separadores `es` / `en`. |
| `grok/cifras/palabras.ts` | Lectores de palabras en español e inglés, mitades y centavos. |
| `grok/cifras/moneda.ts` | Tabla de normalización y rechazo de `$`. |
| `grok/cifras/cifras.test.ts` | Pruebas `node:test` + `node:assert/strict`. |
| `grok/cifras/LEEME.md` | Este documento. |

## Cómo probar

```bash
npx tsx --test --test-reporter=spec "grok/cifras/*.test.ts"
```

## Salida completa de las pruebas

```
▶ dígitos · contrato de separadores
  ✔ enteros sin separador en ambos idiomas (2.996718ms)
  ✔ español: punto de miles y coma decimal (0.811977ms)
  ✔ inglés: coma de miles y punto decimal (0.329169ms)
  ✔ agrupación inválida → null (0.256257ms)
  ✔ signo menos en dígitos y nunca -0 (0.236407ms)
✔ dígitos · contrato de separadores (5.765092ms)
▶ español · palabras
  ✔ cero a veintinueve y dictado sin tildes (1.24572ms)
  ✔ decenas con y, cienes y femeninos (0.575386ms)
  ✔ miles y millones (0.744232ms)
  ✔ mayúsculas, espacios y puntuación de dictado (0.28163ms)
✔ español · palabras (3.198759ms)
▶ inglés · palabras
  ✔ cero a 99 con y sin guion (0.523873ms)
  ✔ cientos, miles y millones (0.556848ms)
  ✔ mayúsculas y dictado (0.143023ms)
✔ inglés · palabras (1.357039ms)
▶ dinero con centavos
  ✔ español: entero + con + centavos inequívocos (0.539399ms)
  ✔ español: centavos ambiguos o fuera de rango → null (0.182961ms)
  ✔ inglés: entero + centavos 10-99, salvo años (0.254571ms)
  ✔ inglés: centavos de un dígito o año → null (0.226192ms)
✔ dinero con centavos (1.317212ms)
▶ moneda nombrada
  ✔ normalización USD y canónicos (0.558086ms)
  ✔ sin moneda se omite la clave (1.649989ms)
✔ moneda nombrada (2.309463ms)
▶ negativo inicial
  ✔ menos / minus / - solo al frente (0.309043ms)
  ✔ menos / minus / - fuera del frente → null (0.137781ms)
✔ negativo inicial (0.538133ms)
▶ censo de ambigüedad y no-cifras → null
  ✔ mitad ambigua bajo el millón (0.243944ms)
  ✔ escalas repetidas o mal formadas (0.167041ms)
  ✔ pares año / dos números (0.13885ms)
  ✔ fechas, horas, fracciones, órdenes, vacío (0.176198ms)
  ✔ mezcla de lenguas y $ ambiguo (0.149254ms)
  ✔ no extrae una cifra de una frase (0.092708ms)
  ✔ idioma inválido (0.043141ms)
✔ censo de ambigüedad y no-cifras → null (1.141019ms)
▶ pureza y determinismo
  ✔ el módulo no usa Date ni Math.random ni escrituras (0.583455ms)
  ✔ la misma entrada produce la misma salida (0.217362ms)
✔ pureza y determinismo (0.867788ms)
ℹ tests 29
ℹ suites 8
ℹ pass 29
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 173.839162
```
