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
| `es` | `,` o `.` en grupos estrictos de 3 | `.` con 1 o 2 dígitos; la coma con 1 o 2 dígitos, sin forma de miles, también es decimal; con los dos signos, el último es el decimal | `2,400` → 2400, `11.700` → 11700, `1.200.000` → 1200000, `1,250,000` → 1250000, `1,250.50` → 1250.5, `2.400,50` → 2400.5, `142.35` → 142.35, `142,35` → 142.35, `3,5` → 3.5 | `1.200,500`, `12,34.56`, `1.2000`, `3.1416` → `null` |
| `en` | `,` en grupos estrictos de 3 | `.` | `1,200` → 1200, `1,200,000` → 1200000, `1,200.50` → 1200.5, `50.25` → 50.25, `1.200` → 1.2 | `50,25`, `1,20`, `1,2000` → `null` |

Sin separador de miles, la parte entera es una tira de dígitos (`150`, `1200`). El primer grupo de miles tiene 1–3 dígitos; los siguientes, exactamente 3. No se admite espacio como separador de miles (`10 20` son dos números → `null`).

**Toque de la casa (2026-12-20, Relevo de Grok, Círculo ❄️).** La tabla española original era la europea (punto de miles, coma decimal) y divergía de la práctica viva de la casa y del dialecto del dueño. Medida en sombra sobre el campo de práctica: acuerdo 88,0% sobre 4.343 fragmentos comparables, con 84 desacuerdos concentrados en esta clase (`2,400` se leía 2,4; `142.35` se callaba). Fallo del comandante: la tabla `es` pasa a ser la de la casa (coma de miles, punto decimal), con dos bordes expresos: la coma con 1 o 2 dígitos se lee decimal (`142,35` = 142.35, sin segunda lectura posible) y la forma europea completa es `null` (`2.400,50`: una sola convención por libro). El resto del módulo no cambia; la cerca de la ambigüedad no se abre. Verificación de este toque en casa: suite 30 de 30 y 19 sondas propias del relevo, 19 de 19. El lector sigue sin servir el asentado en español hasta la verificación del Juez · Círculo ❄️ y una sombra fresca que muestre la clase cerrada.

**Corrección de tabla (2026-12-20, sucesora del toque).** La orilla que dejaba nulo el punto único con tres dígitos se había medido sobre el lector aislado, sin la cerca viva de la casa en la mesa: en la app viva, la sesión de Alvin de la ola 702 asienta «11.700» como 11,700, con el punto como separador de miles, y la integración de esa tabla a la app chocó con esa cerca. Fallo del comandante: gana la cerca viva. En español, el punto que separa grupos estrictos de tres dígitos lee miles (`11.700` → 11700, `2.400` → 2400, `1.200.000` → 1200000); el punto con 1 o 2 dígitos sigue decimal; la coma decimal queda; el inglés no se toca. Lo que no agrupa y trae 3 o más dígitos tras un solo punto (`3.1416`, `1.2000`) sigue ambiguo y nulo. Verificación de esta sucesora en casa: suite 31 de 31, y la sombra fresca con la cabecera idéntica a la del toque.

**La composición lee (2026-12-20, sucesora v2.1).** La forma mixta con punto de miles y coma decimal había quedado nombrada a la espera de fallo. Fallo del comandante: la composición lee. El punto que agrupa de tres lee miles por la cerca de Alvin y la coma lee decimal desde la orilla A; bajo esas dos razones, `2.400,50` lee 2400.5 en español, sin ambigüedad en esta casa. La regla construida: con los dos signos presentes, el último separador es el decimal y el otro debe agrupar miles en grupos estrictos, en los dos órdenes (`1,250.50` y `2.400,50` leen las dos); la coma decimal de la composición trae 1 o 2 dígitos, como la orilla A manda (`1.200,500` sigue nulo). Verificación de esta sucesora en casa: suite 32 de 32.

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

**Inglés.** Patrón exacto: `<entero que no forma compuesto con lo que sigue> <centavos>`, centavos 10–99, o `oh`/`zero` + unidad (`ten oh five` = 10.05). La parte entera tiene que ser `>= 10` cuando los centavos son una decena redonda.

- `ten fifty` = 10.5
- `eleven fifty` = 11.5
- `ten thirty` = 10.3
- Un centavo de un dígito (`ten five`) es ambiguo entre 10.05 y 10.50 → `null`
- Yuxtaposición `1–9` + decena redonda (`three sixty`, `four eighty`, `one twenty`, `five fifty`, `nine ninety`) → `null`: en inglés hablado también se oye como cientos (`360`, `480`, `120`, `550`, `990`)
- Pares de año `19xx` / `20xx` (`nineteen fifty`, `twenty twenty`, `twenty fifteen`) → `null`
- `10 20` en dígitos con espacio son dos números, no dinero

