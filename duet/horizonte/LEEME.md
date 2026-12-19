# Horizonte del libro de Faro · forma H1 (duet/horizonte)

Los cuatro módulos hermanos responden **cuánto**. Este responde **cuándo**: la fecha en que el dinero de una cuenta se acaba si sigue saliendo a su ritmo de los últimos 30 días. Calcula y declara; nunca asienta, nunca escribe, nunca lee el reloj («hoy» entra como parámetro) y nunca inventa una fecha, una ventana ni una tasa: lo que falta se nombra.

```ts
import { responderHorizonte } from './horizonte.ts';
responderHorizonte(libro, '¿Cuándo se me acaba el dinero de la Chase?', { hoy: '2026-12-19', tasas: [] });
```

Autocontenido: no importa nada de `duet/contrafactual/`, `duet/derivadas/`, `duet/comparaciones/` ni `duet/calculadora/`; lo que trae de ellos está copiado dentro y declarado abajo. Sin dependencias nuevas, sin tocar `package.json` ni nada fuera de esta carpeta.

## La forma H1 · el horizonte de una cuenta

Frases de la nota: «¿Cuándo se me acaba el dinero de la Chase?» · «¿Para cuánto tiempo me alcanza lo de Banpro?» · «¿Hasta cuándo me alcanza el sueldo?» · «How long will the money in my Chase account last?» · «When will my Banpro money run out?».

El orden de la cuenta, paso por paso:

1. **Supuesto.** Si la frase trae un supuesto («si hubiera…», «si gasto 20 al día…», «what if…»), sale: `no_reconocida`, razón `supuesto`. «Si sigo así» y «a este ritmo» no son supuesto: son el ritmo mismo.
2. **La marca que manda.** Sin la pregunta por el fin del saldo, la frase no es de este módulo: sale `no_reconocida`, razón `proyeccion_d4` si pide una cifra a una fecha, o `sin_marca` si no.
3. **Tarjeta.** Si la frase nombra una tarjeta, o la cuenta resuelta es una tarjeta, sale `no_reconocida`, razón `tarjeta` (juicio 1).
4. **La cuenta**, contra las cuentas del libro con líneas hasta hoy (juicio 2 para la cuenta no nombrada).
5. **El saldo a hoy**: la suma con signo de las líneas de la cuenta con fecha hasta hoy, en la tabla de signos de abajo.
6. **Ya en cero.** Si el saldo es cero o negativo: `calculado`, veredicto `ya_en_cero`, con el saldo tal cual, **sin ritmo y sin fecha**.
7. **El ritmo**: el neto de salida (salidas − entradas) de las líneas de la cuenta en los 30 días corridos que terminan hoy, ÷ 30.
8. **No es de salida.** Si el neto es cero o negativo: `calculado`, veredicto `no_se_acaba`, con el ritmo en la mano, **sin fecha**.
9. **Se acaba.** `calculado`, veredicto `se_acaba`: saldo, ritmo neto diario, días que alcanza, fecha, con la frase de la forma: «A este ritmo, con estas líneas, el dinero de X se acaba el AAAA-MM-DD…». `esProyeccion: true`.

Cada resultado calculado trae `pasos` (la cuenta legible) y `declaraciones` (cada supuesto de cálculo usado en ese resultado).

## La tabla de signos que adopto

| Tipo de línea | Signo sobre el saldo | De dónde sale |
|---|---|---|
| `ingreso` | suma | nota de la casa, 19 dic |
| `ahorro` | suma | nota de la casa |
| `mover` / `transferencia`, cuenta de entrada (`hacia`) | suma | nota de la casa («mover de entrada»); `transferencia` = `mover` es mío |
| `remesa_recibida` | suma | ley de la casa del 19 dic (el signo de la remesa sale de su dirección); la nota no la nombra |
| `gasto` | resta | nota de la casa |
| `abono` | resta | nota de la casa |
| `remesa` | resta | nota de la casa |
| `remesa_enviada` | resta | ley de la dirección; la nota dice «remesa resta» |
| `mover` / `transferencia`, cuenta de salida (`cuenta`) | resta | nota de la casa («mover de salida») |
| `deuda`, `compra_credito` | no entran | nota de la casa: no son saldo de una cuenta de dinero (se declara cuántas quedaron fuera) |
| `venta`, `préstamo`, cualquier otro | **sin signo: falta `signo`** | hueco: la casa no lo ha dicho |

Dónde difiere de lo anterior, declarado:

- **`remesa` sin dirección resta aquí.** En `duet/comparaciones/` (copiado de los contrafactuales) la remesa sin dirección no tiene signo. Sigo la nota de esta forma. Revisé la app compilada de main: allí una `remesa` es un envío («Remesa a mamá», gasto fijo), lo que cuadra con que reste.
- **`remesa_recibida` suma.** La nota no la nombra; aplico la ley de la dirección del 19 dic. Si la casa la quiere fuera de esta forma, es un cambio de una línea.
- **`venta` no suma.** En comparaciones suma; la nota de esta forma no la nombra, así que no le pongo signo: se nombra como faltante `signo`. Es un hueco para Oscar, no un default.
- **El movimiento entre cuentas** necesita saber las dos cuentas. La línea plana de los hermanos tiene un solo campo `cuenta`, así que añado un campo **`hacia`** (la cuenta de entrada), como el «de/a» de la acción mover en la app. Un `mover` cuenta como salida en su `cuenta` y como entrada en su `hacia`. Un `mover` sin `hacia` solo se ve desde la cuenta de salida.

El libro no trae saldo de apertura: se supone que cada cuenta empezó en cero (como en comparaciones), y se declara en cada resultado.

## La ventana y su disciplina de división

- **Ventana:** los 30 días corridos que terminan hoy, los dos extremos dentro: de hoy − 29 a hoy. Con hoy = 2026-12-19, del 2026-11-20 al 2026-12-19. La línea de hoy entra; la de mañana no entra en nada. Se declara en cada resultado.
- **Ley del ritmo, copiada de `duet/derivadas/ritmo.ts`** (`DIAS_UNIDAD`, `mesesCompletos`, sin cambios): con ventana de meses completos, el ritmo mensual es el total ÷ meses y el anual el mensual × 12; toda otra ventana o unidad va por la fórmula de días (mes = 365/12, año = 365).
- **Esta forma entrega un ritmo por día**, así que va siempre por la fórmula de días: **ritmo diario = neto ÷ 30**. La ventana puede coincidir con un mes completo (hoy = día 30 de un mes de 30 días, p. ej. 2026-11-30 → del 2026-11-01 al 2026-11-30): aun así el diario es neto ÷ 30, porque la división por meses solo da ritmos mensuales y anuales. Ese caso se declara aparte y tiene su prueba.

## El redondeo

- Saldo, entradas, salidas, neto y ritmo diario: a dos decimales.
- **Días que alcanza = la parte entera de saldo ÷ ritmo diario**: los días completos que el saldo cubre. La cuenta usa el ritmo diario sin redondear (saldo × 30 ÷ neto), como el toque 2 de las derivadas usa el mensual sin redondear. El cociente exacto va aparte en `diasExactos`, a dos decimales.
- **Fecha = hoy + esos días**: el último día que el saldo cubre entero a este ritmo; al día siguiente ya no alcanza un día de ritmo. Si el saldo no cubre ni un día, los días son 0 y la fecha es hoy, declarado.

Esto es juicio mío (juicio 4). La otra lectura posible es redondear hacia arriba y dar como fecha el día en que el saldo llega a cero a media jornada. Con Chase serían 49 días y 2027-02-06 en vez de 48 y 2027-02-05.

## Mis juicios, con su razón y sus pruebas

