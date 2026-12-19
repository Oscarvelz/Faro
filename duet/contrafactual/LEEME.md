# Contrafactuales de Faro · primera tajada (duet/contrafactual)

Módulo autocontenido que responde preguntas de «si hubiera…» sobre el libro de movimientos. Calcula y devuelve un resultado estructurado; **nunca asienta, nunca borra, nunca crea borradores, nunca modifica el libro ni la entrada**. Construido por Claude Duet. El constructor no certifica su propio trabajo: lo de abajo es lo que corrí yo, no una revisión.

## Qué construí

| Archivo | Qué hace |
|---|---|
| `tipos.ts` | Tipos de entrada (`Linea`, `Opciones`, `Tasa`) y de salida (`Resultado`: `calculado`, `falta_dato`, `no_es_contrafactual`, `forma_no_reconocida`). |
| `fechas.ts` | Aritmética de fechas en días UTC. No lee el reloj. |
| `frase.ts` | Lectura de la frase: normalización, idioma, marca contrafactual, montos y monedas, porcentaje, horas, tarifa por hora, frecuencia, periodo y nombre de cuenta. |
| `libro.ts` | Lectura del libro: copia de lectura, filtros por tipo/fecha/cuenta, sumas, conversión solo con tasas dadas, signo de cada tipo sobre el saldo de una cuenta. |
| `contrafactual.ts` | La boca del módulo: `responderContrafactual(libro, pregunta, { hoy, tasas })` y las cuatro formas. Exporta también `contarCuotas`. |
| `contrafactual.test.ts` | 52 pruebas: especímenes, variantes, cercas y lo que no es de la familia. |
| `frase.test.ts` | 7 pruebas de las piezas de lectura y de fechas. |

Uso:

```ts
import { responderContrafactual } from './duet/contrafactual/contrafactual.ts';
const r = responderContrafactual(libro, 'Si hubiera guardado $50 mensual, ¿cuánto hubiera tenido a fin de mes?', { hoy: '2026-12-19' });
// r.estado === 'calculado' → r.hipotetica, r.real, r.diferencia, r.periodo, r.pasos, r.declaraciones, r.resumen
// r.estado === 'falta_dato' → r.faltantes: [{ dato: 'horas' | 'tasa' | 'cuenta' | 'periodo' | …, detalle }]
```

## Las cuatro formas, como las calcula el módulo

1. **Ahorro periódico** (`ahorro_periodico`). Cuota × número de cuotas en el periodo. Real comparable: suma de líneas `ahorro` del periodo (hasta hoy).
2. **Depósito único a una cuenta nombrada** (`deposito_unico`). Saldo de la cuenta según el libro + depósito (convertido con tasa dada si hace falta). Real comparable: ese saldo.
3. **Ingreso hipotético** (`ingreso_hipotetico`). Horas × tarifa. Si la pregunta pide ahorro: ahorro real desde el inicio del trabajo hasta el fin de la frase («hasta ahora» = hoy) + lo ganado de más. Si pide lo ganado («ganado», «earned»): ingresos reales del periodo + lo ganado de más.
4. **Porcentaje de los ingresos** (`porcentaje_ingresos`). Porcentaje × suma de líneas `ingreso` del periodo. Real comparable: gasto o ahorro del periodo, según el verbo de la pregunta.

Orden de clasificación: tarifa por hora o «tiempo extra/overtime» → forma 3; porcentaje → forma 4; frecuencia → forma 1; monto con verbo de depósito o mención de cuenta → forma 2; si no, `forma_no_reconocida`.

## Las cercas y dónde se prueban