**Cambio de expectativa.** La prueba anterior leía `three thirty` como `3.3`. Esa forma es `1–9` + decena redonda (`330` vs `3.30`), así que ahora devuelve `null`. `ten thirty` sigue valiendo `10.3` porque la parte entera es `>= 10`.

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
6. **Yuxtaposición inglesa `1–9` + decena redonda.** `three sixty`, `four eighty`, `one twenty`, `five fifty`, `nine ninety`, `three thirty`, también con `minus` o moneda (`three sixty dollars`, `minus four eighty dollars`). En habla real puede ser el ciento (`360`, `480`, `120`) o el dinero con centavos (`3.60`, `4.80`, `1.20`). El módulo no elige. Con parte entera `>= 10` no hay lectura de cientos por yuxtaposición: `ten fifty` = 10.5, `eleven fifty` = 11.5. Las exclusiones de año (`twenty twenty` → `null`) se conservan.
7. **Dos números en un fragmento.** `ciento cincuenta y doscientos`, `fifty and sixty`, `10 20`. No hay una sola cifra.
8. **Escalas repetidas o mal formadas.** `mil mil`, `cien cien`, `thousand thousand`, `million million`. No hay composición canónica.
9. **`cien` + resto / `ciento` suelto.** `cien cincuenta` no es la forma canónica (`ciento cincuenta`). `ciento` solo no es 100 (`cien` lo es).
10. **Decena sin `y`.** `treinta uno` no es `treinta y uno`.
11. **`$` / `€` / `£`.** El símbolo no desambigua la moneda.
12. **Lengua cruzada.** `ciento fifty`, `cien dollars`, `one hundred dólares`, `150 dollars` con `es`, `150 dólares` con `en`.
13. **Fechas con mes.** `15 de marzo`, `March 15`. Son fechas, no una cifra suelta.
14. **Horas.** `las tres y media`, `three thirty pm`, `3:30`. Reloj, no cantidad.
15. **Fracciones y expresiones.** `mitad de cien`, `diez menos cinco`, `ten minus five`. Hay operación o parte, no una cifra dictada.
16. **Resta o signo fuera del frente.** `ciento menos`, `menos menos cinco`, `150-`, `15-20`.
17. **Frase más larga.** `tengo 150`, `about fifty`, `son ciento cincuenta dólares en total`. Extraer el número violaría el contrato del fragmento entero.
18. **No-números, vacío, idioma inválido.** `hola`, `hello`, `suma cien`, `""`, `"   "`, `idioma = 'fr'`.
19. **Agrupación de miles inválida y formas fuera de la tabla.** `50,25` y `1,20` en `en`; en `es`, el punto que no agrupa y trae 3 o más dígitos detrás (`3.1416`, `1.2000`), la agrupación rota (`1.20.000`) y la composición que no compone (`1.200,500`, con la coma decimal de 3 dígitos; `12,34.56`, con los grupos de coma rotos). El separador no forma grupos de 3 o no es el decimal de la tabla de ese idioma.
20. **Centavos fuera de rango.** `diez con cien`, `diez con 100`.
21. **`hundred` / `thousand` / `million` sin cuantificador.** En inglés hace falta `a`/`one`/un número delante.
22. **Escalas fuera de contrato.** `mil millones`, `one billion`, `un billón` siguen en `null`: el módulo se detiene en millones.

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
  ✔ enteros sin separador en ambos idiomas (3.047265ms)
  ✔ español: punto de miles y coma decimal (1.065681ms)
  ✔ inglés: coma de miles y punto decimal (0.430086ms)
  ✔ español: el punto que agrupa de tres lee miles (tabla corregida)
  ✔ español: la composición de los dos signos lee en los dos órdenes
  ✔ agrupación inválida → null (0.311413ms)
  ✔ signo menos en dígitos y nunca -0 (0.329849ms)
✔ dígitos · contrato de separadores (6.333797ms)
▶ español · palabras
  ✔ cero a veintinueve y dictado sin tildes (1.458374ms)
  ✔ decenas con y, cienes y femeninos (0.754802ms)
  ✔ miles y millones (0.942949ms)
  ✔ mayúsculas, espacios y puntuación de dictado (0.373594ms)
✔ español · palabras (4.002641ms)
▶ inglés · palabras
  ✔ cero a 99 con y sin guion (0.595812ms)
  ✔ cientos, miles y millones (0.55927ms)
  ✔ mayúsculas y dictado (0.109565ms)
✔ inglés · palabras (1.39809ms)
▶ dinero con centavos
  ✔ español: entero + con + centavos inequívocos (0.598662ms)
  ✔ español: centavos ambiguos o fuera de rango → null (0.283476ms)
  ✔ inglés: entero + centavos 10-99, salvo años (0.393627ms)
  ✔ inglés: 1–9 + decena redonda es ambiguo (cientos vs centavos) → null (0.796283ms)
  ✔ inglés: centavos de un dígito o año → null (1.415637ms)
✔ dinero con centavos (3.695745ms)
▶ moneda nombrada
  ✔ normalización USD y canónicos (0.628693ms)
  ✔ sin moneda se omite la clave (0.85515ms)
✔ moneda nombrada (1.610126ms)
▶ negativo inicial
  ✔ menos / minus / - solo al frente (0.345525ms)
  ✔ menos / minus / - fuera del frente → null (0.136704ms)
✔ negativo inicial (0.593732ms)
▶ censo de ambigüedad y no-cifras → null
  ✔ mitad ambigua bajo el millón (0.34218ms)
  ✔ escalas repetidas o mal formadas (0.193307ms)
  ✔ pares año / dos números (0.160673ms)
  ✔ fechas, horas, fracciones, órdenes, vacío (0.184005ms)
  ✔ mezcla de lenguas y $ ambiguo (0.129859ms)
  ✔ no extrae una cifra de una frase (0.084258ms)
  ✔ idioma inválido (0.040594ms)
✔ censo de ambigüedad y no-cifras → null (1.303492ms)
▶ pureza y determinismo
  ✔ el módulo no usa Date ni Math.random ni escrituras (0.655024ms)
  ✔ la misma entrada produce la misma salida (0.259268ms)
✔ pureza y determinismo (0.987052ms)
ℹ tests 32
ℹ suites 8
ℹ pass 32
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 197.500982
```