1. **La tarjeta se declara fuera** (`no_reconocida`, razón `tarjeta`). Una tarjeta trae deuda y compras a crédito, que la nota dice que no son saldo de una cuenta de dinero. No hay saldo que se acabe, y «cuándo se me acaba la tarjeta» sería el crédito disponible, que el libro no trae (no hay límite). No la mando a las derivadas porque ninguna forma de las derivadas responde «cuándo» sobre una tarjeta. Es tarjeta si la frase dice tarjeta/card/visa/mastercard/amex/crédito, si el nombre de la cuenta lo dice, o si todas las líneas propias de la cuenta son `deuda`, `compra_credito` o `abono`. Pruebas: Visa (por la palabra), «credit card» (en inglés), Siman (por sus líneas).
2. **La cuenta no nombrada** («el sueldo», «my money»): si el libro trae **una sola** cuenta de dinero, se toma esa y se declara; si trae más, **falta la cuenta**, con las cuentas de dinero nombradas. No sumo todas las cuentas: «el sueldo» no es una cuenta, y sumar cuentas mezcla dinero que la persona quizá no quiso juntar (ahorros, efectivo, cuentas en otra moneda que pedirían tasas). Preguntar no inventa nada. Pruebas: libro de 12 cuentas → falta (es y en); libro de una cuenta → Banpro, declarado.
3. **La ventana sin movimiento no cae a otra ventana.** Falta el ritmo. «A su ritmo» con 30 días es la ventana de la casa; una ventana mayor cambiaría la pregunta sin que la persona lo vea. Si la casa quiere la caída, que diga a cuál ventana y con qué declaración. Prueba: Ficohsa. Cuenta como movimiento solo una línea con signo; las de deuda no.
4. **El redondeo de los días** hacia abajo, como arriba.
5. **El supuesto sale**: con «si gasto 20 al día…» o «what if I spend less…» la pregunta ya no es «a su ritmo». «Would» solo, sin «if», no cuenta como supuesto. Tres pruebas.
6. **Un tipo sin signo dicho** (venta, préstamo) da `signo` como faltante, no un signo mío. Prueba: Tienda.
7. **La cuenta se busca por palabras enteras** en el nombre de la cuenta, sin mayúsculas, sin tildes y sin palabras genéricas («cuenta», «banco», «account», «bank»). Si casa con varias cuentas, gana la que casa con más palabras de la frase («Ahorro BAC» contra «BAC Credomatic»); si empatan, falta la cuenta con las dos nombradas. Prueba: «lo del BAC».
8. **La moneda**: la que pide la frase («en córdobas»); si no, la única de la cuenta; si hay varias, la de más líneas. Las otras necesitan su tasa dada, nunca invertida ni encadenada. «Pesos» no se convierte por sí solo (la copia de `codigoMoneda` lo deja como PESOS).

## La frontera con la D4

- **La marca que manda** es la pregunta por el fin del saldo: «cuándo se acaba/termina/agota», «cuándo me quedo sin», «para cuánto (tiempo) alcanza/dura», «hasta cuándo alcanza/dura», «cuántos días me dura», «how long will … last», «how many days will … last», «when will/does … run out», «when do I run out». Sin ella, la frase no es de este módulo, traiga lo que traiga.
- **En este módulo**, una frase de la D4 («¿Cuánto tendré en la Chase en marzo?», «A este ritmo, ¿cuánto me queda…?», «How much will I have… by March?», «At this rate, how much will I spend…?») sale `no_reconocida`, razón `proyeccion_d4`, nombrando a la D4. Una frase de horizonte que además trae «a este ritmo» o «si sigo así» **se queda aquí**: la marca del fin manda. 8 + 2 + 6 pruebas.
- **En las derivadas** (medido en una copia de trabajo aparte, ver abajo): las cinco frases dictadas salen `no_reconocida` (sin forma). Las frases de la D4 entran en su forma proyección.
- **Solape encontrado, para el asiento:** las derivadas **sí toman** las frases de horizonte que traen «a este ritmo» o «si sigo así», por esa marca. «A este ritmo, ¿cuándo se me acaba lo de la Chase?», «At this rate, when will my Chase money run out?» y «Si sigo así, ¿hasta cuándo me alcanza lo de Banpro?» salen de las derivadas como `falta_dato`, forma proyección, faltantes `gasto, horizonte`. No calculan una cifra falsa, pero piden un horizonte que la frase no trae. Es el mismo caso que la C4 contra «cuánto más». Mi propuesta, para que la falle Oscar: en el asiento, el horizonte se consulta antes que la marca «a este ritmo» de las derivadas cuando la frase trae la marca del fin del saldo. No toqué las derivadas.

## Las faltas y su orden

`cuenta` → `signo` → `tasa` → `ritmo`. La cuenta va sola: sin ella no hay nada más que mirar. Signo y tasa se juntan (los dos impiden el saldo). El ritmo solo se pide si hay saldo que proyectar: con el saldo en cero o debajo, la falta de movimiento en la ventana no importa, y el resultado es `ya_en_cero`.

## El libro de prueba (`libro-prueba.ts`, datos sintéticos, hoy = 2026-12-19)

| Cuenta | Qué prueba | Resultado medido |
|---|---|---|
| Chase (USD) | horizonte con fecha; remesa, abono y mover de salida restan; borde de la ventana (11-19 fuera, 11-20 dentro); una línea futura | saldo 1,450.00; neto 900.00; 30.00 al día; 48.33 → 48 días; **2027-02-05** |
| Banpro (NIO) | horizonte en córdobas; una deuda que no entra | saldo 10,350.00; neto 6,000.00; 200.00 al día; 51.75 → 51 días; **2027-02-08** |
| BDF (USD) | la remesa recibida suma | saldo 540.00; 2.00 al día; 270 días; **2027-09-15** |
| Avanz (USD y NIO) | moneda mezclada: sin tasa, con la tasa al revés, con NIO→USD 0.027 | falta `tasa` NIO→USD (dos veces); con la tasa: saldo 850.05; 5.00 al día; 170.07 → 170 días; **2027-06-07** |
| Chase con hoy = 2026-11-30 | ventana que coincide con un mes completo | saldo 1,900.00; 23.33 al día; 81.43 → 81 días; **2027-02-19** |
| Mini (USD) | saldo menor que un día de ritmo | 0.50 → 0 días; la fecha es hoy |
| Ahorro BAC (USD) | solo entra (mover de entrada) | no se acaba; gana 10.00 al día; sin fecha |
| Neutra (USD) | entra lo mismo que sale | no se acaba; ritmo 0.00; sin fecha |
| Lafise / Efectivo (USD) | saldo en cero / bajo cero | ya en cero: 0.00 / −30.00; sin ritmo, sin fecha |
| Ficohsa (USD) | sin movimiento en la ventana | falta `ritmo` |
| Tienda (USD) | una venta | falta `signo` |
| Citi | cuenta ausente | falta `cuenta` |
| BAC Credomatic | «BAC» casa con dos | falta `cuenta`, con las dos |
| Visa, Siman | tarjetas (por nombre / por líneas) | fuera, razón `tarjeta` |

## Lo copiado (el módulo no importa nada de los hermanos)

