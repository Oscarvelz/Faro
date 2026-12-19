# Contrafactuales de Faro · tajadas 1 y 2 (duet/contrafactual)

Módulo autocontenido que responde preguntas de «si hubiera…», «si no hubiera…» y «si dejo de…» sobre el libro de movimientos. Calcula y devuelve un resultado estructurado; **nunca asienta, nunca borra, nunca crea borradores, nunca modifica el libro ni la entrada**. Construido por Claude Duet. El constructor no certifica su propio trabajo: lo de abajo es lo que corrí yo, no una revisión.

## Qué construí

| Archivo | Qué hace |
|---|---|
| `tipos.ts` | Tipos de entrada (`Linea`, `Opciones`, `Tasa`) y de salida (`Resultado`: `calculado`, `falta_dato`, `no_es_contrafactual`, `forma_no_reconocida`). |
| `fechas.ts` | Aritmética de fechas en días UTC. No lee el reloj. |
| `frase.ts` | Lectura de la frase: normalización, idioma, marcas (afirmativa, negada, cese), montos y monedas, porcentaje, horas, tarifa, frecuencia, periodo, horizonte, nombre de cuenta, cláusula del supuesto y sus marcas. |
| `libro.ts` | Lectura del libro: copia de lectura, filtros por tipo/fecha/cuenta, sumas, conversión solo con tasas dadas, signo de cada tipo sobre el saldo. |
| `comun.ts` | Piezas comunes: contexto, formato, faltantes, cifra real, cuenta y saldo. *(tajada 2)* |
| `contrafactual.ts` | La boca del módulo: `responderContrafactual(libro, pregunta, { hoy, tasas })`, el reparto entre formas y las formas 1 a 4. Exporta también `contarCuotas`. |
| `negado.ts` | Forma 5, el hecho que no ocurrió. *(tajada 2)* |
| `cese.ts` | Forma 6, el cese. *(tajada 2)* |
| `libro-prueba.ts` | El libro sintético de las pruebas. *(tajada 2: sale de la prueba para que lo usen las dos suites)* |
| `contrafactual.test.ts` | 56 pruebas: formas 1 a 4, cercas, «pesos», remesa y lo que no es de la familia. |
| `negado-cese.test.ts` | 38 pruebas: formas 5 y 6, sus especímenes, cercas y fronteras. *(tajada 2)* |
| `frase.test.ts` | 7 pruebas de las piezas de lectura y de fechas. |

Uso:

```ts
import { responderContrafactual } from './duet/contrafactual/contrafactual.ts';
const r = responderContrafactual(libro, 'Si dejo de gastar en café, ¿cuánto ahorraría en tres meses?', { hoy: '2026-12-19' });
// r.estado === 'calculado' → r.hipotetica, r.real, r.diferencia, r.periodo, r.supuesto, r.pasos, r.declaraciones, r.resumen
// r.estado === 'falta_dato' → r.faltantes: [{ dato: 'hecho' | 'gasto' | 'historial' | 'tasa' | 'cuenta' | 'periodo' | …, detalle }]
```

## Las seis formas, como las calcula el módulo

1. **Ahorro periódico** (`ahorro_periodico`). Cuota × número de cuotas en el periodo. Real comparable: suma de líneas `ahorro` del periodo (hasta hoy).
2. **Depósito único a una cuenta nombrada** (`deposito_unico`). Saldo de la cuenta según el libro + depósito (convertido con tasa dada si hace falta). Real comparable: ese saldo.
3. **Ingreso hipotético** (`ingreso_hipotetico`). Horas × tarifa. Con «ahorrado»: ahorro real desde el inicio del trabajo hasta el fin de la frase + lo ganado de más. Con «ganado/earned»: ingresos reales del periodo + lo ganado de más.
4. **Porcentaje de los ingresos** (`porcentaje_ingresos`). Porcentaje × suma de líneas `ingreso` del periodo. Real comparable: gasto o ahorro del periodo, según el verbo de la pregunta.
5. **El hecho que no ocurrió** (`hecho_negado`). *(tajada 2)* El verbo dice qué tipo de línea buscar (prestar → `préstamo`; comprar, gastar → `gasto`; pagar → `gasto` o `abono`; abonar → `abono`; enviar, mandar → `remesa_enviada` o `remesa`). Las marcas son el monto (y su moneda), las palabras de contenido de la cláusula (persona, cosa) y el periodo si la frase lo trae; las palabras se buscan en la cuenta/destino y en la nota de la línea. Debe casar **exactamente una** línea hasta hoy; con ninguna o con varias, `falta_dato: hecho` nombra las marcas y, si son varias, las líneas. Luego se mide donde la pregunta dice:
   - **cuenta nombrada**: saldo según el libro + el monto del hecho (la línea negada cuenta como salida porque el verbo lo dice). Si el hecho está asentado en otra cuenta, `falta_dato: cuenta`.
   - **ahorrado/saved**: ahorro real desde la fecha del hecho hasta hoy + el monto del hecho.
   - **gastado/spent**: gasto real desde la fecha del hecho hasta hoy − el monto del hecho (si el hecho es gasto).
   - ninguno de los tres: `falta_dato: cuenta`.