| Cerca | Cómo se cumple | Prueba |
|---|---|---|
| No asienta ni modifica | Funciones puras; el libro se lee a una copia; el resultado es dato plano. | «no modifica la entrada», «no asienta» |
| No inventa datos | Cada factor ausente sale en `faltantes` (monto, moneda, horas, tarifa, periodo, cuenta, tasa, base, saldo); varios a la vez se nombran todos. | cercas y faltas de cada forma |
| Monedas | Solo se usa una tasa exacta `de → a` dada en `opciones.tasas`. Nunca se invierte ni se encadena. Sin tasa → `falta_dato: tasa` cuando el supuesto y la cuenta/total difieren. | especímenes 2, «tasa al revés», tarifa en córdobas, ingresos en dos monedas |
| Periodo | Sale de la frase; si la frase no trae ninguno, formas 1 y 4 usan el mes en curso hasta hoy y lo declaran (`origen: 'mes_en_curso_por_omision'`); forma 3 lo pide; «hasta ahora/hoy» sin inicio lo pide. `hoy` es parámetro obligatorio. | «sin periodo», «hasta ahora sin inicio», «hoy es parámetro», «no lee el reloj» |
| Bilingüe | Español e inglés, con y sin signos de interrogación. | 16 corridas de especímenes (4 formas × 2 idiomas × con/sin signos) y variantes |
| Cifra real junto a la hipotética | `real` (con `mide` y `lineas`) y `diferencia` cuando las dos existen en la misma moneda; si la real no se puede sumar, `real.disponible: false` con su motivo. | todas las formas |

## Decisiones de forma (mías, no leyes de la casa)

- **Signo sobre el saldo de una cuenta:** `ingreso`, `venta`, `remesa`, `ahorro` suman; `gasto`, `abono` restan; `deuda` y `préstamo` no tienen signo conocido → si la cuenta trae alguna, `falta_dato: saldo`.
- **Saldo de apertura:** el libro no trae uno; se supone que la cuenta empezó en cero y se declara en cada resultado de la forma 2.
- **«$» es dólar.** «C$» y «córdobas» son NIO. «pesos» queda como `PESOS` sin código ISO, porque la frase no dice qué peso es.
- **Una cifra sin moneda** («guardado 50 mensual») es `falta_dato: moneda`; no se toma la moneda del libro.
- **Cuotas:** en `desde`, `desde + 1 paso`, … mientras no pasen de `hasta`. Quincenal = paso de 15 días; «cada dos semanas/biweekly» = 14 días.
- **«A fin de mes»** = del 1 al último día del mes en curso; las cuotas cuentan todo el mes, la cifra real solo hasta hoy (declarado).
- **«La semana pasada»** = lunes a domingo de la semana anterior a la de hoy.
- **«Los últimos N meses»** = desde (hoy − N meses + 1 día) hasta hoy.
- **«La vez pasada»** en la forma 2 = fecha de la última línea de esa cuenta; sin intereses no cambia la cifra, solo se informa.
- **Forma 3, ahorro:** todo lo ganado de más se supone guardado; sin impuestos ni recargo por hora extra (declarado).
- **Forma 4:** la base son solo líneas `ingreso`; si vienen en varias monedas se suma en la más frecuente (empate: orden alfabético) con tasas dadas.
- **Horas «al día/a la semana»** sin número de días → `falta_dato: horas`.
- **Contrafactual negativo** («si no hubiera…») → `forma_no_reconocida`. **Hipotético futuro** («si guardo…») → `no_es_contrafactual`.
- **Líneas ilegibles** (fecha, monto o moneda inválidos) quedan fuera de toda cifra y se cuentan en `declaraciones`.

## Supuestos sobre los datos de entrada

- `fecha`: cadena que empieza por `AAAA-MM-DD`; solo se leen los 10 primeros caracteres (sin zona horaria).
- `monto`: número; se toma su valor absoluto y el signo lo da el tipo.
- `moneda`: código (`USD`, `NIO`…); se aceptan los alias de arriba.
- `tipo`: uno de los ocho del encargo; «préstamo» y «prestamo» valen igual.
- `cuenta`: texto libre; se casa sin mayúsculas, sin acentos y sin palabras genéricas («cuenta», «banco», «account», «bank»); un nombre que casa con dos cuentas es `falta_dato: cuenta`.
- `nota`: no se lee.
- `remesa` se trata como dinero que entra (recibida).

## Huecos: dónde no conozco la ley de la casa

Estas son decisiones que tomé para que el módulo corra; ninguna es ley suya. Cada una está aislada en un solo lugar del código.