| Aquí | De | Cambios |
|---|---|---|
| `fechas.ts` entero | `duet/derivadas/fechas.ts` (rama duet/derivadas-v2, ee10f7d), que a su vez es copia de los contrafactuales | ninguno |
| `normalizar`, `codigoMoneda`, `contienePalabra`; las marcas de supuesto contrafactual | `duet/derivadas/texto.ts` (ee10f7d) | ninguno |
| `RE_PROYECCION`, `RE_FUTURO` | `duet/derivadas/horizonte.ts` (ee10f7d) | ninguno; aquí solo sirven para reconocer la D4 y sacarla |
| `DIAS_UNIDAD`, `mesesCompletos` (la ley del ritmo) | `duet/derivadas/ritmo.ts` (ee10f7d) | ninguno |
| `buscarTasa`, `sumar`, `redondear`, `monedaObjetivo` | `duet/derivadas/libro.ts` (ee10f7d) | ninguno |
| `leerLibro` | `duet/derivadas/libro.ts` (ee10f7d) | lee también `hacia`; el tipo se normaliza con `_` en vez de espacios («compra a crédito» → `compra_a_credito`) |
| `GENERICAS`, `clave`, `sumarConSigno` | `duet/comparaciones/libro.ts` (rama duet/comparaciones-v2, beeaff1) | ninguno |
| `cuentasDelLibro`, `deCuenta` | `duet/comparaciones/libro.ts` (beeaff1) | miran también `hacia` |
| `fmt` | `duet/derivadas/comun.ts` (ee10f7d) | ninguno |
| `Linea`, `Tasa`, `Dinero` | `duet/derivadas/tipos.ts` (ee10f7d) | `Linea` gana `hacia`; la lista de tipos gana `mover`, `transferencia`, `compra_credito` |

Nuevo: la tabla `SIGNO_H1` y `signoEnCuenta`, la marca del fin (`RE_FIN`), `RE_CIFRA_FUTURA`, el supuesto de esta forma, la lectura de la cuenta, `ventanaDelRitmo` y todo `horizonte.ts`.

## Huecos que quedan para Oscar

1. El signo de `venta` y de `préstamo` en el saldo de una cuenta de dinero: hoy dan falta `signo`.
2. `remesa_recibida`: la sumo por la ley de la dirección; la nota no la nombra.
3. El redondeo de los días: hacia abajo (último día cubierto entero) o hacia arriba (día en que llega a cero).
4. Si la cuenta no nombrada debe sumar todas las cuentas de dinero en vez de preguntar.
5. El asiento del solape con las derivadas («a este ritmo» + marca del fin).
6. El campo `hacia` para el movimiento entre cuentas: es forma mía de la línea; si el libro real trae el destino en otro campo, la lectura cambia en `leerLibro`.

## Pronóstico contra lo medido

El pronóstico (`PRONOSTICO.md`) quedó en el commit 0b22718 junto con el código y las pruebas, antes de correr nada.

| | Pronóstico | Medido |
|---|---|---|
| En la rama | 72 pruebas: 64 pasan, 8 saltan, 0 fallan | **72: 64 pasan, 8 saltan, 0 fallan** |
| Junto a `duet/derivadas/` v2 | 72 de 72 | **72 de 72** |
| Cifras de la H1 (Chase, Banpro, BDF, Avanz, mes completo, Mini, sin fecha, en cero) | las de la tabla | todas exactas |
| Las cinco frases dictadas en las derivadas | no reconocidas, sin forma | exacto |
| El solape en las derivadas | falta_dato, proyección, `horizonte` entre los faltantes | exacto (faltantes `gasto, horizonte`) |
| Las dos frases de la D4 en las derivadas | falta_dato `gasto` en las dos | **fallé una de dos**: la española sale `calculado` (forma proyección), porque el libro de prueba trae una nota «comida» en Chase; la inglesa («food») sí sale falta `gasto`. La prueba pasa igual: mide la forma, no la cifra. |

Ningún arreglo después de correr: el código es el del commit del pronóstico.

## Lo que no verifiqué

- No corrí nada contra el libro real de la app ni contra datos reales; solo el libro sintético de prueba.
- No revisé el asiento: el módulo no enruta, y la frontera con las derivadas se midió en una copia de trabajo aparte, no subida, con `duet/derivadas/` de la rama v2 al lado.
- No probé los otros hermanos (contrafactuales, comparaciones, calculadora) contra las frases de horizonte.
- Compilé con TypeScript 5 en modo estricto, en esa copia aparte (`tsc --noEmit --strict`, sin errores). TypeScript no está en el repo y no lo añadí.
- El constructor no certifica su obra: la revisión es de la casa.

## Cómo correr las pruebas

```sh
npx tsx --test "duet/horizonte/*.test.ts"
```

Sin tocar `package.json`. Para medir la mitad de la frontera que corre en las derivadas, pon `duet/derivadas/` (rama duet/derivadas-v2) al lado de `duet/horizonte/` y corre lo mismo: las 8 pruebas que saltan se activan solas.

## Archivos

| Archivo | Qué es |
|---|---|
| `horizonte.ts` | la forma H1: `responderHorizonte(libro, pregunta, { hoy, tasas })` |
| `tipos.ts` | tipos planos del módulo |
| `texto.ts` | normalización, idioma, la marca del fin, la marca de la D4, el supuesto, la moneda pedida, las palabras de la cuenta |
| `libro.ts` | lectura del libro, cuentas, tabla de signos, sumas con tasas dadas |
| `ritmo.ts` | la ley del ritmo copiada y la ventana de 30 días |
| `fechas.ts` | aritmética de fechas (copia) |
| `libro-prueba.ts` | el libro de prueba declarado, sintético |
| `horizonte.test.ts` | 28 pruebas de la forma |
| `formas.test.ts` | 20 pruebas: 10 formas dictadas, con y sin signos |
| `frontera.test.ts` | 24 pruebas de la frontera con la D4 (8 saltan sin las derivadas) |
| `PRONOSTICO.md` | el pronóstico, registrado antes de correr |
| `LEEME.md` | este archivo |

## Salida completa de las pruebas en esta rama (sin `duet/derivadas/`)