6. **El cese** (`cese`). *(tajada 2)* «Si dejo de / dejara de» + gastar, pagar, comprar, pedir; «if I stop / stopped» + spending, paying, buying, ordering, getting, purchasing; «if I quit / give up / cut out» + la cosa. Tasa = gasto de líneas `gasto` cuya cuenta/destino o nota contiene las marcas, en la **ventana de los tres meses completos antes del mes de hoy**, declarada en `supuesto.ventana` y en `declaraciones`. Proyección = tasa por mes × meses («en tres meses», «al mes», «en un año»), o tasa diaria de la ventana × días («en dos semanas», «a fin de año», «a fin de mes»). Real comparable: el gasto de la ventana (la base de la tasa). Sin intereses, sin inflación, sin supuestos de precio.

Orden del reparto: cese en pasado («si hubiera dejado de…») → `forma_no_reconocida`; cese → forma 6; negada → forma 5; tarifa por hora o «tiempo extra/overtime» → forma 3; porcentaje → forma 4; frecuencia → forma 1; monto con verbo de depósito o mención de cuenta → forma 2; si no, `forma_no_reconocida`. Sin ninguna marca → `no_es_contrafactual` (incluye el plan futuro genérico «si guardo $50 al mes»).

## Las cercas y dónde se prueban

| Cerca | Cómo se cumple | Prueba |
|---|---|---|
| No asienta ni modifica | Funciones puras; el libro se lee a una copia; el resultado es dato plano. | «no modifica la entrada» (dos suites), «no asienta» |
| No inventa datos | Cada factor ausente sale en `faltantes` (monto, moneda, horas, tarifa, periodo, cuenta, tasa, base, saldo, hecho, gasto, historial); varios a la vez se nombran todos. | cercas y faltas de cada forma |
| Nunca elige en silencio (forma 5) | Varias líneas casan → `falta_dato: hecho` con la lista; ninguna → con las marcas. | «varias líneas», «ninguna línea casa», «el monto desempata» |
| Monedas | Solo se usa una tasa exacta `de → a` dada en `opciones.tasas`; nunca se invierte ni se encadena. «Pesos» queda como `PESOS` y nunca se vuelve otra moneda (ley de la casa, abajo). | especímenes 2, moto sin tasa, «tasa al revés», tarifa en córdobas, ingresos y gasto en dos monedas |
| Periodo | Sale de la frase. Formas 1 y 4 sin periodo usan el mes en curso hasta hoy y lo declaran; forma 3 y forma 6 lo piden; «hasta ahora/hoy» sin inicio lo pide. La ventana de la forma 6 se declara siempre. `hoy` es parámetro obligatorio. | «sin periodo», «sin horizonte», «hoy es parámetro», «no lee el reloj» |
| Ninguna tasa de gasto inventada (forma 6) | La tasa sale solo de líneas asentadas; si no hay, `falta_dato: gasto`; si el libro no cubre la ventana, `falta_dato: historial`. | «el libro no trae ese gasto», «no cubre la ventana» |
| Bilingüe | Español e inglés, con y sin signos. | 32 corridas de especímenes (8 frases × 2 idiomas × con/sin signos) y variantes |
| Cifra real junto a la hipotética | `real` (con `mide` y `lineas`) y `diferencia` cuando las dos existen en la misma moneda (en la forma 6 la real es la base de la tasa y no hay diferencia). | todas las formas |

## Leyes de la casa aplicadas (respuestas del 19 dic)

