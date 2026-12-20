# Lector del movimiento entre cuentas · `grok/transferencias`

Módulo autocontenido, puro y sin estado que lee **una frase entera** como **un** movimiento de dinero entre dos cuentas. Si la frase es una transferencia limpia —verbo declarado en pasado, cantidad estrictamente positiva, moneda inequívoca, origen y destino en orden canónico— devuelve `{ cantidad, moneda, origen, destino }`. Si hay residuo, un dato incompleto o **dos lecturas defendibles**, devuelve `null`. La confianza gana a la cobertura: nunca se adivina la moneda, nunca se invierten las marcas y nunca se extrae una transferencia de dentro de una oración.

No está conectado al resto de Faro. Esta tajada no toca `src/`, `package.json`, lockfiles, config ni ninguna otra carpeta `grok/`. El análisis de números y monedas vive entero dentro de `grok/transferencias/`. No hay reloj (`Date`, `Intl`, `Temporal`, `performance`), no hay estado mutable y no hay escrituras.

## 1. Forma de salida

```ts
export type Idioma = 'es' | 'en';
export type Moneda = string;

export type TransferenciaLeida = {
  cantidad: number;
  moneda: Moneda;
  origen: string;
  destino: string;
};

leerTransferencia(frase: string, idioma: 'es' | 'en'): TransferenciaLeida | null
```

- La frase entera tiene que consumirse. Cualquier residuo (`ayer`, `extra`, `y Visa`) produce `null`.
- Si `idioma` no es `'es'` ni `'en'`, devuelve `null`.
- `cantidad` es finita y **estrictamente `> 0`**.
- `moneda` es un código ISO 4217 en mayúsculas y **es obligatoria**.
- `origen` y `destino` ya vienen normalizados y **tienen que diferir**.
- No hay reloj, no hay estado y no hay escrituras.

## 2. Verbos y marcas por idioma

El verbo de transferencia en **pasado / acción cumplida** es obligatorio. El sujeto `yo` / `I` es opcional. El presente (`paso`, `muevo`), el infinitivo (`pasar`) y los verbos de otro frente (`aboné`, `pagué`, `gasté`, `cambié`) salen `null`.

### Español (`es`)

| Pieza | Formas declaradas |
|---|---|
| Verbos | `pasé`/`pase`, `moví`/`movi`, `transferí`/`transferi`, `mandé`/`mande`, `envié`/`envie`, `traspasé`/`traspase`, `giré`/`gire` |
| Origen | `de`, `desde`, `del` (`del` equivale a `de el`; el artículo `el` se quita al normalizar) |
| Destino | `a`, `hacia`, `al` (`al` equivale a `a el`; el artículo `el` se quita al normalizar) |

### Inglés (`en`)

| Pieza | Formas declaradas |
|---|---|
| Verbos | `moved`, `transferred`, `sent`, `wired`, `shifted` |
| Origen | `from` |
| Destino | `to`, `into` |

### Órdenes admitidos

Orden canónico:

`[verbo] [cantidad+moneda] [marca-origen] [origen] [marca-destino] [destino]`

También, **solo con verbo presente y origen delante del destino**:

`[verbo] [marca-origen] [origen] [marca-destino] [destino] [cantidad+moneda]`

La moneda puede ir antes o después del número: `USD 200`, `200 dólares`, `US$ 200`, `C$ 500`, `€ 100`, `150 euros`.

## 3. Monedas aceptadas y rechazadas