1. ¿Qué mide «cuánto hubiera tenido» en la forma 1: lo apartado (lo que hace el módulo) o el saldo total + lo apartado?
2. ¿Qué peso es «pesos»? ¿Se resuelve por la moneda de la cuenta, por el perfil de la persona, o se pregunta siempre?
3. ¿Entran ventas y remesas en «mis ingresos» (forma 4)?
4. ¿Remesa suma o resta al saldo de una cuenta? ¿Y deuda y préstamo?
5. ¿Se puede usar la inversa de una tasa dada? (Hoy no, por la diferencia entre compra y venta.)
6. ¿El periodo por omisión es el mes en curso hasta hoy o hasta fin de mes? ¿La forma 3 sin periodo debe pedirlo (lo que hace) o usar la semana en curso?
7. ¿«Quincenal» es cada 15 días (lo que hace) o los días 15 y último de cada mes?
8. En la forma 3 con «ahorrado», ¿todo lo ganado de más cuenta como ahorro?
9. Ahorro periódico con cuenta nombrada («…mensual en mi cuenta de X»): hoy se ignora la cuenta.
10. Números en palabras: solo se leen para horas y para «últimos N meses/semanas» (uno a veinte); no para montos.

## Lo que no verifiqué

- No corrí el módulo contra el banco de la casa ni contra preguntas reales; solo contra el libro sintético de las pruebas.
- No lo conecté a los tipos reales de la app ni al Asesor; no toqué `src/` ni ningún archivo existente.
- La rama `source` ya trae una familia contrafactual (`regla50-familias/ACTA-CONTRAFACTUAL.md`: «si no hubiera…», «si dejo de…»). No leí sus bancos ni su libro para no ajustarme a ellos; no comprobé si se pisa con estas cuatro formas.
- Probé solo con Node 22.24.0 y tsx 4.23.16 en Linux.

## Cómo correr las pruebas

Desde la raíz del repo (no hace falta `package.json`; `npx` baja tsx a su caché sin tocar el repo):

```
npx tsx --test --test-reporter=spec "duet/contrafactual/*.test.ts"
```

También corren sin tsx, con el despojo de tipos de Node 22:

```
node --experimental-strip-types --test "duet/contrafactual/*.test.ts"
```

Revisión de tipos que hice aparte (TypeScript 5 en modo estricto, instalado fuera del repo; salida vacía, código 0):

```
tsc --noEmit --strict --target es2022 --module nodenext --moduleResolution nodenext --allowImportingTsExtensions --skipLibCheck --types node duet/contrafactual/*.ts
```

### Salida completa (Node v22.24.0, tsx v4.23.16)