- **«Pesos»**: nunca se convierte en la moneda de la cuenta por sí solo, porque eso sería una conversión silenciosa uno a uno. Queda como `PESOS` y, sin una tasa dada `PESOS → moneda`, el resultado es `falta_dato: tasa` con el par exacto (p. ej. `PESOS→USD`). Esto vale aunque la cuenta esté en un peso (MXN): falta `PESOS→MXN`. No se pregunta la moneda: la persona ya dijo pesos. En la forma 5, un monto en pesos solo casa con líneas en `PESOS`.
- **Remesa (supuesto actualizado)**: el signo sale de la dirección. El módulo acepta `remesa_recibida` (suma) y `remesa_enviada` (resta); el adaptador de la casa hace el mapeo desde los tipos de la app. Una línea `remesa` sin dirección no tiene signo: si está en la cuenta, `falta_dato: saldo`.
- **Base de la forma 4**: solo líneas `ingreso`; ventas y remesas quedan fuera, declarado en cada resultado.

## Decisiones de forma (mías, no leyes de la casa)

- **Signo sobre el saldo**: `ingreso`, `venta`, `remesa_recibida`, `ahorro` suman; `gasto`, `abono`, `remesa_enviada` restan; `remesa` sin dirección, `deuda` y `préstamo` no tienen signo → `falta_dato: saldo` (salvo la línea negada de la forma 5, cuyo signo da el verbo).
- **Saldo de apertura**: el libro no trae uno; se supone que la cuenta empezó en cero, declarado.
- **«$» es dólar.** «C$» y «córdobas» son NIO.
- **Una cifra sin moneda** es `falta_dato: moneda`; no se toma la moneda del libro.
- **Cuotas (forma 1)**: en `desde`, `desde + 1 paso`, … mientras no pasen de `hasta`. Quincenal = paso de 15 días; «cada dos semanas/biweekly» = 14 días.
- **«A fin de mes»** = del 1 al último día del mes en curso; **«la semana pasada»** = lunes a domingo anterior; **«los últimos N meses»** = desde (hoy − N meses + 1 día) hasta hoy.
- **«La vez pasada»** (forma 2) = fecha de la última línea de esa cuenta; sin intereses no cambia la cifra.
- **Forma 3, ahorro**: todo lo ganado de más se supone guardado; sin impuestos ni recargo.
- **Forma 4**: si los ingresos vienen en varias monedas, se suman en la más frecuente (empate: orden alfabético) con tasas dadas.
- **Forma 5, marcas**: todas las palabras de contenido deben aparecer (palabra entera, se admite plural en -s/-es) en la cuenta/destino o la nota; sin traducción ni sinónimos («motorcycle» casa solo si la nota lo dice).
- **Forma 5, «ahorrado»**: el monto del hecho se supone ahorrado desde su fecha.
- **Forma 6, ventana**: «los últimos tres meses completos del libro» se lee como los tres meses de calendario antes del mes de hoy; el libro debe tener alguna línea en o antes del primer día de la ventana, si no, `falta_dato: historial`.
- **Forma 6, horizonte por fecha** («a fin de año»): cuenta los días de mañana a la fecha, con la tasa diaria de la ventana.
- **Forma 6, «tendría»** se lee como lo que dejarías de gastar, no como un saldo (declarado).
- **Líneas ilegibles** (fecha, monto o moneda inválidos) quedan fuera de toda cifra y se cuentan en `declaraciones`.

## Supuestos sobre los datos de entrada

- `fecha`: cadena que empieza por `AAAA-MM-DD`; solo se leen los 10 primeros caracteres.
- `monto`: número; se toma su valor absoluto y el signo lo da el tipo.
- `moneda`: código (`USD`, `NIO`, `MXN`…); se aceptan alias («$», «C$», «córdobas», «pesos»).
- `tipo`: los ocho del encargo más `remesa_recibida` y `remesa_enviada`; «préstamo» y «prestamo» valen igual.
- `cuenta`: texto libre; se casa sin mayúsculas, sin acentos y sin palabras genéricas («cuenta», «banco», «account», «bank»).
- `nota`: texto libre; **en la tajada 2 sí se lee**, para las marcas de las formas 5 y 6. No hay campo de categoría: la categoría se busca en cuenta/destino y nota.

## Huecos: dónde no conozco la ley de la casa

Cada uno está aislado en un solo lugar del código.