| Formas aceptadas | Código |
|---|---|
| `dólar(es)`, `dollar(s)`, `USD`, `US$`, `dólares estadounidenses`, `US dollars` | `USD` |
| `euro(s)`, `EUR`, `€` | `EUR` |
| `libra(s)`, `pound(s)`, `GBP`, `£` | `GBP` |
| `córdoba(s)`, `NIO`, `C$` | `NIO` |
| `pesos mexicanos` / `Mexican pesos`, `MXN` | `MXN` |
| `pesos colombianos` / `Colombian pesos`, `COP` | `COP` |
| `pesos argentinos` / `Argentine pesos`, `ARS` | `ARS` |
| `pesos chilenos` / `Chilean pesos`, `CLP` | `CLP` |
| `sol(es)`, `PEN` | `PEN` |
| `colón` / `colones`, `CRC` | `CRC` |
| `quetzal(es)`, `GTQ` | `GTQ` |
| `lempira(s)`, `HNL` | `HNL` |
| `pesos dominicanos` / `Dominican pesos`, `DOP` | `DOP` |
| `pesos uruguayos` / `Uruguayan pesos`, `UYU` | `UYU` |
| `dólares canadienses` / `Canadian dollars`, `CAD` | `CAD` |
| `real(es)` / `reais`, `BRL` | `BRL` |
| `yen` / `yenes`, `JPY` | `JPY` |
| `francos suizos` / `Swiss francs`, `CHF` | `CHF` |

Rechazos declarados:

- **`$` desnudo** (`$200`, `200 $`) → `null`. No nombra una moneda única.
- **`pesos` / `peso` sin país** (`200 pesos`) → `null`. Ambiguo entre MXN, COP, ARS, CLP, DOP, UYU y otras.
- **Número sin moneda** (`pasé 200 de la Chase a Banpro`) → `null`.
- `dólares` solo entra con `idioma: 'es'`; `dollars` solo con `idioma: 'en'`.
- `córdobas`, `euros`, ISO, `US$`, `C$` y `€` valen en ambos idiomas.

Separadores: en `es`, miles con `.` y decimal con `,` (`1.200`, `36,5`, `1.200,50`). En `en`, miles con `,` y decimal con `.` (`1,200`, `36.5`). El separador del otro idioma sale `null`.

## 4. Normalización de `origen` y `destino`

Sobre cada extremo:

1. Recorte y colapso de espacios, incluidos tabs, saltos y NBSP.
2. Minúsculas y plegado NFD (`á` → `a`, `ñ` → `n`, `ü` → `u`).
3. Retiro de puntuación final de frase (`.`, `,`, `;`, `!`, `?`).
4. Retiro de artículos y posesivos de borde al inicio: `el`, `la`, `los`, `las`, `un`, `una`, `unos`, `unas`, `mi`, `mis`, `tu`, `tus`, `su`, `sus`, `nuestro`, `nuestra`, `nuestros`, `nuestras`, `the`, `a`, `an`, `my`, `your`, `our`.

El prefijo genérico **se conserva** cuando acompaña un nombre propio:

| Dictado | `origen` / `destino` |
|---|---|
| `de la cuenta Chase a la tarjeta Visa` | `cuenta chase` / `tarjeta visa` |
| `from the Chase account to the Visa card` | `chase account` / `visa card` |
| `de la Chase a Banpro` | `chase` / `banpro` |

Así `grok/nombres/` puede distinguir `cuenta Chase` de `tarjeta Chase` sin pérdida de información.

Si tras normalizar cualquiera de los dos extremos queda vacío o es solo un genérico estructural suelto (`cuenta`, `tarjeta`, `banco`, `account`, `card`, `bank`, `mi cuenta`, `the account`, y los compuestos `cuenta de ahorros`, `savings account`) → `null`.

Si `origen === destino` tras normalizar (`de la Chase a la Chase`, `from Chase to the chase`) → `null`.

## 5. Juicios declarados

### Marcas cruzadas

Se exige origen **antes** que destino, con verbo explícito. Se rechazan `a Banpro de la Chase`, `moví 100 dólares a Banpro de la Chase` e `I moved 100 USD to Banpro from Chase`.

**Razón.** En español, `a X de Y` choca estructuralmente con el posesivo (`a la cuenta de Carlos`). Exigir el orden `origen → destino` con verbo explícito elimina esa ambigüedad sin adivinar.

### Prefijo genérico conservado

`de la cuenta Chase a la tarjeta Visa` no se reduce a `chase` / `visa`. El envoltorio distingue instrumentos homónimos. El resolvedor de `grok/nombres/` ya sabe recortar el genérico en su nivel 2 cuando hay un solo núcleo; este lector no le quita esa información.