```
TAP version 13
# Subtest: formas dictadas · con y sin signos
    # Subtest: «¿Cuándo se me acaba el dinero de la Chase?»
    ok 1 - «¿Cuándo se me acaba el dinero de la Chase?»
      ---
      duration_ms: 12.137355
      type: 'test'
      ...
    # Subtest: «Cuándo se me acaba el dinero de la Chase»
    ok 2 - «Cuándo se me acaba el dinero de la Chase»
      ---
      duration_ms: 5.325439
      type: 'test'
      ...
    # Subtest: «¿Para cuánto tiempo me alcanza lo de Banpro?»
    ok 3 - «¿Para cuánto tiempo me alcanza lo de Banpro?»
      ---
      duration_ms: 0.640442
      type: 'test'
      ...
    # Subtest: «Para cuánto tiempo me alcanza lo de Banpro»
    ok 4 - «Para cuánto tiempo me alcanza lo de Banpro»
      ---
      duration_ms: 0.635546
      type: 'test'
      ...
    # Subtest: «¿Hasta cuándo me alcanza el sueldo?»
    ok 5 - «¿Hasta cuándo me alcanza el sueldo?»
      ---
      duration_ms: 3.276182
      type: 'test'
      ...
    # Subtest: «Hasta cuándo me alcanza el sueldo»
    ok 6 - «Hasta cuándo me alcanza el sueldo»
      ---
      duration_ms: 2.372279
      type: 'test'
      ...
    # Subtest: «How long will the money in my Chase account last?»
    ok 7 - «How long will the money in my Chase account last?»
      ---
      duration_ms: 4.877101
      type: 'test'
      ...
    # Subtest: «How long will the money in my Chase account last»
    ok 8 - «How long will the money in my Chase account last»
      ---
      duration_ms: 0.588934
      type: 'test'
      ...
    # Subtest: «When will my Banpro money run out?»
    ok 9 - «When will my Banpro money run out?»
      ---
      duration_ms: 0.8103
      type: 'test'
      ...
    # Subtest: «When will my Banpro money run out»
    ok 10 - «When will my Banpro money run out»
      ---
      duration_ms: 1.153614
      type: 'test'
      ...
    # Subtest: «¿Cuántos días me dura lo de Banpro?»
    ok 11 - «¿Cuántos días me dura lo de Banpro?»
      ---
      duration_ms: 3.472282
      type: 'test'
      ...
    # Subtest: «Cuántos días me dura lo de Banpro»
    ok 12 - «Cuántos días me dura lo de Banpro»
      ---
      duration_ms: 0.513541
      type: 'test'
      ...
    # Subtest: «¿Cuándo me quedo sin plata en la Chase?»
    ok 13 - «¿Cuándo me quedo sin plata en la Chase?»
      ---
      duration_ms: 0.715514
      type: 'test'
      ...
    # Subtest: «Cuándo me quedo sin plata en la Chase»
    ok 14 - «Cuándo me quedo sin plata en la Chase»
      ---
      duration_ms: 0.519856
      type: 'test'
      ...
    # Subtest: «How many days will my Chase money last?»
    ok 15 - «How many days will my Chase money last?»
      ---
      duration_ms: 1.092859
      type: 'test'
      ...
    # Subtest: «How many days will my Chase money last»
    ok 16 - «How many days will my Chase money last»
      ---
      duration_ms: 0.384034
      type: 'test'
      ...
    # Subtest: «When do I run out of money in Chase?»
    ok 17 - «When do I run out of money in Chase?»
      ---
      duration_ms: 0.391785
      type: 'test'
      ...
    # Subtest: «When do I run out of money in Chase»
    ok 18 - «When do I run out of money in Chase»
      ---
      duration_ms: 0.323687
      type: 'test'
      ...
    # Subtest: «¿Hasta cuándo me alcanza la plata de BDF?»
    ok 19 - «¿Hasta cuándo me alcanza la plata de BDF?»
      ---
      duration_ms: 0.441604
      type: 'test'
      ...
    # Subtest: «Hasta cuándo me alcanza la plata de BDF»
    ok 20 - «Hasta cuándo me alcanza la plata de BDF»
      ---
      duration_ms: 0.38341
      type: 'test'
      ...
    1..20
ok 1 - formas dictadas · con y sin signos
  ---
  duration_ms: 41.388544
  type: 'suite'
  ...
# Subtest: frontera · la D4 sale del horizonte nombrando a la D4
    # Subtest: «¿Cuánto tendré en la Chase en marzo?»
    ok 1 - «¿Cuánto tendré en la Chase en marzo?»
      ---
      duration_ms: 11.642119
      type: 'test'
      ...
    # Subtest: «Cuánto tendré en la Chase en marzo»
    ok 2 - «Cuánto tendré en la Chase en marzo»
      ---
      duration_ms: 1.180827
      type: 'test'
      ...
    # Subtest: «A este ritmo, ¿cuánto me queda en la Chase para fin de mes?»
    ok 3 - «A este ritmo, ¿cuánto me queda en la Chase para fin de mes?»
      ---
      duration_ms: 0.183623
      type: 'test'
      ...
    # Subtest: «A este ritmo, cuánto me queda en la Chase para fin de mes»
    ok 4 - «A este ritmo, cuánto me queda en la Chase para fin de mes»
      ---
      duration_ms: 0.084095
      type: 'test'
      ...
    # Subtest: «How much will I have in my Chase account by March?»
    ok 5 - «How much will I have in my Chase account by March?»
      ---
      duration_ms: 0.131159
      type: 'test'
      ...
    # Subtest: «How much will I have in my Chase account by March»
    ok 6 - «How much will I have in my Chase account by March»
      ---
      duration_ms: 0.070704
      type: 'test'
      ...
    # Subtest: «At this rate, how much will I spend on food in a year?»
    ok 7 - «At this rate, how much will I spend on food in a year?»
      ---
      duration_ms: 0.130617
      type: 'test'
      ...
    # Subtest: «At this rate, how much will I spend on food in a year»
    ok 8 - «At this rate, how much will I spend on food in a year»
      ---
      duration_ms: 0.111834
      type: 'test'
      ...
    # Subtest: sin la marca del fin: «¿Cuánto gasto en café por semana?»
    ok 9 - sin la marca del fin: «¿Cuánto gasto en café por semana?»
      ---
      duration_ms: 0.318376
      type: 'test'
      ...
    # Subtest: sin la marca del fin: «Cuánto gasto en café por semana»
    ok 10 - sin la marca del fin: «Cuánto gasto en café por semana»
      ---
      duration_ms: 0.275723
      type: 'test'
      ...
    1..10
ok 2 - frontera · la D4 sale del horizonte nombrando a la D4
  ---
  duration_ms: 15.126026
  type: 'suite'
  ...
# Subtest: frontera · el horizonte con «a este ritmo» se queda en el horizonte
    # Subtest: «A este ritmo, ¿cuándo se me acaba lo de la Chase?»
    ok 1 - «A este ritmo, ¿cuándo se me acaba lo de la Chase?»
      ---
      duration_ms: 2.562241
      type: 'test'
      ...
    # Subtest: «A este ritmo, cuándo se me acaba lo de la Chase»
    ok 2 - «A este ritmo, cuándo se me acaba lo de la Chase»
      ---
      duration_ms: 0.714158
      type: 'test'
      ...
    # Subtest: «Si sigo así, ¿hasta cuándo me alcanza lo de Banpro?»
    ok 3 - «Si sigo así, ¿hasta cuándo me alcanza lo de Banpro?»
      ---
      duration_ms: 0.567569
      type: 'test'
      ...
    # Subtest: «Si sigo así, hasta cuándo me alcanza lo de Banpro»
    ok 4 - «Si sigo así, hasta cuándo me alcanza lo de Banpro»
      ---
      duration_ms: 0.540779
      type: 'test'
      ...
    # Subtest: «At this rate, when will my Chase money run out?»
    ok 5 - «At this rate, when will my Chase money run out?»
      ---
      duration_ms: 2.782872
      type: 'test'
      ...
    # Subtest: «At this rate, when will my Chase money run out»
    ok 6 - «At this rate, when will my Chase money run out»
      ---
      duration_ms: 0.68014
      type: 'test'
      ...
    1..6
ok 3 - frontera · el horizonte con «a este ritmo» se queda en el horizonte
  ---
  duration_ms: 8.049654
  type: 'suite'
  ...
# Subtest: frontera · en las derivadas, las frases de horizonte no salen calculadas
    # Subtest: «¿Cuándo se me acaba el dinero de la Chase?»
    ok 1 - «¿Cuándo se me acaba el dinero de la Chase?» # SKIP duet/derivadas/ no está en esta rama (main no lo trae); corre junto a ella para medir esta mitad
      ---
      duration_ms: 0.088
      type: 'test'
      ...
    # Subtest: «¿Para cuánto tiempo me alcanza lo de Banpro?»
    ok 2 - «¿Para cuánto tiempo me alcanza lo de Banpro?» # SKIP duet/derivadas/ no está en esta rama (main no lo trae); corre junto a ella para medir esta mitad
      ---
      duration_ms: 0.037799
      type: 'test'
      ...
    # Subtest: «¿Hasta cuándo me alcanza el sueldo?»
    ok 3 - «¿Hasta cuándo me alcanza el sueldo?» # SKIP duet/derivadas/ no está en esta rama (main no lo trae); corre junto a ella para medir esta mitad
      ---
      duration_ms: 0.041724
      type: 'test'
      ...
    # Subtest: «How long will the money in my Chase account last?»
    ok 4 - «How long will the money in my Chase account last?» # SKIP duet/derivadas/ no está en esta rama (main no lo trae); corre junto a ella para medir esta mitad
      ---
      duration_ms: 0.028706
      type: 'test'
      ...
    # Subtest: «When will my Banpro money run out?»
    ok 5 - «When will my Banpro money run out?» # SKIP duet/derivadas/ no está en esta rama (main no lo trae); corre junto a ella para medir esta mitad
      ---
      duration_ms: 0.029323
      type: 'test'
      ...
    # Subtest: solape: «A este ritmo, ¿cuándo se me acaba lo de la Chase?» no sale calculado en las derivadas
    ok 6 - solape: «A este ritmo, ¿cuándo se me acaba lo de la Chase?» no sale calculado en las derivadas # SKIP duet/derivadas/ no está en esta rama (main no lo trae); corre junto a ella para medir esta mitad
      ---
      duration_ms: 0.033612
      type: 'test'
      ...
    1..6
ok 4 - frontera · en las derivadas, las frases de horizonte no salen calculadas
  ---
  duration_ms: 0.424092
  type: 'suite'
  ...
# Subtest: frontera · en las derivadas, las frases de la D4 entran en su forma
    # Subtest: «A este ritmo, ¿cuánto gastaré en comida en un año?»
    ok 1 - «A este ritmo, ¿cuánto gastaré en comida en un año?» # SKIP duet/derivadas/ no está en esta rama (main no lo trae); corre junto a ella para medir esta mitad
      ---
      duration_ms: 0.044141
      type: 'test'
      ...
    # Subtest: «At this rate, how much will I spend on food in a year?»
    ok 2 - «At this rate, how much will I spend on food in a year?» # SKIP duet/derivadas/ no está en esta rama (main no lo trae); corre junto a ella para medir esta mitad
      ---
      duration_ms: 0.026229
      type: 'test'
      ...
    1..2
ok 5 - frontera · en las derivadas, las frases de la D4 entran en su forma
  ---
  duration_ms: 0.116939
  type: 'suite'
  ...
# Subtest: H1 · el horizonte con su fecha exacta
    # Subtest: Chase: saldo 1,450, neto 900 en 30 días, 30 al día, 48 días, 2027-02-05
    ok 1 - Chase: saldo 1,450, neto 900 en 30 días, 30 al día, 48 días, 2027-02-05
      ---
      duration_ms: 18.470686
      type: 'test'
      ...
    # Subtest: Banpro (NIO): saldo 10,350, neto 6,000, 200 al día, 51.75 → 51 días, 2027-02-08; la deuda no entra
    ok 2 - Banpro (NIO): saldo 10,350, neto 6,000, 200 al día, 51.75 → 51 días, 2027-02-08; la deuda no entra
      ---
      duration_ms: 1.745164
      type: 'test'
      ...
    # Subtest: BDF: la remesa recibida suma; saldo 540, 2 al día, 270 días, 2027-09-15
    ok 3 - BDF: la remesa recibida suma; saldo 540, 2 al día, 270 días, 2027-09-15
      ---
      duration_ms: 0.827438
      type: 'test'
      ...
    # Subtest: Avanz con la tasa NIO→USD 0.027: saldo 850.05, neto 149.95, 5.00 al día, 170.07 → 170 días, 2027-06-07
    ok 4 - Avanz con la tasa NIO→USD 0.027: saldo 850.05, neto 149.95, 5.00 al día, 170.07 → 170 días, 2027-06-07
      ---
      duration_ms: 0.850673
      type: 'test'
      ...
    # Subtest: ventana que coincide con un mes completo (hoy = 2026-11-30): el ritmo diario igual va por días
    ok 5 - ventana que coincide con un mes completo (hoy = 2026-11-30): el ritmo diario igual va por días
      ---
      duration_ms: 0.638487
      type: 'test'
      ...
    # Subtest: Mini: el saldo no cubre ni un día de ritmo → 0 días, la fecha es hoy
    ok 6 - Mini: el saldo no cubre ni un día de ritmo → 0 días, la fecha es hoy
      ---
      duration_ms: 0.910512
      type: 'test'
      ...
    # Subtest: el libro de entrada no se modifica
    ok 7 - el libro de entrada no se modifica
      ---
      duration_ms: 1.212522
      type: 'test'
      ...
    1..7
ok 6 - H1 · el horizonte con su fecha exacta
  ---
  duration_ms: 28.667666
  type: 'suite'
  ...
# Subtest: H1 · el ritmo que no es de salida: sin fecha
    # Subtest: Ahorro BAC: solo entra (mover de entrada 300) → no se acaba, gana 10 al día, sin fecha
    ok 1 - Ahorro BAC: solo entra (mover de entrada 300) → no se acaba, gana 10 al día, sin fecha
      ---
      duration_ms: 1.346672
      type: 'test'
      ...
    # Subtest: Neutra: entra lo mismo que sale → ritmo 0, no se acaba, sin fecha
    ok 2 - Neutra: entra lo mismo que sale → ritmo 0, no se acaba, sin fecha
      ---
      duration_ms: 0.973911
      type: 'test'
      ...
    1..2
ok 7 - H1 · el ritmo que no es de salida: sin fecha
  ---
  duration_ms: 2.613318
  type: 'suite'
  ...
# Subtest: H1 · el saldo ya en cero o debajo: se declara, sin proyectar
    # Subtest: Lafise: saldo 0.00
    ok 1 - Lafise: saldo 0.00
      ---
      duration_ms: 0.758038
      type: 'test'
      ...
    # Subtest: Efectivo: saldo −30.00, con movimiento en la ventana, sin proyectar
    ok 2 - Efectivo: saldo −30.00, con movimiento en la ventana, sin proyectar
      ---
      duration_ms: 0.772259
      type: 'test'
      ...
    1..2
ok 8 - H1 · el saldo ya en cero o debajo: se declara, sin proyectar
  ---
  duration_ms: 1.62849
  type: 'suite'
  ...
# Subtest: H1 · faltas
    # Subtest: la cuenta ausente: Citi → falta la cuenta
    ok 1 - la cuenta ausente: Citi → falta la cuenta
      ---
      duration_ms: 1.882707
      type: 'test'
      ...
    # Subtest: la ventana sin movimiento: Ficohsa → falta el ritmo, sin otra ventana
    ok 2 - la ventana sin movimiento: Ficohsa → falta el ritmo, sin otra ventana
      ---
      duration_ms: 0.659118
      type: 'test'
      ...
    # Subtest: la moneda mezclada sin tasa: Avanz → falta la tasa NIO→USD
    ok 3 - la moneda mezclada sin tasa: Avanz → falta la tasa NIO→USD
      ---
      duration_ms: 0.419356
      type: 'test'
      ...
    # Subtest: la tasa dada al revés (USD→NIO) no se invierte: Avanz → falta la tasa NIO→USD
    ok 4 - la tasa dada al revés (USD→NIO) no se invierte: Avanz → falta la tasa NIO→USD
      ---
      duration_ms: 0.417914
      type: 'test'
      ...
    # Subtest: la moneda pedida sin tasa: Chase en córdobas → falta la tasa USD→NIO
    ok 5 - la moneda pedida sin tasa: Chase en córdobas → falta la tasa USD→NIO
      ---
      duration_ms: 0.389793
      type: 'test'
      ...
    # Subtest: la cuenta que casa con dos: «BAC» → falta la cuenta, con las dos nombradas
    ok 6 - la cuenta que casa con dos: «BAC» → falta la cuenta, con las dos nombradas
      ---
      duration_ms: 0.368951
      type: 'test'
      ...
    # Subtest: un tipo sin signo dicho por la casa: Tienda (venta) → falta el signo
    ok 7 - un tipo sin signo dicho por la casa: Tienda (venta) → falta el signo
      ---
      duration_ms: 0.584067
      type: 'test'
      ...
    1..7
ok 9 - H1 · faltas
  ---
  duration_ms: 4.959243
  type: 'suite'
  ...
# Subtest: H1 · la cuenta no nombrada («el sueldo»)
    # Subtest: libro con 12 cuentas de dinero → falta la cuenta, con las 12 nombradas
    ok 1 - libro con 12 cuentas de dinero → falta la cuenta, con las 12 nombradas
      ---
      duration_ms: 1.344485
      type: 'test'
      ...
    # Subtest: en inglés: «When will my money run out?» → falta la cuenta
    ok 2 - en inglés: «When will my money run out?» → falta la cuenta
      ---
      duration_ms: 1.237293
      type: 'test'
      ...
    # Subtest: libro con una sola cuenta de dinero → se toma esa, declarado
    ok 3 - libro con una sola cuenta de dinero → se toma esa, declarado
      ---
      duration_ms: 0.522665
      type: 'test'
      ...
    1..3
ok 10 - H1 · la cuenta no nombrada («el sueldo»)
  ---
  duration_ms: 3.228051
  type: 'suite'
  ...
# Subtest: H1 · la tarjeta se declara fuera
    # Subtest: «¿Cuándo se me acaba lo de la Visa?» (por la palabra)
    ok 1 - «¿Cuándo se me acaba lo de la Visa?» (por la palabra)
      ---
      duration_ms: 0.194347
      type: 'test'
      ...
    # Subtest: «When will my credit card run out?» (por la palabra, en inglés)
    ok 2 - «When will my credit card run out?» (por la palabra, en inglés)
      ---
      duration_ms: 0.065939
      type: 'test'
      ...
    # Subtest: «¿Cuándo se me acaba lo de Siman?» (por sus líneas (todas de tarjeta))
    ok 3 - «¿Cuándo se me acaba lo de Siman?» (por sus líneas (todas de tarjeta))
      ---
      duration_ms: 0.389295
      type: 'test'
      ...
    1..3
ok 11 - H1 · la tarjeta se declara fuera
  ---
  duration_ms: 0.737101
  type: 'suite'
  ...
# Subtest: H1 · el supuesto no es «a su ritmo»
    # Subtest: «Si gasto 20 al día, ¿cuándo se me acaba lo de la Chase?»
    ok 1 - «Si gasto 20 al día, ¿cuándo se me acaba lo de la Chase?»
      ---
      duration_ms: 0.204488
      type: 'test'
      ...
    # Subtest: «Si hubiera ahorrado más, ¿cuándo se me acabaría lo de la Chase?»
    ok 2 - «Si hubiera ahorrado más, ¿cuándo se me acabaría lo de la Chase?»
      ---
      duration_ms: 0.053959
      type: 'test'
      ...
    # Subtest: «What if I spend less, when will my Chase money run out?»
    ok 3 - «What if I spend less, when will my Chase money run out?»
      ---
      duration_ms: 0.047298
      type: 'test'
      ...
    1..3
ok 12 - H1 · el supuesto no es «a su ritmo»
  ---
  duration_ms: 0.37303
  type: 'suite'
  ...
# Subtest: H1 · la entrada
    # Subtest: sin hoy, el módulo no lee el reloj: lanza
    ok 1 - sin hoy, el módulo no lee el reloj: lanza
      ---
      duration_ms: 0.392747
      type: 'test'
      ...
    1..1
ok 13 - H1 · la entrada
  ---
  duration_ms: 1.014897
  type: 'suite'
  ...
1..13
# tests 72
# suites 13
# pass 64
# fail 0
# cancelled 0
# skipped 8
# todo 0
# duration_ms 422.189384
```