**Del encargo de la tajada 2**

1. **El texto del encargo llegó cortado** después de «un plan futuro genérico («si guardo $50 al mes») sigue fuera,». No sé qué seguía. Lo que construí cumple lo que sí llegó; si lo que falta trae otra regla o términos de entrega, cambia esta tajada.
2. **Categoría en la forma 5**: «si no hubiera gastado en comida rápida» casa con varias líneas y hoy se pregunta cuál, como pide la regla. ¿Quiere la casa que una categoría niegue todas sus líneas juntas (la suma)?
3. **Cuenta de origen en la forma 5**: el libro tiene un solo campo «cuenta o destino». Si el préstamo está asentado con destino «Carlos», no sé de qué cuenta salió y se pregunta. ¿El adaptador dará la cuenta de origen?
4. **Ventana de la forma 6**: ¿«completos del libro» son los tres meses antes del mes de hoy (lo que hace) o los tres últimos meses completos que el libro trae, aunque sean más viejos?
5. **«Tendría a fin de año» en la forma 6**: ¿lo dejado de gastar (lo que hace) o el saldo total más eso?
6. **Cese en pasado** («si hubiera dejado de gastar en café») queda fuera. ¿Es forma 5 por categoría, forma 6 hacia atrás, o una forma nueva?
7. **Verbos de cese**: solo gastar, pagar, comprar, pedir (y sus equivalentes en inglés). «Dejar de ir al gimnasio» queda fuera.

**Que siguen abiertos de la tajada 1**

8. ¿Qué mide «cuánto hubiera tenido» en la forma 1: lo apartado (lo que hace) o el saldo total + lo apartado?
9. ¿Se puede usar la inversa de una tasa dada? (Hoy no.)
10. ¿El periodo por omisión es el mes en curso hasta hoy o hasta fin de mes?
11. ¿«Quincenal» es cada 15 días (lo que hace) o los días 15 y último?
12. En la forma 3 con «ahorrado», ¿todo lo ganado de más cuenta como ahorro?
13. Ahorro periódico con cuenta nombrada: hoy se ignora la cuenta.
14. Números en palabras: solo para horas, «últimos N meses/semanas» y horizontes (uno a veinte); no para montos.

Respondidos por la casa el 19 dic: «pesos» (nunca se convierte solo; sin tasa, falta la tasa), el signo de la remesa, la base de la forma 4.

## Lo que no verifiqué

- No corrí el módulo contra el banco de la casa ni contra preguntas reales; solo contra el libro sintético de las pruebas.
- No lo conecté a los tipos reales de la app ni al Asesor; no toqué `src/` ni ningún archivo existente.
- No leí los bancos ni el libro de la familia contrafactual de la rama `source` (`regla50-familias/`), para no ajustarme a ellos; no comprobé si las formas 5 y 6 dan lo mismo que esa familia.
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

Revisión de tipos que hice aparte (TypeScript 5, modo estricto y sin variables sin usar, instalado fuera del repo; salida vacía, código 0):

```
tsc --noEmit --strict --noUnusedLocals --target es2022 --module nodenext --moduleResolution nodenext --allowImportingTsExtensions --skipLibCheck --types node duet/contrafactual/*.ts
```

### Salida completa (Node v22.24.0, tsx v4.23.16)