### Idioma estricto

`leerTransferencia` respeta el `idioma` recibido. No mezcla verbos ni marcas del otro idioma: una frase inglesa con `idioma: 'es'`, o `from`/`to` dentro de una lectura española, sale `null`. `dollars` con `es` y `dólares` con `en` también salen `null`.

### Copia interna del lector de cifras y monedas

Este módulo **no importa** `grok/cifras/` ni ningún otro lector. Trae su propia copia, declarada aquí:

- `decimal.ts` y `numeros.ts` — dígitos, separadores por idioma y números hablados, con la misma disciplina de los otros lectores `grok/`.
- `monedas.ts` — tabla ISO, símbolos inequívocos (`US$`, `C$`, `€`, `£`) y rechazo de `$` / `pesos` a secas.

La copia es interna y no crea dependencias nuevas.

### Segunda forma con monto al final

Además del orden canónico, se admite `[verbo] [origen] [destino] [cantidad+moneda]` porque el verbo sigue presente y el origen sigue delante del destino. `200 dólares de Chase a Banpro`, sin verbo, sigue en `null`.

## 6. Censo de casos cercados

Cada clase, con ejemplos. Todas devuelven `null`.

1. **Sin las dos marcas · solo destino.** `moví 100 dólares a Banpro`, `I moved 100 USD to Banpro`.
2. **Sin las dos marcas · solo origen.** `moví 100 dólares de Banpro`, `I moved 100 USD from Banpro`.
3. **Frontera contra abono / pago.** `aboné 200 dólares a la Visa`, `pagué 200 dólares a la Visa`, `aboné 200 dólares de Banpro a la Visa`, `I paid 200 USD to Visa`. Pertenece al lector de abonos/pagos, no a transferencias. Aunque aparezcan origen y destino, el verbo de abono cierra esta boca.
4. **Frontera contra gasto con lugar.** `gasté 100 dólares en Banpro`, `compré 50 dólares en Amazon`, `I spent 100 USD at Target`.
5. **Frontera contra cambio de moneda.** `cambié 100 dólares a 3600 córdobas`, `I exchanged 100 USD to 90 EUR`.
6. **Frontera contra metas, futuros y programas.** `quiero pasar 200 dólares de Chase a Banpro`, `voy a mover 100 dólares de Chase a Banpro`, `cada mes paso 100 dólares de Chase a Banpro`, `I want to move 100 USD from Chase to Banpro`.
7. **Frontera contra saldos y deudas.** `tengo 200 dólares en Chase`, `le debo 100 dólares a Carlos`.
8. **Mismo nombre en origen y destino.** `pasé 200 dólares de la Chase a la Chase`, `del Banpro al Banpro`, `I moved 100 USD from Chase to the Chase`.
9. **Marcas cruzadas o sin verbo.** `a Banpro de la Chase`, `moví 100 dólares a Banpro de la Chase`, `I moved 100 USD to Banpro from Chase`, `200 dólares de Chase a Banpro`.
10. **Dos cantidades o dos monedas.** `pasé 100 dólares y 50 dólares de Chase a Banpro`, `pasé 100 dólares o 90 euros de Chase a Banpro`, `pasé entre 100 y 200 dólares de Chase a Banpro`.
11. **Aproximaciones, cero y negativos.** `pasé como 100 dólares de Chase a Banpro`, `pasé unos 100 dólares de Chase a Banpro`, `I moved about 100 USD from Chase to Banpro`, `pasé 0 dólares de Chase a Banpro`, `pasé -100 dólares de Chase a Banpro`.
12. **Moneda ausente o ambigua.** `pasé 200 de la Chase a Banpro`, `pasé $200 de la Chase a Banpro`, `pasé 200 pesos de la Chase a Banpro`.
13. **Extremos genéricos o vacíos.** `pasé 200 dólares de la cuenta a Banpro`, `pasé 200 dólares de Chase a la tarjeta`, `I moved 100 USD from the account to Banpro`.
14. **Múltiples destinos o encadenamiento.** `pasé 100 dólares de Chase a Banpro a Visa`, `pasé 100 dólares de Chase a Banpro y Visa`.
15. **Idioma cruzado, vacío o separador cruzado.** Frase inglesa con `es`, `dollars` con `es`, `1,200` con `es`, `1.200` con `en`, `""`.