```
▶ forma 1 · ahorro periódico
  ✔ espécimen es (6.472408ms)
  ✔ espécimen es sin signos (0.977786ms)
  ✔ espécimen en (0.386274ms)
  ✔ espécimen en sin signos (0.262922ms)
  ✔ semanal desde octubre, real no disponible por ahorro en córdobas sin tasa (3.119646ms)
  ✔ semanal desde octubre con tasa NIO→USD dada: real disponible (1.00628ms)
  ✔ inglés, mensual este año, sin signo (1.650136ms)
  ✔ córdobas quincenal el mes pasado (0.342177ms)
  ✔ sin periodo: mes en curso hasta hoy, declarado (0.848301ms)
✔ forma 1 · ahorro periódico (16.251259ms)
▶ forma 2 · depósito único a una cuenta nombrada
  ✔ espécimen es: pesos sin tasa → falta la tasa (1.640072ms)
  ✔ espécimen es sin signos: pesos sin tasa → falta la tasa (0.582083ms)
  ✔ espécimen es con tasa dada (0.365905ms)
  ✔ espécimen en: pesos sin tasa → falta la tasa (0.570847ms)
  ✔ espécimen en sin signos: pesos sin tasa → falta la tasa (0.400401ms)
  ✔ espécimen en con tasa dada (0.253642ms)
  ✔ misma moneda, sin tasa necesaria (0.343624ms)
  ✔ una tasa dada al revés no se invierte (0.23322ms)
✔ forma 2 · depósito único a una cuenta nombrada (4.709064ms)
▶ forma 3 · ingreso hipotético
  ✔ espécimen es: faltan las horas (1.181469ms)
  ✔ espécimen es sin signos: faltan las horas (0.428113ms)
  ✔ espécimen en: faltan las horas (0.150987ms)
  ✔ espécimen en sin signos: faltan las horas (0.104831ms)
  ✔ con horas: ahorro real de la semana pasada hasta hoy más lo ganado de más (0.792059ms)
  ✔ inglés, horas en palabras, «earned» compara con ingresos de la semana (0.266947ms)
  ✔ horas por día sin número de días → falta horas (0.25424ms)
  ✔ sin tarifa → falta tarifa (0.196205ms)
  ✔ sin periodo → falta periodo (0.166075ms)
  ✔ tarifa en córdobas y ahorro en dólares sin tasa → falta tasa (0.178526ms)
✔ forma 3 · ingreso hipotético (3.929738ms)
▶ forma 4 · porcentaje de los ingresos
  ✔ espécimen es: mes en curso declarado (0.897609ms)
  ✔ espécimen es sin signos: mes en curso declarado (0.330617ms)
  ✔ espécimen en: mes en curso declarado (0.159429ms)
  ✔ espécimen en sin signos: mes en curso declarado (0.201235ms)
  ✔ ahorro del 10 % del sueldo el mes pasado (0.378249ms)
  ✔ inglés con símbolo % y sin signo (0.289024ms)
  ✔ ingresos en dos monedas sin tasa → falta tasa (0.256373ms)
  ✔ sin ingresos en el periodo → falta la base (0.248967ms)
✔ forma 4 · porcentaje de los ingresos (2.94803ms)
▶ cercas
  ✔ moneda ausente en el monto → falta moneda (0.273657ms)
  ✔ cuenta desconocida → falta cuenta, con el nombre (0.298567ms)
  ✔ cuenta sin nombre → falta cuenta (0.370504ms)
  ✔ nombre que casa con dos cuentas → falta cuenta (0.181795ms)
  ✔ cuenta con línea de signo desconocido (préstamo) → falta saldo (0.205914ms)
  ✔ periodo ausente con «hasta ahora» sin inicio → falta periodo (0.218894ms)
  ✔ varios datos faltan a la vez → se nombran todos (0.252857ms)
  ✔ «hoy» es parámetro: otro hoy, otro periodo (0.372717ms)
  ✔ sin «hoy» o con «hoy» inválido lanza error en vez de leer el reloj (0.448078ms)
  ✔ no lee el reloj: Date() sin argumentos y Date.now() rotos no cambian nada (0.426191ms)
  ✔ no modifica la entrada (libro congelado y comparado byte a byte) (1.968151ms)
  ✔ no asienta: solo exporta funciones de cálculo y el resultado es dato plano (1.296982ms)
  ✔ líneas ilegibles quedan fuera y se declaran (1.321325ms)
✔ cercas (8.005865ms)
▶ lo que no es de esta familia
  ✔ pregunta de hecho, sin «si hubiera» (0.501152ms)
  ✔ hipotético futuro («si guardo…») no es contrafactual (0.095912ms)
  ✔ contrafactual negativo queda fuera de la tajada (0.083576ms)
  ✔ contrafactual sin ninguna de las cuatro formas (0.089878ms)
✔ lo que no es de esta familia (0.862589ms)
▶ números y montos
  ✔ formatos de número (1.170103ms)
  ✔ monedas (4.270442ms)
  ✔ porcentaje y horas (1.618493ms)
✔ números y montos (8.390825ms)
▶ fechas y periodos
  ✔ la semana va de lunes a domingo (0.768209ms)
  ✔ sumar meses recorta al último día (0.410079ms)
  ✔ periodos de la frase (6.595172ms)
  ✔ cuotas (0.695845ms)
✔ fechas y periodos (10.254498ms)
ℹ tests 59
ℹ suites 8
ℹ pass 59
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 258.740262
```