## Salida completa junto a `duet/derivadas/` v2 (copia de trabajo aparte, no subida)

```
TAP version 13
# Subtest: formas dictadas · con y sin signos
    # Subtest: «¿Cuándo se me acaba el dinero de la Chase?»
    ok 1 - «¿Cuándo se me acaba el dinero de la Chase?»
      ---
      duration_ms: 11.648089
      type: 'test'
      ...
    # Subtest: «Cuándo se me acaba el dinero de la Chase»
    ok 2 - «Cuándo se me acaba el dinero de la Chase»
      ---
      duration_ms: 1.662967
      type: 'test'
      ...
    # Subtest: «¿Para cuánto tiempo me alcanza lo de Banpro?»
    ok 3 - «¿Para cuánto tiempo me alcanza lo de Banpro?»
      ---
      duration_ms: 0.789503
      type: 'test'
      ...
    # Subtest: «Para cuánto tiempo me alcanza lo de Banpro»
    ok 4 - «Para cuánto tiempo me alcanza lo de Banpro»
      ---
      duration_ms: 0.652263
      type: 'test'
      ...
    # Subtest: «¿Hasta cuándo me alcanza el sueldo?»
    ok 5 - «¿Hasta cuándo me alcanza el sueldo?»
      ---
      duration_ms: 3.359473
      type: 'test'
      ...
    # Subtest: «Hasta cuándo me alcanza el sueldo»
    ok 6 - «Hasta cuándo me alcanza el sueldo»
      ---
      duration_ms: 5.953815
      type: 'test'
      ...
    # Subtest: «How long will the money in my Chase account last?»
    ok 7 - «How long will the money in my Chase account last?»
      ---
      duration_ms: 0.694661
      type: 'test'
      ...
    # Subtest: «How long will the money in my Chase account last»
    ok 8 - «How long will the money in my Chase account last»
      ---
      duration_ms: 0.45481
      type: 'test'
      ...
    # Subtest: «When will my Banpro money run out?»
    ok 9 - «When will my Banpro money run out?»
      ---
      duration_ms: 0.670683
      type: 'test'
      ...
    # Subtest: «When will my Banpro money run out»
    ok 10 - «When will my Banpro money run out»
      ---
      duration_ms: 0.911731
      type: 'test'
      ...
    # Subtest: «¿Cuántos días me dura lo de Banpro?»
    ok 11 - «¿Cuántos días me dura lo de Banpro?»
      ---
      duration_ms: 0.607038
      type: 'test'
      ...
    # Subtest: «Cuántos días me dura lo de Banpro»
    ok 12 - «Cuántos días me dura lo de Banpro»
      ---
      duration_ms: 0.411941
      type: 'test'
      ...
    # Subtest: «¿Cuándo me quedo sin plata en la Chase?»
    ok 13 - «¿Cuándo me quedo sin plata en la Chase?»
      ---
      duration_ms: 0.573369
      type: 'test'
      ...
    # Subtest: «Cuándo me quedo sin plata en la Chase»
    ok 14 - «Cuándo me quedo sin plata en la Chase»
      ---
      duration_ms: 0.403936
      type: 'test'
      ...
    # Subtest: «How many days will my Chase money last?»
    ok 15 - «How many days will my Chase money last?»
      ---
      duration_ms: 0.83133
      type: 'test'
      ...
    # Subtest: «How many days will my Chase money last»
    ok 16 - «How many days will my Chase money last»
      ---
      duration_ms: 0.432257
      type: 'test'
      ...
    # Subtest: «When do I run out of money in Chase?»
    ok 17 - «When do I run out of money in Chase?»
      ---
      duration_ms: 0.326669
      type: 'test'
      ...
    # Subtest: «When do I run out of money in Chase»
    ok 18 - «When do I run out of money in Chase»
      ---
      duration_ms: 0.294406
      type: 'test'
      ...
    # Subtest: «¿Hasta cuándo me alcanza la plata de BDF?»
    ok 19 - «¿Hasta cuándo me alcanza la plata de BDF?»
      ---
      duration_ms: 0.464573
      type: 'test'
      ...
    # Subtest: «Hasta cuándo me alcanza la plata de BDF»
    ok 20 - «Hasta cuándo me alcanza la plata de BDF»
      ---
      duration_ms: 0.304671
      type: 'test'
      ...
    1..20
ok 1 - formas dictadas · con y sin signos
  ---
  duration_ms: 32.680901
  type: 'suite'
  ...
# Subtest: frontera · la D4 sale del horizonte nombrando a la D4
    # Subtest: «¿Cuánto tendré en la Chase en marzo?»
    ok 1 - «¿Cuánto tendré en la Chase en marzo?»
      ---
      duration_ms: 8.320608
      type: 'test'
      ...
    # Subtest: «Cuánto tendré en la Chase en marzo»
    ok 2 - «Cuánto tendré en la Chase en marzo»
      ---
      duration_ms: 1.251343
      type: 'test'
      ...
    # Subtest: «A este ritmo, ¿cuánto me queda en la Chase para fin de mes?»
    ok 3 - «A este ritmo, ¿cuánto me queda en la Chase para fin de mes?»
      ---
      duration_ms: 0.23495
      type: 'test'
      ...
    # Subtest: «A este ritmo, cuánto me queda en la Chase para fin de mes»
    ok 4 - «A este ritmo, cuánto me queda en la Chase para fin de mes»
      ---
      duration_ms: 0.116298
      type: 'test'
      ...
    # Subtest: «How much will I have in my Chase account by March?»
    ok 5 - «How much will I have in my Chase account by March?»
      ---
      duration_ms: 0.156158
      type: 'test'
      ...
    # Subtest: «How much will I have in my Chase account by March»
    ok 6 - «How much will I have in my Chase account by March»
      ---
      duration_ms: 0.072924
      type: 'test'
      ...
    # Subtest: «At this rate, how much will I spend on food in a year?»
    ok 7 - «At this rate, how much will I spend on food in a year?»
      ---
      duration_ms: 0.065591
      type: 'test'
      ...
    # Subtest: «At this rate, how much will I spend on food in a year»
    ok 8 - «At this rate, how much will I spend on food in a year»
      ---
      duration_ms: 0.098817
      type: 'test'
      ...
    # Subtest: sin la marca del fin: «¿Cuánto gasto en café por semana?»
    ok 9 - sin la marca del fin: «¿Cuánto gasto en café por semana?»
      ---
      duration_ms: 0.370665
      type: 'test'
      ...
    # Subtest: sin la marca del fin: «Cuánto gasto en café por semana»
    ok 10 - sin la marca del fin: «Cuánto gasto en café por semana»
      ---
      duration_ms: 0.288291
      type: 'test'
      ...
    1..10
ok 2 - frontera · la D4 sale del horizonte nombrando a la D4
  ---
  duration_ms: 12.024484
  type: 'suite'
  ...
# Subtest: frontera · el horizonte con «a este ritmo» se queda en el horizonte
    # Subtest: «A este ritmo, ¿cuándo se me acaba lo de la Chase?»
    ok 1 - «A este ritmo, ¿cuándo se me acaba lo de la Chase?»
      ---
      duration_ms: 2.934029
      type: 'test'
      ...
    # Subtest: «A este ritmo, cuándo se me acaba lo de la Chase»
    ok 2 - «A este ritmo, cuándo se me acaba lo de la Chase»
      ---
      duration_ms: 0.747819
      type: 'test'
      ...
    # Subtest: «Si sigo así, ¿hasta cuándo me alcanza lo de Banpro?»
    ok 3 - «Si sigo así, ¿hasta cuándo me alcanza lo de Banpro?»
      ---
      duration_ms: 0.576512
      type: 'test'
      ...
    # Subtest: «Si sigo así, hasta cuándo me alcanza lo de Banpro»
    ok 4 - «Si sigo así, hasta cuándo me alcanza lo de Banpro»
      ---
      duration_ms: 0.679917
      type: 'test'
      ...
    # Subtest: «At this rate, when will my Chase money run out?»
    ok 5 - «At this rate, when will my Chase money run out?»
      ---
      duration_ms: 0.763564
      type: 'test'
      ...
    # Subtest: «At this rate, when will my Chase money run out»
    ok 6 - «At this rate, when will my Chase money run out»
      ---
      duration_ms: 0.620409
      type: 'test'
      ...
    1..6
ok 3 - frontera · el horizonte con «a este ritmo» se queda en el horizonte
  ---
  duration_ms: 6.571359
  type: 'suite'
  ...
# Subtest: frontera · en las derivadas, las frases de horizonte no salen calculadas
    # Subtest: «¿Cuándo se me acaba el dinero de la Chase?»
    ok 1 - «¿Cuándo se me acaba el dinero de la Chase?»
      ---
      duration_ms: 63.957726
      type: 'test'
      ...
    # Subtest: «¿Para cuánto tiempo me alcanza lo de Banpro?»
    ok 2 - «¿Para cuánto tiempo me alcanza lo de Banpro?»
      ---
      duration_ms: 1.051534
      type: 'test'
      ...
    # Subtest: «¿Hasta cuándo me alcanza el sueldo?»
    ok 3 - «¿Hasta cuándo me alcanza el sueldo?»
      ---
      duration_ms: 0.356346
      type: 'test'
      ...
    # Subtest: «How long will the money in my Chase account last?»
    ok 4 - «How long will the money in my Chase account last?»
      ---
      duration_ms: 0.409872
      type: 'test'
      ...
    # Subtest: «When will my Banpro money run out?»
    ok 5 - «When will my Banpro money run out?»
      ---
      duration_ms: 0.346154
      type: 'test'
      ...
    # Subtest: solape: «A este ritmo, ¿cuándo se me acaba lo de la Chase?» no sale calculado en las derivadas
    ok 6 - solape: «A este ritmo, ¿cuándo se me acaba lo de la Chase?» no sale calculado en las derivadas
      ---
      duration_ms: 8.171358
      type: 'test'
      ...
    1..6
ok 4 - frontera · en las derivadas, las frases de horizonte no salen calculadas
  ---
  duration_ms: 74.507762
  type: 'suite'
  ...
# Subtest: frontera · en las derivadas, las frases de la D4 entran en su forma
    # Subtest: «A este ritmo, ¿cuánto gastaré en comida en un año?»
    ok 1 - «A este ritmo, ¿cuánto gastaré en comida en un año?»
      ---
      duration_ms: 2.494674
      type: 'test'
      ...
    # Subtest: «At this rate, how much will I spend on food in a year?»
    ok 2 - «At this rate, how much will I spend on food in a year?»
      ---
      duration_ms: 0.855677
      type: 'test'
      ...
    1..2
ok 5 - frontera · en las derivadas, las frases de la D4 entran en su forma
  ---
  duration_ms: 3.455371
  type: 'suite'
  ...
# Subtest: H1 · el horizonte con su fecha exacta
    # Subtest: Chase: saldo 1,450, neto 900 en 30 días, 30 al día, 48 días, 2027-02-05
    ok 1 - Chase: saldo 1,450, neto 900 en 30 días, 30 al día, 48 días, 2027-02-05
      ---
      duration_ms: 13.857655
      type: 'test'
      ...
    # Subtest: Banpro (NIO): saldo 10,350, neto 6,000, 200 al día, 51.75 → 51 días, 2027-02-08; la deuda no entra
    ok 2 - Banpro (NIO): saldo 10,350, neto 6,000, 200 al día, 51.75 → 51 días, 2027-02-08; la deuda no entra
      ---
      duration_ms: 2.691844
      type: 'test'
      ...
    # Subtest: BDF: la remesa recibida suma; saldo 540, 2 al día, 270 días, 2027-09-15
    ok 3 - BDF: la remesa recibida suma; saldo 540, 2 al día, 270 días, 2027-09-15
      ---
      duration_ms: 1.629159
      type: 'test'
      ...
    # Subtest: Avanz con la tasa NIO→USD 0.027: saldo 850.05, neto 149.95, 5.00 al día, 170.07 → 170 días, 2027-06-07
    ok 4 - Avanz con la tasa NIO→USD 0.027: saldo 850.05, neto 149.95, 5.00 al día, 170.07 → 170 días, 2027-06-07
      ---
      duration_ms: 1.130634
      type: 'test'
      ...
    # Subtest: ventana que coincide con un mes completo (hoy = 2026-11-30): el ritmo diario igual va por días
    ok 5 - ventana que coincide con un mes completo (hoy = 2026-11-30): el ritmo diario igual va por días
      ---
      duration_ms: 0.854131
      type: 'test'
      ...
    # Subtest: Mini: el saldo no cubre ni un día de ritmo → 0 días, la fecha es hoy
    ok 6 - Mini: el saldo no cubre ni un día de ritmo → 0 días, la fecha es hoy
      ---
      duration_ms: 1.02795
      type: 'test'
      ...
    # Subtest: el libro de entrada no se modifica
    ok 7 - el libro de entrada no se modifica
      ---
      duration_ms: 1.667069
      type: 'test'
      ...
    1..7
ok 6 - H1 · el horizonte con su fecha exacta
  ---
  duration_ms: 23.809527
  type: 'suite'
  ...
# Subtest: H1 · el ritmo que no es de salida: sin fecha
    # Subtest: Ahorro BAC: solo entra (mover de entrada 300) → no se acaba, gana 10 al día, sin fecha
    ok 1 - Ahorro BAC: solo entra (mover de entrada 300) → no se acaba, gana 10 al día, sin fecha
      ---
      duration_ms: 2.136575
      type: 'test'
      ...
    # Subtest: Neutra: entra lo mismo que sale → ritmo 0, no se acaba, sin fecha
    ok 2 - Neutra: entra lo mismo que sale → ritmo 0, no se acaba, sin fecha
      ---
      duration_ms: 1.62407
      type: 'test'
      ...
    1..2
ok 7 - H1 · el ritmo que no es de salida: sin fecha
  ---
  duration_ms: 4.109534
  type: 'suite'
  ...
# Subtest: H1 · el saldo ya en cero o debajo: se declara, sin proyectar
    # Subtest: Lafise: saldo 0.00
    ok 1 - Lafise: saldo 0.00
      ---
      duration_ms: 1.020913
      type: 'test'
      ...
    # Subtest: Efectivo: saldo −30.00, con movimiento en la ventana, sin proyectar
    ok 2 - Efectivo: saldo −30.00, con movimiento en la ventana, sin proyectar
      ---
      duration_ms: 0.940935
      type: 'test'
      ...
    1..2
ok 8 - H1 · el saldo ya en cero o debajo: se declara, sin proyectar
  ---
  duration_ms: 2.063776
  type: 'suite'
  ...
# Subtest: H1 · faltas
    # Subtest: la cuenta ausente: Citi → falta la cuenta
    ok 1 - la cuenta ausente: Citi → falta la cuenta
      ---
      duration_ms: 0.645007
      type: 'test'
      ...
    # Subtest: la ventana sin movimiento: Ficohsa → falta el ritmo, sin otra ventana
    ok 2 - la ventana sin movimiento: Ficohsa → falta el ritmo, sin otra ventana
      ---
      duration_ms: 5.185597
      type: 'test'
      ...
    # Subtest: la moneda mezclada sin tasa: Avanz → falta la tasa NIO→USD
    ok 3 - la moneda mezclada sin tasa: Avanz → falta la tasa NIO→USD
      ---
      duration_ms: 0.520171
      type: 'test'
      ...
    # Subtest: la tasa dada al revés (USD→NIO) no se invierte: Avanz → falta la tasa NIO→USD
    ok 4 - la tasa dada al revés (USD→NIO) no se invierte: Avanz → falta la tasa NIO→USD
      ---
      duration_ms: 0.41974
      type: 'test'
      ...
    # Subtest: la moneda pedida sin tasa: Chase en córdobas → falta la tasa USD→NIO
    ok 5 - la moneda pedida sin tasa: Chase en córdobas → falta la tasa USD→NIO
      ---
      duration_ms: 0.490474
      type: 'test'
      ...
    # Subtest: la cuenta que casa con dos: «BAC» → falta la cuenta, con las dos nombradas
    ok 6 - la cuenta que casa con dos: «BAC» → falta la cuenta, con las dos nombradas
      ---
      duration_ms: 0.306376
      type: 'test'
      ...
    # Subtest: un tipo sin signo dicho por la casa: Tienda (venta) → falta el signo
    ok 7 - un tipo sin signo dicho por la casa: Tienda (venta) → falta el signo
      ---
      duration_ms: 0.60238
      type: 'test'
      ...
    1..7
ok 9 - H1 · faltas
  ---
  duration_ms: 8.36205
  type: 'suite'
  ...
# Subtest: H1 · la cuenta no nombrada («el sueldo»)
    # Subtest: libro con 12 cuentas de dinero → falta la cuenta, con las 12 nombradas
    ok 1 - libro con 12 cuentas de dinero → falta la cuenta, con las 12 nombradas
      ---
      duration_ms: 2.005322
      type: 'test'
      ...
    # Subtest: en inglés: «When will my money run out?» → falta la cuenta
    ok 2 - en inglés: «When will my money run out?» → falta la cuenta
      ---
      duration_ms: 0.976008
      type: 'test'
      ...
    # Subtest: libro con una sola cuenta de dinero → se toma esa, declarado
    ok 3 - libro con una sola cuenta de dinero → se toma esa, declarado
      ---
      duration_ms: 0.303104
      type: 'test'
      ...
    1..3
ok 10 - H1 · la cuenta no nombrada («el sueldo»)
  ---
  duration_ms: 3.385343
  type: 'suite'
  ...
# Subtest: H1 · la tarjeta se declara fuera
    # Subtest: «¿Cuándo se me acaba lo de la Visa?» (por la palabra)
    ok 1 - «¿Cuándo se me acaba lo de la Visa?» (por la palabra)
      ---
      duration_ms: 0.139509
      type: 'test'
      ...
    # Subtest: «When will my credit card run out?» (por la palabra, en inglés)
    ok 2 - «When will my credit card run out?» (por la palabra, en inglés)
      ---
      duration_ms: 0.052559
      type: 'test'
      ...
    # Subtest: «¿Cuándo se me acaba lo de Siman?» (por sus líneas (todas de tarjeta))
    ok 3 - «¿Cuándo se me acaba lo de Siman?» (por sus líneas (todas de tarjeta))
      ---
      duration_ms: 0.391256
      type: 'test'
      ...
    1..3
ok 11 - H1 · la tarjeta se declara fuera
  ---
  duration_ms: 0.661495
  type: 'suite'
  ...
# Subtest: H1 · el supuesto no es «a su ritmo»
    # Subtest: «Si gasto 20 al día, ¿cuándo se me acaba lo de la Chase?»
    ok 1 - «Si gasto 20 al día, ¿cuándo se me acaba lo de la Chase?»
      ---
      duration_ms: 0.118388
      type: 'test'
      ...
    # Subtest: «Si hubiera ahorrado más, ¿cuándo se me acabaría lo de la Chase?»
    ok 2 - «Si hubiera ahorrado más, ¿cuándo se me acabaría lo de la Chase?»
      ---
      duration_ms: 0.043217
      type: 'test'
      ...
    # Subtest: «What if I spend less, when will my Chase money run out?»
    ok 3 - «What if I spend less, when will my Chase money run out?»
      ---
      duration_ms: 0.03961
      type: 'test'
      ...
    1..3
ok 12 - H1 · el supuesto no es «a su ritmo»
  ---
  duration_ms: 0.259346
  type: 'suite'
  ...
# Subtest: H1 · la entrada
    # Subtest: sin hoy, el módulo no lee el reloj: lanza
    ok 1 - sin hoy, el módulo no lee el reloj: lanza
      ---
      duration_ms: 0.270205
      type: 'test'
      ...
    1..1
ok 13 - H1 · la entrada
  ---
  duration_ms: 0.306048
  type: 'suite'
  ...
1..13
# tests 72
# suites 13
# pass 72
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 474.563119
```