```
▶ forma 1 · ahorro periódico
  ✔ espécimen es (7.696082ms)
  ✔ espécimen es sin signos (1.224958ms)
  ✔ espécimen en (0.438891ms)
  ✔ espécimen en sin signos (0.296084ms)
  ✔ semanal desde octubre, real no disponible por ahorro en córdobas sin tasa (3.775061ms)
  ✔ semanal desde octubre con tasa NIO→USD dada: real disponible (1.276083ms)
  ✔ inglés, mensual este año, sin signo (0.549174ms)
  ✔ córdobas quincenal el mes pasado (0.409119ms)
  ✔ pesos en la forma 1: la cifra queda en PESOS y la real pide su tasa (0.649633ms)
  ✔ sin periodo: mes en curso hasta hoy, declarado (1.111191ms)
✔ forma 1 · ahorro periódico (18.848929ms)
▶ forma 2 · depósito único a una cuenta nombrada
  ✔ espécimen es: pesos sin tasa → falta la tasa PESOS→USD (1.93604ms)
  ✔ espécimen es sin signos: pesos sin tasa → falta la tasa PESOS→USD (0.62245ms)
  ✔ espécimen es con tasa dada (0.585707ms)
  ✔ espécimen en: pesos sin tasa → falta la tasa PESOS→USD (0.770218ms)
  ✔ espécimen en sin signos: pesos sin tasa → falta la tasa PESOS→USD (0.474497ms)
  ✔ espécimen en con tasa dada (0.34457ms)
  ✔ «pesos» nunca se vuelve la moneda de la cuenta por sí solo, ni con la cuenta en MXN (0.455713ms)
  ✔ pesos sin cuenta → falta la cuenta, no la moneda (0.556223ms)
  ✔ remesa sin dirección en la cuenta → falta saldo; recibida suma, enviada resta (0.737426ms)
  ✔ misma moneda, sin tasa necesaria (0.463637ms)
  ✔ una tasa dada al revés no se invierte (0.390729ms)
✔ forma 2 · depósito único a una cuenta nombrada (7.741646ms)
▶ forma 3 · ingreso hipotético
  ✔ espécimen es: faltan las horas (1.541328ms)
  ✔ espécimen es sin signos: faltan las horas (0.514049ms)
  ✔ espécimen en: faltan las horas (0.195309ms)
  ✔ espécimen en sin signos: faltan las horas (0.205868ms)
  ✔ con horas: ahorro real de la semana pasada hasta hoy más lo ganado de más (0.876639ms)
  ✔ inglés, horas en palabras, «earned» compara con ingresos de la semana (0.374912ms)
  ✔ horas por día sin número de días → falta horas (0.358277ms)
  ✔ sin tarifa → falta tarifa (0.209567ms)
  ✔ sin periodo → falta periodo (0.259937ms)
  ✔ tarifa en córdobas y ahorro en dólares sin tasa → falta tasa (0.338472ms)
✔ forma 3 · ingreso hipotético (5.182716ms)
▶ forma 4 · porcentaje de los ingresos
  ✔ espécimen es: mes en curso declarado (1.097731ms)
  ✔ espécimen es sin signos: mes en curso declarado (1.660873ms)
  ✔ espécimen en: mes en curso declarado (0.227099ms)
  ✔ espécimen en sin signos: mes en curso declarado (0.393683ms)
  ✔ ahorro del 10 % del sueldo el mes pasado (0.503929ms)
  ✔ inglés con símbolo % y sin signo (0.3788ms)
  ✔ ingresos en dos monedas sin tasa → falta tasa (0.278628ms)
  ✔ sin ingresos en el periodo → falta la base (0.196249ms)
✔ forma 4 · porcentaje de los ingresos (4.986368ms)
▶ cercas
  ✔ moneda ausente en el monto → falta moneda (0.426707ms)
  ✔ cuenta desconocida → falta cuenta, con el nombre (0.296544ms)
  ✔ cuenta sin nombre → falta cuenta (0.523975ms)
  ✔ nombre que casa con dos cuentas → falta cuenta (0.248245ms)
  ✔ cuenta con línea de signo desconocido (préstamo) → falta saldo (0.315614ms)
  ✔ periodo ausente con «hasta ahora» sin inicio → falta periodo (0.214983ms)
  ✔ varios datos faltan a la vez → se nombran todos (0.31691ms)
  ✔ «hoy» es parámetro: otro hoy, otro periodo (0.372392ms)
  ✔ sin «hoy» o con «hoy» inválido lanza error en vez de leer el reloj (0.476577ms)
  ✔ no lee el reloj: Date() sin argumentos y Date.now() rotos no cambian nada (0.540827ms)
  ✔ no modifica la entrada (libro congelado y comparado byte a byte) (2.873717ms)
  ✔ no asienta: solo exporta funciones de cálculo y el resultado es dato plano (1.829772ms)
  ✔ líneas ilegibles quedan fuera y se declaran (0.352037ms)
✔ cercas (9.157511ms)
▶ lo que no es de esta familia
  ✔ pregunta de hecho, sin «si hubiera» (0.616304ms)
  ✔ hipotético futuro («si guardo…») no es contrafactual (0.112534ms)
  ✔ contrafactual negativo sin movimiento que buscar queda fuera (1.440256ms)
  ✔ contrafactual sin ninguna de las cuatro formas (0.252403ms)
✔ lo que no es de esta familia (2.591773ms)
▶ números y montos
  ✔ formatos de número (3.281323ms)
  ✔ monedas (6.276642ms)
  ✔ porcentaje y horas (1.344511ms)
✔ números y montos (13.316063ms)
▶ fechas y periodos
  ✔ la semana va de lunes a domingo (0.570801ms)
  ✔ sumar meses recorta al último día (0.201097ms)
  ✔ periodos de la frase (5.444056ms)
  ✔ cuotas (0.42227ms)
✔ fechas y periodos (7.092638ms)
▶ forma 5 · el hecho que no ocurrió
  ✔ espécimen préstamo es: saldo de Chase más lo prestado (11.276579ms)
  ✔ espécimen préstamo es sin signos: saldo de Chase más lo prestado (1.943306ms)
  ✔ espécimen préstamo en: saldo de Chase más lo prestado (1.298136ms)
  ✔ espécimen préstamo en sin signos: saldo de Chase más lo prestado (0.452177ms)
  ✔ espécimen moto es: ahorro real más la compra (1.248726ms)
  ✔ espécimen moto es sin signos: ahorro real más la compra (0.72856ms)
  ✔ espécimen moto en: ahorro real más la compra (0.546527ms)
  ✔ espécimen moto en sin signos: ahorro real más la compra (0.44025ms)
  ✔ moto sin tasa NIO→USD → falta la tasa (el ahorro trae córdobas) (0.840953ms)
  ✔ moto medida como gasto: gasto real menos la compra (0.898557ms)
  ✔ marcas que casan con varias líneas → ambiguo, las nombra todas (0.68694ms)
  ✔ el monto desempata: una sola línea de café de 30 (0.512667ms)
  ✔ ninguna línea casa → falta el hecho, con las marcas (0.381654ms)
  ✔ las marcas se leen tal cual: una palabra que no está en la línea no casa (0.534848ms)
  ✔ el hecho no está asentado en la cuenta preguntada → falta cuenta (0.403437ms)
  ✔ otra línea sin signo en la cuenta → falta saldo (0.45065ms)
  ✔ sin dónde medirlo (ni cuenta, ni ahorro, ni gasto) → falta cuenta (0.265023ms)
  ✔ sin marcas para hallar el hecho → falta el hecho (0.224362ms)
  ✔ no modifica la entrada (1.998328ms)
✔ forma 5 · el hecho que no ocurrió (26.993738ms)
▶ forma 6 · el cese
  ✔ espécimen café es: 120 en la ventana → 40 por mes × 3 (4.16353ms)
  ✔ espécimen café es sin signos: 120 en la ventana → 40 por mes × 3 (0.918244ms)
  ✔ espécimen café en: 120 en la ventana → 40 por mes × 3 (0.628163ms)
  ✔ espécimen café en sin signos: 120 en la ventana → 40 por mes × 3 (0.429878ms)
  ✔ espécimen gimnasio es: tasa diaria × días hasta el 31 de diciembre (0.864308ms)
  ✔ espécimen gimnasio es sin signos: tasa diaria × días hasta el 31 de diciembre (0.477244ms)
  ✔ espécimen gimnasio en: tasa diaria × días hasta el 31 de diciembre (1.665412ms)
  ✔ espécimen gimnasio en sin signos: tasa diaria × días hasta el 31 de diciembre (0.343264ms)
  ✔ al mes (0.641717ms)
  ✔ en un año (0.424465ms)
  ✔ en dos semanas, con la tasa diaria (0.433841ms)
  ✔ el libro no trae ese gasto → lo dice (0.47791ms)
  ✔ sin horizonte → falta periodo (0.352125ms)
  ✔ el libro no cubre la ventana entera → falta historial (0.257631ms)
  ✔ gasto en dos monedas sin tasa → falta tasa (0.274578ms)
  ✔ las líneas fuera de la ventana no cuentan (0.457105ms)
  ✔ cese que no es de gasto («dejo de trabajar») queda fuera (0.360693ms)
  ✔ cese en pasado («si hubiera dejado de…») queda fuera (0.107278ms)
  ✔ plan futuro genérico («si guardo $50 al mes») sigue fuera (0.609359ms)
✔ forma 6 · el cese (14.544176ms)
ℹ tests 101
ℹ suites 10
ℹ pass 101
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 463.018221
```