## 7. Archivos

- `grok/transferencias/index.ts` — boca pública
- `grok/transferencias/leerTransferencia.ts` — lector y reexportación de tipos
- `grok/transferencias/tipos.ts` — `Idioma`, `Moneda`, `TransferenciaLeida`
- `grok/transferencias/normalizar.ts` — pliegue de dictado y tokens
- `grok/transferencias/numeros.ts` — copia interna de dígitos y palabras
- `grok/transferencias/decimal.ts` — decimal exacto no negativo
- `grok/transferencias/monedas.ts` — copia interna de monedas y símbolos
- `grok/transferencias/extremos.ts` — normalización de origen y destino
- `grok/transferencias/transferencias.test.ts` — batería `node:test`
- `grok/transferencias/LEEME.md` — este documento

## 8. Pruebas

```bash
npx tsx --test --test-reporter=spec "grok/transferencias/*.test.ts"
```

```
▶ formas puras · español
  ✔ orden canónico de / a, del / al, desde / hacia (7.856504ms)
  ✔ todos los verbos declarados, con y sin tilde (1.35298ms)
  ✔ verbo presente, origen antes que destino, monto al final (0.41501ms)
  ✔ conserva prefijo genérico y recorta artículos (0.458158ms)
✔ formas puras · español (10.963689ms)
▶ formas puras · inglés
  ✔ from / to / into, moneda antes y después, miles y decimales (2.036773ms)
  ✔ todos los verbos declarados (0.529434ms)
  ✔ verbo presente, origen antes que destino, monto al final (0.233439ms)
  ✔ conserva prefijo genérico y recorta artículos (0.419413ms)
✔ formas puras · inglés (3.495842ms)
▶ cercas · origen o destino ausente
  ✔ solo destino o solo origen → null (0.432491ms)
✔ cercas · origen o destino ausente (0.621521ms)
▶ cercas · fronteras de otros lectores
  ✔ abono / pago → null (0.276125ms)
  ✔ gasto con lugar → null (0.154324ms)
  ✔ cambio de moneda → null (0.111424ms)
  ✔ metas, futuros y programas → null (0.13041ms)
  ✔ saldos y deudas → null (0.090019ms)
✔ cercas · fronteras de otros lectores (0.943075ms)
▶ cercas · mismo nombre, marcas cruzadas, sin verbo
  ✔ mismo nombre en ambos extremos → null (0.351971ms)
  ✔ marcas cruzadas o sin verbo → null (0.193607ms)
✔ cercas · mismo nombre, marcas cruzadas, sin verbo (0.730779ms)
▶ cercas · cantidades, monedas y extremos
  ✔ dos cantidades o dos monedas → null (0.194341ms)
  ✔ aproximaciones, cero y negativos → null (0.184216ms)
  ✔ moneda ausente, $ desnudo o pesos sin país → null (0.142491ms)
  ✔ extremos genéricos o vacíos → null (0.279508ms)
  ✔ múltiples destinos o encadenamiento → null (0.297177ms)
  ✔ residuo, fecha o segunda cifra suelta → null (0.215711ms)
✔ cercas · cantidades, monedas y extremos (1.52975ms)
▶ idioma estricto, vacío y bordes
  ✔ no mezcla verbos ni marcas del otro idioma (0.154151ms)
  ✔ vacío, idioma inválido y separador cruzado → null (0.155965ms)
✔ idioma estricto, vacío y bordes (0.398273ms)
▶ pureza y determinismo
  ✔ el módulo no usa Date, Intl, Temporal, performance, Math.random ni escrituras (1.338213ms)
  ✔ la misma entrada produce la misma salida (0.336075ms)
✔ pureza y determinismo (1.781905ms)
ℹ tests 26
ℹ suites 8
ℹ pass 26
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 236.97012
```
