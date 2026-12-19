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

## La ley de signos (con el toque de la casa del 19 dic)

La nota del encargo traía una tabla plana; la casa la falló el 19 dic y la corrigió por dirección. Esta es la ley entera que el módulo aplica hoy:

| Tipo de línea | Signo sobre el saldo | Ley |
|---|---|---|
| `ingreso` | suma | nota del encargo |
| `ahorro` | suma | nota del encargo |
| `venta` | **suma** (en el saldo y en el ritmo) | ley 1 del toque: vender es dinero que entra |
| `gasto` | resta | nota del encargo |
| `abono` | resta | nota del encargo |
| `préstamo` | **por dirección**: recibido suma, dado resta; sin dirección, falta `signo` | ley 1 del toque |
| `remesa` | **por dirección**: recibida suma, enviada resta; sin dirección, falta `signo` | ley 2 del toque (corrige el «remesa resta» de la nota) |
| `remesa_recibida` / `remesa_enviada` | suma / resta (la dirección va en el tipo) | ley 2 del toque |
| `mover` / `transferencia` con `hacia` | resta en la cuenta de origen (`cuenta`), suma en la de destino (`hacia`) | ley 5 del toque |
| `mover` / `transferencia` sin `hacia` | por la marca de dirección de la línea; sin marca, falta `signo` | ley 5 del toque |
| `deuda`, `compra_credito` | no entran (se declara cuántas quedaron fuera) | nota del encargo: no son saldo de una cuenta de dinero |
| cualquier otro tipo | sin signo: falta `signo` | la casa no lo ha dicho |

`transferencia` se lee como `mover` (es el nombre de esa acción en los contratos): juicio mío, declarado.

### Las palabras de dirección

Se leen en el texto de la propia línea (su tipo y su nota), en minúsculas y sin tildes, como palabras enteras. Si la línea trae palabras de las dos direcciones, no hay dirección y falta el signo.

| | Entra (suma) | Sale (resta) |
|---|---|---|
| Préstamo, español | «me prestaron», «nos prestaron», «me prestó», «nos prestó», «recibí un/el préstamo», «préstamo recibido», «pedí prestado» | «presté» (y «le/les presté»), «préstamo dado», «di un/el préstamo», «di prestado» |
| Préstamo, inglés | «I borrowed», «we borrowed», «a loan I took», «loan I took», «I took (out) a loan», «took out a loan», «loan received» | «I lent», «we lent», «lent to», «I loaned», «loaned to», «loan given», «gave a loan» |
| Remesa, español | «recibida», «recibido», «recibí», «me/nos enviaron», «me/nos mandaron», «me envió», «me mandó», «me llegó» | «enviada», «enviado», «envié», «enviamos», «mandada», «mandado», «mandé», «mandamos» |
| Remesa, inglés | «received», «sent me», «sent us», «I got», «we got», «incoming» | «I sent», «we sent», «sent to», «outgoing» |
| Mover sin `hacia`, español | «entrada», «recibí», «me pasaron», «llegó de», «entró de» | «salida», «envié», «mandé», «pasé a», «moví a», «transferí a» |
| Mover sin `hacia`, inglés | «received», «moved in», «transfer in», «incoming» | «I sent», «sent to», «moved to», «transfer out», «outgoing» |

Las palabras de la casa están todas («me prestaron», «recibí un préstamo», «I borrowed», «a loan I took», «presté», «le presté a», «I lent»); las demás son mías, del mismo sentido, y quedan a la revisión. «Sent» suelto no está en ninguna lista: «my sister sent me» es entrada y «I sent» es salida.

### La falta «signo» con la ley citada

Una línea de préstamo, remesa o mover sin dirección sale así: «La cuenta X trae N línea(s) de tipo préstamo sin palabra de dirección: la dirección no se adivina (ley de la casa, 19 dic: el préstamo, la remesa y el mover firman por dirección leída de la propia línea; el mover, por su campo «hacia» o por una marca de dirección).» Un tipo que la casa no ha dicho sale con la frase de antes.

### Dónde difiere de los módulos hermanos

- La remesa sin dirección: en `duet/comparaciones/` no tiene signo y no se nombra; aquí falta `signo`, nombrada.
- El préstamo: en comparaciones no tiene signo; aquí firma por dirección.
- El campo `hacia` es de esta forma: la línea plana de los hermanos tiene un solo campo `cuenta`. Va como el «de/a» de la acción mover en la app.

El libro no trae saldo de apertura: se supone que cada cuenta empezó en cero (como en comparaciones), y se declara en cada resultado.

## La ventana y su disciplina de división

- **Ventana:** los 30 días corridos que terminan hoy, los dos extremos dentro: de hoy − 29 a hoy. Con hoy = 2026-12-19, del 2026-11-20 al 2026-12-19. La línea de hoy entra; la de mañana no entra en nada. Se declara en cada resultado.
- **Ley del ritmo, copiada de `duet/derivadas/ritmo.ts`** (`DIAS_UNIDAD`, `mesesCompletos`, sin cambios): con ventana de meses completos, el ritmo mensual es el total ÷ meses y el anual el mensual × 12; toda otra ventana o unidad va por la fórmula de días (mes = 365/12, año = 365).
- **Esta forma entrega un ritmo por día**, así que va siempre por la fórmula de días: **ritmo diario = neto ÷ 30**. La ventana puede coincidir con un mes completo (hoy = día 30 de un mes de 30 días, p. ej. 2026-11-30 → del 2026-11-01 al 2026-11-30): aun así el diario es neto ÷ 30, porque la división por meses solo da ritmos mensuales y anuales. Ese caso se declara aparte y tiene su prueba.

## El redondeo

- Saldo, entradas, salidas, neto y ritmo diario: a dos decimales.
- **Días que alcanza = la parte entera de saldo ÷ ritmo diario**: los días completos que el saldo cubre. La cuenta usa el ritmo diario sin redondear (saldo × 30 ÷ neto), como el toque 2 de las derivadas usa el mensual sin redondear. El cociente exacto va aparte en `diasExactos`, a dos decimales.
- **Fecha = hoy + esos días**: el último día que el saldo cubre entero a este ritmo; al día siguiente ya no alcanza un día de ritmo. Si el saldo no cubre ni un día, los días son 0 y la fecha es hoy, declarado.

**Ley 3 del toque (casa, 19 dic):** hacia abajo. 48.33 días son 48: redondear hacia arriba prometería un día que el dinero no cubre.

## Los juicios de la entrega, con su razón y sus pruebas (los puntos 2, 4 y 6 quedaron fallados como ley el 19 dic)

1. **La tarjeta se declara fuera** (`no_reconocida`, razón `tarjeta`). Una tarjeta trae deuda y compras a crédito, que la nota dice que no son saldo de una cuenta de dinero. No hay saldo que se acabe, y «cuándo se me acaba la tarjeta» sería el crédito disponible, que el libro no trae (no hay límite). No la mando a las derivadas porque ninguna forma de las derivadas responde «cuándo» sobre una tarjeta. Es tarjeta si la frase dice tarjeta/card/visa/mastercard/amex/crédito, si el nombre de la cuenta lo dice, o si todas las líneas propias de la cuenta son `deuda`, `compra_credito` o `abono`. Pruebas: Visa (por la palabra), «credit card» (en inglés), Siman (por sus líneas).
2. **La cuenta no nombrada** (ley 4 del toque: se pregunta la cuenta; la resolución del libro de una sola cuenta queda en pie) («el sueldo», «my money»): si el libro trae **una sola** cuenta de dinero, se toma esa y se declara; si trae más, **falta la cuenta**, con las cuentas de dinero nombradas. No sumo todas las cuentas: «el sueldo» no es una cuenta, y sumar cuentas mezcla dinero que la persona quizá no quiso juntar (ahorros, efectivo, cuentas en otra moneda que pedirían tasas). Preguntar no inventa nada. Pruebas: libro de 12 cuentas → falta (es y en); libro de una cuenta → Banpro, declarado.
3. **La ventana sin movimiento no cae a otra ventana.** Falta el ritmo. «A su ritmo» con 30 días es la ventana de la casa; una ventana mayor cambiaría la pregunta sin que la persona lo vea. Si la casa quiere la caída, que diga a cuál ventana y con qué declaración. Prueba: Ficohsa. Cuenta como movimiento solo una línea con signo; las de deuda no.
4. **El redondeo de los días** hacia abajo: ley 3 del toque.
5. **El supuesto sale**: con «si gasto 20 al día…» o «what if I spend less…» la pregunta ya no es «a su ritmo». «Would» solo, sin «if», no cuenta como supuesto. Tres pruebas.
6. **Un tipo sin signo dicho** da `signo` como faltante, no un signo mío. Con el toque, la venta suma y el préstamo firma por dirección (ley 1): la prueba de Tienda movió su expectativa, marcada.
7. **La cuenta se busca por palabras enteras** en el nombre de la cuenta, sin mayúsculas, sin tildes y sin palabras genéricas («cuenta», «banco», «account», «bank»). Si casa con varias cuentas, gana la que casa con más palabras de la frase («Ahorro BAC» contra «BAC Credomatic»); si empatan, falta la cuenta con las dos nombradas. Prueba: «lo del BAC».
8. **La moneda**: la que pide la frase («en córdobas»); si no, la única de la cuenta; si hay varias, la de más líneas. Las otras necesitan su tasa dada, nunca invertida ni encadenada. «Pesos» no se convierte por sí solo (la copia de `codigoMoneda` lo deja como PESOS).

## La frontera con la D4

- **La marca que manda** es la pregunta por el fin del saldo: «cuándo se acaba/termina/agota», «cuándo me quedo sin», «para cuánto (tiempo) alcanza/dura», «hasta cuándo alcanza/dura», «cuántos días me dura», «how long will … last», «how many days will … last», «when will/does … run out», «when do I run out». Sin ella, la frase no es de este módulo, traiga lo que traiga.
- **En este módulo**, una frase de la D4 («¿Cuánto tendré en la Chase en marzo?», «A este ritmo, ¿cuánto me queda…?», «How much will I have… by March?», «At this rate, how much will I spend…?») sale `no_reconocida`, razón `proyeccion_d4`, nombrando a la D4. Una frase de horizonte que además trae «a este ritmo» o «si sigo así» **se queda aquí**: la marca del fin manda. 8 + 2 + 6 pruebas.
- **En las derivadas** (medido en una copia de trabajo aparte, ver abajo): las cinco frases dictadas salen `no_reconocida` (sin forma). Las frases de la D4 entran en su forma proyección.
- **Solape encontrado, para el asiento:** las derivadas **sí toman** las frases de horizonte que traen «a este ritmo» o «si sigo así», por esa marca. «A este ritmo, ¿cuándo se me acaba lo de la Chase?», «At this rate, when will my Chase money run out?» y «Si sigo así, ¿hasta cuándo me alcanza lo de Banpro?» salen de las derivadas como `falta_dato`, forma proyección, faltantes `gasto, horizonte`. No calculan una cifra falsa, pero piden un horizonte que la frase no trae. Es el mismo caso que la C4 contra «cuánto más». **Fallado por la casa el 19 dic para el asiento:** el horizonte se consulta antes que las derivadas cuando la frase trae la marca del fin del saldo, y la marca «a este ritmo» de las derivadas manda cuando la del horizonte no aparece. No toqué las derivadas.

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
| Tienda (USD) | una venta | **[TOQUE, expectativa movida]** antes falta `signo`; ahora la venta suma: saldo 500.00, no se acaba |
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

## El toque de signos (ley de la casa del 19 dic)

Sobre la misma rama, marcado: commit 5f35435, con su pronóstico en `PRONOSTICO-toque.md`, registrado antes de correr.

- La venta entra sumando, en el saldo y en el ritmo.
- El préstamo, la remesa y el mover firman por dirección, con las palabras declaradas arriba; sin dirección, falta `signo` con la ley citada.
- Libro aparte, `libro-toque.ts`, para no mover las cuentas del libro principal (la falta «cuenta» de «el sueldo» cuenta 12 cuentas allí).
- 13 pruebas nuevas en `toque.test.ts`: la venta en el saldo y en el ritmo (Puesto, dos pruebas); el préstamo recibido (Kora, Lumo), el dado (Nexa, Orba) y el sin dirección (Pira); la remesa enviada (Quen por la nota, Wira por el tipo), la recibida (Rilo) y la sin dirección (Sumo); el mover sin «hacia» con marca (Vela) y sin marca (Tavo).
- **Expectativas movidas: 1**, la de Tienda, porque la ley 1 pone la venta en la tabla: antes falta `signo`, ahora suma (saldo 500.00, no se acaba). Va marcada en la prueba y aquí. Las otras 71 pruebas de la entrega no movieron nada; la remesa de Chase lleva la nota «remesa enviada» y sigue restando.

| Cuenta | Caso | Saldo | Al día | Días | Fecha |
|---|---|---|---|---|---|
| Puesto | venta suma | 550.00 | 15.00 | 36.67 → 36 | 2027-01-24 |
| Kora | préstamo recibido «me prestaron» | 600.00 | 10.00 | 60 | 2027-02-17 |
| Lumo | préstamo recibido «a loan I took» | 500.00 | 8.33 | 60 | 2027-02-17 |
| Nexa | préstamo dado «le presté a» | 700.00 | 10.00 | 70 | 2027-02-27 |
| Orba | préstamo dado «I lent» | 400.00 | 3.33 | 120 | 2027-04-18 |
| Quen | remesa enviada «mandé» | 600.00 | 10.00 | 60 | 2027-02-17 |
| Wira | remesa enviada (tipo) | 300.00 | 3.33 | 90 | 2027-03-19 |
| Rilo | remesa recibida «received» | 600.00 | 6.67 | 90 | 2027-03-19 |
| Vela | mover sin «hacia», «salida» | 300.00 | 6.67 | 45 | 2027-02-02 |
| Pira, Sumo, Tavo | préstamo, remesa, mover sin dirección | falta `signo`, con la ley citada | | | |

## Huecos que quedan para Oscar

1. Las palabras de dirección que añadí a las de la casa (tabla de arriba): quedan a la revisión.
2. `transferencia` leída como `mover`.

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

### El toque

| | Pronóstico (`PRONOSTICO-toque.md`, commit 5f35435) | Medido |
|---|---|---|
| En la rama | 85 pruebas: 77 pasan, 8 saltan, 0 fallan | **85: 77 pasan, 8 saltan, 0 fallan** |
| Junto a `duet/derivadas/` v2 | 85 de 85 | **85 de 85** |
| Las cifras del toque y las tres faltas | las de la tabla | todas exactas |
| Expectativas movidas | 1 (Tienda) | 1 (Tienda) |

Ningún arreglo después de correr el toque: el código es el del commit de su pronóstico. Compilado otra vez con TypeScript 5 estricto en la copia aparte, sin errores.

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
| `libro-toque.ts` | el libro del toque de signos, sintético |
| `horizonte.test.ts` | 28 pruebas de la forma (una con su expectativa movida por el toque, marcada) |
| `formas.test.ts` | 20 pruebas: 10 formas dictadas, con y sin signos |
| `frontera.test.ts` | 24 pruebas de la frontera con la D4 (8 saltan sin las derivadas) |
| `toque.test.ts` | 13 pruebas del toque de signos |
| `PRONOSTICO.md` | el pronóstico de la entrega, registrado antes de correr |
| `PRONOSTICO-toque.md` | el pronóstico del toque, registrado antes de correr |
| `LEEME.md` | este archivo |

## Salida completa de las pruebas en esta rama, con el toque (sin `duet/derivadas/`)

```
TAP version 13
# Subtest: formas dictadas · con y sin signos
    # Subtest: «¿Cuándo se me acaba el dinero de la Chase?»
    ok 1 - «¿Cuándo se me acaba el dinero de la Chase?»
      ---
      duration_ms: 14.117836
      type: 'test'
      ...
    # Subtest: «Cuándo se me acaba el dinero de la Chase»
    ok 2 - «Cuándo se me acaba el dinero de la Chase»
      ---
      duration_ms: 4.404914
      type: 'test'
      ...
    # Subtest: «¿Para cuánto tiempo me alcanza lo de Banpro?»
    ok 3 - «¿Para cuánto tiempo me alcanza lo de Banpro?»
      ---
      duration_ms: 2.594143
      type: 'test'
      ...
    # Subtest: «Para cuánto tiempo me alcanza lo de Banpro»
    ok 4 - «Para cuánto tiempo me alcanza lo de Banpro»
      ---
      duration_ms: 1.470926
      type: 'test'
      ...
    # Subtest: «¿Hasta cuándo me alcanza el sueldo?»
    ok 5 - «¿Hasta cuándo me alcanza el sueldo?»
      ---
      duration_ms: 3.354419
      type: 'test'
      ...
    # Subtest: «Hasta cuándo me alcanza el sueldo»
    ok 6 - «Hasta cuándo me alcanza el sueldo»
      ---
      duration_ms: 8.306221
      type: 'test'
      ...
    # Subtest: «How long will the money in my Chase account last?»
    ok 7 - «How long will the money in my Chase account last?»
      ---
      duration_ms: 1.635375
      type: 'test'
      ...
    # Subtest: «How long will the money in my Chase account last»
    ok 8 - «How long will the money in my Chase account last»
      ---
      duration_ms: 0.898792
      type: 'test'
      ...
    # Subtest: «When will my Banpro money run out?»
    ok 9 - «When will my Banpro money run out?»
      ---
      duration_ms: 0.716244
      type: 'test'
      ...
    # Subtest: «When will my Banpro money run out»
    ok 10 - «When will my Banpro money run out»
      ---
      duration_ms: 0.787043
      type: 'test'
      ...
    # Subtest: «¿Cuántos días me dura lo de Banpro?»
    ok 11 - «¿Cuántos días me dura lo de Banpro?»
      ---
      duration_ms: 0.581966
      type: 'test'
      ...
    # Subtest: «Cuántos días me dura lo de Banpro»
    ok 12 - «Cuántos días me dura lo de Banpro»
      ---
      duration_ms: 0.419578
      type: 'test'
      ...
    # Subtest: «¿Cuándo me quedo sin plata en la Chase?»
    ok 13 - «¿Cuándo me quedo sin plata en la Chase?»
      ---
      duration_ms: 0.650417
      type: 'test'
      ...
    # Subtest: «Cuándo me quedo sin plata en la Chase»
    ok 14 - «Cuándo me quedo sin plata en la Chase»
      ---
      duration_ms: 0.46444
      type: 'test'
      ...
    # Subtest: «How many days will my Chase money last?»
    ok 15 - «How many days will my Chase money last?»
      ---
      duration_ms: 0.517664
      type: 'test'
      ...
    # Subtest: «How many days will my Chase money last»
    ok 16 - «How many days will my Chase money last»
      ---
      duration_ms: 0.414687
      type: 'test'
      ...
    # Subtest: «When do I run out of money in Chase?»
    ok 17 - «When do I run out of money in Chase?»
      ---
      duration_ms: 0.393081
      type: 'test'
      ...
    # Subtest: «When do I run out of money in Chase»
    ok 18 - «When do I run out of money in Chase»
      ---
      duration_ms: 1.048631
      type: 'test'
      ...
    # Subtest: «¿Hasta cuándo me alcanza la plata de BDF?»
    ok 19 - «¿Hasta cuándo me alcanza la plata de BDF?»
      ---
      duration_ms: 0.568258
      type: 'test'
      ...
    # Subtest: «Hasta cuándo me alcanza la plata de BDF»
    ok 20 - «Hasta cuándo me alcanza la plata de BDF»
      ---
      duration_ms: 0.318156
      type: 'test'
      ...
    1..20
ok 1 - formas dictadas · con y sin signos
  ---
  duration_ms: 45.476725
  type: 'suite'
  ...
# Subtest: frontera · la D4 sale del horizonte nombrando a la D4
    # Subtest: «¿Cuánto tendré en la Chase en marzo?»
    ok 1 - «¿Cuánto tendré en la Chase en marzo?»
      ---
      duration_ms: 11.256574
      type: 'test'
      ...
    # Subtest: «Cuánto tendré en la Chase en marzo»
    ok 2 - «Cuánto tendré en la Chase en marzo»
      ---
      duration_ms: 1.216955
      type: 'test'
      ...
    # Subtest: «A este ritmo, ¿cuánto me queda en la Chase para fin de mes?»
    ok 3 - «A este ritmo, ¿cuánto me queda en la Chase para fin de mes?»
      ---
      duration_ms: 0.243173
      type: 'test'
      ...
    # Subtest: «A este ritmo, cuánto me queda en la Chase para fin de mes»
    ok 4 - «A este ritmo, cuánto me queda en la Chase para fin de mes»
      ---
      duration_ms: 0.100245
      type: 'test'
      ...
    # Subtest: «How much will I have in my Chase account by March?»
    ok 5 - «How much will I have in my Chase account by March?»
      ---
      duration_ms: 0.129849
      type: 'test'
      ...
    # Subtest: «How much will I have in my Chase account by March»
    ok 6 - «How much will I have in my Chase account by March»
      ---
      duration_ms: 0.066893
      type: 'test'
      ...
    # Subtest: «At this rate, how much will I spend on food in a year?»
    ok 7 - «At this rate, how much will I spend on food in a year?»
      ---
      duration_ms: 0.066805
      type: 'test'
      ...
    # Subtest: «At this rate, how much will I spend on food in a year»
    ok 8 - «At this rate, how much will I spend on food in a year»
      ---
      duration_ms: 0.105017
      type: 'test'
      ...
    # Subtest: sin la marca del fin: «¿Cuánto gasto en café por semana?»
    ok 9 - sin la marca del fin: «¿Cuánto gasto en café por semana?»
      ---
      duration_ms: 0.306514
      type: 'test'
      ...
    # Subtest: sin la marca del fin: «Cuánto gasto en café por semana»
    ok 10 - sin la marca del fin: «Cuánto gasto en café por semana»
      ---
      duration_ms: 0.248028
      type: 'test'
      ...
    1..10
ok 2 - frontera · la D4 sale del horizonte nombrando a la D4
  ---
  duration_ms: 14.827379
  type: 'suite'
  ...
# Subtest: frontera · el horizonte con «a este ritmo» se queda en el horizonte
    # Subtest: «A este ritmo, ¿cuándo se me acaba lo de la Chase?»
    ok 1 - «A este ritmo, ¿cuándo se me acaba lo de la Chase?»
      ---
      duration_ms: 4.325849
      type: 'test'
      ...
    # Subtest: «A este ritmo, cuándo se me acaba lo de la Chase»
    ok 2 - «A este ritmo, cuándo se me acaba lo de la Chase»
      ---
      duration_ms: 0.844577
      type: 'test'
      ...
    # Subtest: «Si sigo así, ¿hasta cuándo me alcanza lo de Banpro?»
    ok 3 - «Si sigo así, ¿hasta cuándo me alcanza lo de Banpro?»
      ---
      duration_ms: 0.615025
      type: 'test'
      ...
    # Subtest: «Si sigo así, hasta cuándo me alcanza lo de Banpro»
    ok 4 - «Si sigo así, hasta cuándo me alcanza lo de Banpro»
      ---
      duration_ms: 0.658285
      type: 'test'
      ...
    # Subtest: «At this rate, when will my Chase money run out?»
    ok 5 - «At this rate, when will my Chase money run out?»
      ---
      duration_ms: 0.571119
      type: 'test'
      ...
    # Subtest: «At this rate, when will my Chase money run out»
    ok 6 - «At this rate, when will my Chase money run out»
      ---
      duration_ms: 0.489892
      type: 'test'
      ...
    1..6
ok 3 - frontera · el horizonte con «a este ritmo» se queda en el horizonte
  ---
  duration_ms: 7.68934
  type: 'suite'
  ...
# Subtest: frontera · en las derivadas, las frases de horizonte no salen calculadas
    # Subtest: «¿Cuándo se me acaba el dinero de la Chase?»
    ok 1 - «¿Cuándo se me acaba el dinero de la Chase?» # SKIP duet/derivadas/ no está en esta rama (main no lo trae); corre junto a ella para medir esta mitad
      ---
      duration_ms: 1.407055
      type: 'test'
      ...
    # Subtest: «¿Para cuánto tiempo me alcanza lo de Banpro?»
    ok 2 - «¿Para cuánto tiempo me alcanza lo de Banpro?» # SKIP duet/derivadas/ no está en esta rama (main no lo trae); corre junto a ella para medir esta mitad
      ---
      duration_ms: 0.052718
      type: 'test'
      ...
    # Subtest: «¿Hasta cuándo me alcanza el sueldo?»
    ok 3 - «¿Hasta cuándo me alcanza el sueldo?» # SKIP duet/derivadas/ no está en esta rama (main no lo trae); corre junto a ella para medir esta mitad
      ---
      duration_ms: 0.029514
      type: 'test'
      ...
    # Subtest: «How long will the money in my Chase account last?»
    ok 4 - «How long will the money in my Chase account last?» # SKIP duet/derivadas/ no está en esta rama (main no lo trae); corre junto a ella para medir esta mitad
      ---
      duration_ms: 0.024996
      type: 'test'
      ...
    # Subtest: «When will my Banpro money run out?»
    ok 5 - «When will my Banpro money run out?» # SKIP duet/derivadas/ no está en esta rama (main no lo trae); corre junto a ella para medir esta mitad
      ---
      duration_ms: 0.024114
      type: 'test'
      ...
    # Subtest: solape: «A este ritmo, ¿cuándo se me acaba lo de la Chase?» no sale calculado en las derivadas
    ok 6 - solape: «A este ritmo, ¿cuándo se me acaba lo de la Chase?» no sale calculado en las derivadas # SKIP duet/derivadas/ no está en esta rama (main no lo trae); corre junto a ella para medir esta mitad
      ---
      duration_ms: 0.027217
      type: 'test'
      ...
    1..6
ok 4 - frontera · en las derivadas, las frases de horizonte no salen calculadas
  ---
  duration_ms: 1.785329
  type: 'suite'
  ...
# Subtest: frontera · en las derivadas, las frases de la D4 entran en su forma
    # Subtest: «A este ritmo, ¿cuánto gastaré en comida en un año?»
    ok 1 - «A este ritmo, ¿cuánto gastaré en comida en un año?» # SKIP duet/derivadas/ no está en esta rama (main no lo trae); corre junto a ella para medir esta mitad
      ---
      duration_ms: 0.047324
      type: 'test'
      ...
    # Subtest: «At this rate, how much will I spend on food in a year?»
    ok 2 - «At this rate, how much will I spend on food in a year?» # SKIP duet/derivadas/ no está en esta rama (main no lo trae); corre junto a ella para medir esta mitad
      ---
      duration_ms: 0.03101
      type: 'test'
      ...
    1..2
ok 5 - frontera · en las derivadas, las frases de la D4 entran en su forma
  ---
  duration_ms: 0.12593
  type: 'suite'
  ...
# Subtest: H1 · el horizonte con su fecha exacta
    # Subtest: Chase: saldo 1,450, neto 900 en 30 días, 30 al día, 48 días, 2027-02-05
    ok 1 - Chase: saldo 1,450, neto 900 en 30 días, 30 al día, 48 días, 2027-02-05
      ---
      duration_ms: 12.158101
      type: 'test'
      ...
    # Subtest: Banpro (NIO): saldo 10,350, neto 6,000, 200 al día, 51.75 → 51 días, 2027-02-08; la deuda no entra
    ok 2 - Banpro (NIO): saldo 10,350, neto 6,000, 200 al día, 51.75 → 51 días, 2027-02-08; la deuda no entra
      ---
      duration_ms: 1.87275
      type: 'test'
      ...
    # Subtest: BDF: la remesa recibida suma; saldo 540, 2 al día, 270 días, 2027-09-15
    ok 3 - BDF: la remesa recibida suma; saldo 540, 2 al día, 270 días, 2027-09-15
      ---
      duration_ms: 2.063471
      type: 'test'
      ...
    # Subtest: Avanz con la tasa NIO→USD 0.027: saldo 850.05, neto 149.95, 5.00 al día, 170.07 → 170 días, 2027-06-07
    ok 4 - Avanz con la tasa NIO→USD 0.027: saldo 850.05, neto 149.95, 5.00 al día, 170.07 → 170 días, 2027-06-07
      ---
      duration_ms: 0.953516
      type: 'test'
      ...
    # Subtest: ventana que coincide con un mes completo (hoy = 2026-11-30): el ritmo diario igual va por días
    ok 5 - ventana que coincide con un mes completo (hoy = 2026-11-30): el ritmo diario igual va por días
      ---
      duration_ms: 0.643949
      type: 'test'
      ...
    # Subtest: Mini: el saldo no cubre ni un día de ritmo → 0 días, la fecha es hoy
    ok 6 - Mini: el saldo no cubre ni un día de ritmo → 0 días, la fecha es hoy
      ---
      duration_ms: 0.658114
      type: 'test'
      ...
    # Subtest: el libro de entrada no se modifica
    ok 7 - el libro de entrada no se modifica
      ---
      duration_ms: 1.147113
      type: 'test'
      ...
    1..7
ok 6 - H1 · el horizonte con su fecha exacta
  ---
  duration_ms: 20.598639
  type: 'suite'
  ...
# Subtest: H1 · el ritmo que no es de salida: sin fecha
    # Subtest: Ahorro BAC: solo entra (mover de entrada 300) → no se acaba, gana 10 al día, sin fecha
    ok 1 - Ahorro BAC: solo entra (mover de entrada 300) → no se acaba, gana 10 al día, sin fecha
      ---
      duration_ms: 1.322652
      type: 'test'
      ...
    # Subtest: Neutra: entra lo mismo que sale → ritmo 0, no se acaba, sin fecha
    ok 2 - Neutra: entra lo mismo que sale → ritmo 0, no se acaba, sin fecha
      ---
      duration_ms: 0.880131
      type: 'test'
      ...
    1..2
ok 7 - H1 · el ritmo que no es de salida: sin fecha
  ---
  duration_ms: 2.580725
  type: 'suite'
  ...
# Subtest: H1 · el saldo ya en cero o debajo: se declara, sin proyectar
    # Subtest: Lafise: saldo 0.00
    ok 1 - Lafise: saldo 0.00
      ---
      duration_ms: 0.903051
      type: 'test'
      ...
    # Subtest: Efectivo: saldo −30.00, con movimiento en la ventana, sin proyectar
    ok 2 - Efectivo: saldo −30.00, con movimiento en la ventana, sin proyectar
      ---
      duration_ms: 0.695148
      type: 'test'
      ...
    1..2
ok 8 - H1 · el saldo ya en cero o debajo: se declara, sin proyectar
  ---
  duration_ms: 1.698224
  type: 'suite'
  ...
# Subtest: H1 · faltas
    # Subtest: la cuenta ausente: Citi → falta la cuenta
    ok 1 - la cuenta ausente: Citi → falta la cuenta
      ---
      duration_ms: 0.684001
      type: 'test'
      ...
    # Subtest: la ventana sin movimiento: Ficohsa → falta el ritmo, sin otra ventana
    ok 2 - la ventana sin movimiento: Ficohsa → falta el ritmo, sin otra ventana
      ---
      duration_ms: 0.747142
      type: 'test'
      ...
    # Subtest: la moneda mezclada sin tasa: Avanz → falta la tasa NIO→USD
    ok 3 - la moneda mezclada sin tasa: Avanz → falta la tasa NIO→USD
      ---
      duration_ms: 5.455622
      type: 'test'
      ...
    # Subtest: la tasa dada al revés (USD→NIO) no se invierte: Avanz → falta la tasa NIO→USD
    ok 4 - la tasa dada al revés (USD→NIO) no se invierte: Avanz → falta la tasa NIO→USD
      ---
      duration_ms: 0.516141
      type: 'test'
      ...
    # Subtest: la moneda pedida sin tasa: Chase en córdobas → falta la tasa USD→NIO
    ok 5 - la moneda pedida sin tasa: Chase en córdobas → falta la tasa USD→NIO
      ---
      duration_ms: 0.480098
      type: 'test'
      ...
    # Subtest: la cuenta que casa con dos: «BAC» → falta la cuenta, con las dos nombradas
    ok 6 - la cuenta que casa con dos: «BAC» → falta la cuenta, con las dos nombradas
      ---
      duration_ms: 0.353996
      type: 'test'
      ...
    # Subtest: [TOQUE, expectativa movida por la ley 1] Tienda: la venta suma → saldo 500.00, no se acaba
    ok 7 - [TOQUE, expectativa movida por la ley 1] Tienda: la venta suma → saldo 500.00, no se acaba
      ---
      duration_ms: 0.615341
      type: 'test'
      ...
    1..7
ok 9 - H1 · faltas
  ---
  duration_ms: 9.056184
  type: 'suite'
  ...
# Subtest: H1 · la cuenta no nombrada («el sueldo»)
    # Subtest: libro con 12 cuentas de dinero → falta la cuenta, con las 12 nombradas
    ok 1 - libro con 12 cuentas de dinero → falta la cuenta, con las 12 nombradas
      ---
      duration_ms: 1.13889
      type: 'test'
      ...
    # Subtest: en inglés: «When will my money run out?» → falta la cuenta
    ok 2 - en inglés: «When will my money run out?» → falta la cuenta
      ---
      duration_ms: 1.208739
      type: 'test'
      ...
    # Subtest: libro con una sola cuenta de dinero → se toma esa, declarado
    ok 3 - libro con una sola cuenta de dinero → se toma esa, declarado
      ---
      duration_ms: 0.372415
      type: 'test'
      ...
    1..3
ok 10 - H1 · la cuenta no nombrada («el sueldo»)
  ---
  duration_ms: 2.922929
  type: 'suite'
  ...
# Subtest: H1 · la tarjeta se declara fuera
    # Subtest: «¿Cuándo se me acaba lo de la Visa?» (por la palabra)
    ok 1 - «¿Cuándo se me acaba lo de la Visa?» (por la palabra)
      ---
      duration_ms: 0.230106
      type: 'test'
      ...
    # Subtest: «When will my credit card run out?» (por la palabra, en inglés)
    ok 2 - «When will my credit card run out?» (por la palabra, en inglés)
      ---
      duration_ms: 0.078293
      type: 'test'
      ...
    # Subtest: «¿Cuándo se me acaba lo de Siman?» (por sus líneas (todas de tarjeta))
    ok 3 - «¿Cuándo se me acaba lo de Siman?» (por sus líneas (todas de tarjeta))
      ---
      duration_ms: 0.386066
      type: 'test'
      ...
    1..3
ok 11 - H1 · la tarjeta se declara fuera
  ---
  duration_ms: 0.781517
  type: 'suite'
  ...
# Subtest: H1 · el supuesto no es «a su ritmo»
    # Subtest: «Si gasto 20 al día, ¿cuándo se me acaba lo de la Chase?»
    ok 1 - «Si gasto 20 al día, ¿cuándo se me acaba lo de la Chase?»
      ---
      duration_ms: 0.140067
      type: 'test'
      ...
    # Subtest: «Si hubiera ahorrado más, ¿cuándo se me acabaría lo de la Chase?»
    ok 2 - «Si hubiera ahorrado más, ¿cuándo se me acabaría lo de la Chase?»
      ---
      duration_ms: 0.048411
      type: 'test'
      ...
    # Subtest: «What if I spend less, when will my Chase money run out?»
    ok 3 - «What if I spend less, when will my Chase money run out?»
      ---
      duration_ms: 0.043941
      type: 'test'
      ...
    1..3
ok 12 - H1 · el supuesto no es «a su ritmo»
  ---
  duration_ms: 0.349867
  type: 'suite'
  ...
# Subtest: H1 · la entrada
    # Subtest: sin hoy, el módulo no lee el reloj: lanza
    ok 1 - sin hoy, el módulo no lee el reloj: lanza
      ---
      duration_ms: 0.311731
      type: 'test'
      ...
    1..1
ok 13 - H1 · la entrada
  ---
  duration_ms: 0.355436
  type: 'suite'
  ...
# Subtest: toque de signos · firman y entran en la cuenta
    # Subtest: Puesto: la venta suma en el saldo y en el ritmo → saldo 550, 15 al día, 36 días, 2027-01-24
    ok 1 - Puesto: la venta suma en el saldo y en el ritmo → saldo 550, 15 al día, 36 días, 2027-01-24
      ---
      duration_ms: 9.801099
      type: 'test'
      ...
    # Subtest: Kora: préstamo recibido: «me prestaron» → saldo 600, 10 al día, 60 días, 2027-02-17
    ok 2 - Kora: préstamo recibido: «me prestaron» → saldo 600, 10 al día, 60 días, 2027-02-17
      ---
      duration_ms: 1.897404
      type: 'test'
      ...
    # Subtest: Lumo: préstamo recibido: «a loan I took» → saldo 500, 8.33 al día, 60 días, 2027-02-17
    ok 3 - Lumo: préstamo recibido: «a loan I took» → saldo 500, 8.33 al día, 60 días, 2027-02-17
      ---
      duration_ms: 0.64311
      type: 'test'
      ...
    # Subtest: Nexa: préstamo dado: «le presté a» → saldo 700, 10 al día, 70 días, 2027-02-27
    ok 4 - Nexa: préstamo dado: «le presté a» → saldo 700, 10 al día, 70 días, 2027-02-27
      ---
      duration_ms: 0.615591
      type: 'test'
      ...
    # Subtest: Orba: préstamo dado: «I lent» → saldo 400, 3.33 al día, 120 días, 2027-04-18
    ok 5 - Orba: préstamo dado: «I lent» → saldo 400, 3.33 al día, 120 días, 2027-04-18
      ---
      duration_ms: 1.401404
      type: 'test'
      ...
    # Subtest: Quen: remesa enviada por la nota: «mandé» → saldo 600, 10 al día, 60 días, 2027-02-17
    ok 6 - Quen: remesa enviada por la nota: «mandé» → saldo 600, 10 al día, 60 días, 2027-02-17
      ---
      duration_ms: 0.885158
      type: 'test'
      ...
    # Subtest: Wira: remesa enviada por su tipo → saldo 300, 3.33 al día, 90 días, 2027-03-19
    ok 7 - Wira: remesa enviada por su tipo → saldo 300, 3.33 al día, 90 días, 2027-03-19
      ---
      duration_ms: 0.418349
      type: 'test'
      ...
    # Subtest: Rilo: remesa recibida por la nota: «received» → saldo 600, 6.67 al día, 90 días, 2027-03-19
    ok 8 - Rilo: remesa recibida por la nota: «received» → saldo 600, 6.67 al día, 90 días, 2027-03-19
      ---
      duration_ms: 0.569974
      type: 'test'
      ...
    # Subtest: Vela: mover sin «hacia» con marca de salida → saldo 300, 6.67 al día, 45 días, 2027-02-02
    ok 9 - Vela: mover sin «hacia» con marca de salida → saldo 300, 6.67 al día, 45 días, 2027-02-02
      ---
      duration_ms: 1.22397
      type: 'test'
      ...
    # Subtest: Puesto: la venta de 150 cuenta como entrada en la ventana
    ok 10 - Puesto: la venta de 150 cuenta como entrada en la ventana
      ---
      duration_ms: 0.714065
      type: 'test'
      ...
    1..10
ok 14 - toque de signos · firman y entran en la cuenta
  ---
  duration_ms: 19.17697
  type: 'suite'
  ...
# Subtest: toque de signos · sin dirección, falta el signo citando la ley
    # Subtest: Pira: prestamo sin dirección → falta signo
    ok 1 - Pira: prestamo sin dirección → falta signo
      ---
      duration_ms: 0.752678
      type: 'test'
      ...
    # Subtest: Sumo: remesa sin dirección → falta signo
    ok 2 - Sumo: remesa sin dirección → falta signo
      ---
      duration_ms: 0.42444
      type: 'test'
      ...
    # Subtest: Tavo: mover sin dirección → falta signo
    ok 3 - Tavo: mover sin dirección → falta signo
      ---
      duration_ms: 0.528264
      type: 'test'
      ...
    1..3
ok 15 - toque de signos · sin dirección, falta el signo citando la ley
  ---
  duration_ms: 1.819949
  type: 'suite'
  ...
1..15
# tests 85
# suites 15
# pass 77
# fail 0
# cancelled 0
# skipped 8
# todo 0
# duration_ms 609.63912
```

## Salida completa junto a `duet/derivadas/` v2, con el toque (copia de trabajo aparte, no subida)

```
TAP version 13
# Subtest: formas dictadas · con y sin signos
    # Subtest: «¿Cuándo se me acaba el dinero de la Chase?»
    ok 1 - «¿Cuándo se me acaba el dinero de la Chase?»
      ---
      duration_ms: 9.595492
      type: 'test'
      ...
    # Subtest: «Cuándo se me acaba el dinero de la Chase»
    ok 2 - «Cuándo se me acaba el dinero de la Chase»
      ---
      duration_ms: 2.228202
      type: 'test'
      ...
    # Subtest: «¿Para cuánto tiempo me alcanza lo de Banpro?»
    ok 3 - «¿Para cuánto tiempo me alcanza lo de Banpro?»
      ---
      duration_ms: 0.605537
      type: 'test'
      ...
    # Subtest: «Para cuánto tiempo me alcanza lo de Banpro»
    ok 4 - «Para cuánto tiempo me alcanza lo de Banpro»
      ---
      duration_ms: 0.753211
      type: 'test'
      ...
    # Subtest: «¿Hasta cuándo me alcanza el sueldo?»
    ok 5 - «¿Hasta cuándo me alcanza el sueldo?»
      ---
      duration_ms: 2.8233
      type: 'test'
      ...
    # Subtest: «Hasta cuándo me alcanza el sueldo»
    ok 6 - «Hasta cuándo me alcanza el sueldo»
      ---
      duration_ms: 3.766844
      type: 'test'
      ...
    # Subtest: «How long will the money in my Chase account last?»
    ok 7 - «How long will the money in my Chase account last?»
      ---
      duration_ms: 0.708432
      type: 'test'
      ...
    # Subtest: «How long will the money in my Chase account last»
    ok 8 - «How long will the money in my Chase account last»
      ---
      duration_ms: 3.05248
      type: 'test'
      ...
    # Subtest: «When will my Banpro money run out?»
    ok 9 - «When will my Banpro money run out?»
      ---
      duration_ms: 0.5656
      type: 'test'
      ...
    # Subtest: «When will my Banpro money run out»
    ok 10 - «When will my Banpro money run out»
      ---
      duration_ms: 0.81405
      type: 'test'
      ...
    # Subtest: «¿Cuántos días me dura lo de Banpro?»
    ok 11 - «¿Cuántos días me dura lo de Banpro?»
      ---
      duration_ms: 0.59415
      type: 'test'
      ...
    # Subtest: «Cuántos días me dura lo de Banpro»
    ok 12 - «Cuántos días me dura lo de Banpro»
      ---
      duration_ms: 0.500007
      type: 'test'
      ...
    # Subtest: «¿Cuándo me quedo sin plata en la Chase?»
    ok 13 - «¿Cuándo me quedo sin plata en la Chase?»
      ---
      duration_ms: 0.525158
      type: 'test'
      ...
    # Subtest: «Cuándo me quedo sin plata en la Chase»
    ok 14 - «Cuándo me quedo sin plata en la Chase»
      ---
      duration_ms: 0.45725
      type: 'test'
      ...
    # Subtest: «How many days will my Chase money last?»
    ok 15 - «How many days will my Chase money last?»
      ---
      duration_ms: 0.432168
      type: 'test'
      ...
    # Subtest: «How many days will my Chase money last»
    ok 16 - «How many days will my Chase money last»
      ---
      duration_ms: 0.547287
      type: 'test'
      ...
    # Subtest: «When do I run out of money in Chase?»
    ok 17 - «When do I run out of money in Chase?»
      ---
      duration_ms: 1.18083
      type: 'test'
      ...
    # Subtest: «When do I run out of money in Chase»
    ok 18 - «When do I run out of money in Chase»
      ---
      duration_ms: 0.489753
      type: 'test'
      ...
    # Subtest: «¿Hasta cuándo me alcanza la plata de BDF?»
    ok 19 - «¿Hasta cuándo me alcanza la plata de BDF?»
      ---
      duration_ms: 0.64462
      type: 'test'
      ...
    # Subtest: «Hasta cuándo me alcanza la plata de BDF»
    ok 20 - «Hasta cuándo me alcanza la plata de BDF»
      ---
      duration_ms: 0.409036
      type: 'test'
      ...
    1..20
ok 1 - formas dictadas · con y sin signos
  ---
  duration_ms: 32.091536
  type: 'suite'
  ...
# Subtest: frontera · la D4 sale del horizonte nombrando a la D4
    # Subtest: «¿Cuánto tendré en la Chase en marzo?»
    ok 1 - «¿Cuánto tendré en la Chase en marzo?»
      ---
      duration_ms: 7.001639
      type: 'test'
      ...
    # Subtest: «Cuánto tendré en la Chase en marzo»
    ok 2 - «Cuánto tendré en la Chase en marzo»
      ---
      duration_ms: 1.286932
      type: 'test'
      ...
    # Subtest: «A este ritmo, ¿cuánto me queda en la Chase para fin de mes?»
    ok 3 - «A este ritmo, ¿cuánto me queda en la Chase para fin de mes?»
      ---
      duration_ms: 0.136068
      type: 'test'
      ...
    # Subtest: «A este ritmo, cuánto me queda en la Chase para fin de mes»
    ok 4 - «A este ritmo, cuánto me queda en la Chase para fin de mes»
      ---
      duration_ms: 0.074677
      type: 'test'
      ...
    # Subtest: «How much will I have in my Chase account by March?»
    ok 5 - «How much will I have in my Chase account by March?»
      ---
      duration_ms: 0.198085
      type: 'test'
      ...
    # Subtest: «How much will I have in my Chase account by March»
    ok 6 - «How much will I have in my Chase account by March»
      ---
      duration_ms: 0.07476
      type: 'test'
      ...
    # Subtest: «At this rate, how much will I spend on food in a year?»
    ok 7 - «At this rate, how much will I spend on food in a year?»
      ---
      duration_ms: 0.062322
      type: 'test'
      ...
    # Subtest: «At this rate, how much will I spend on food in a year»
    ok 8 - «At this rate, how much will I spend on food in a year»
      ---
      duration_ms: 0.134667
      type: 'test'
      ...
    # Subtest: sin la marca del fin: «¿Cuánto gasto en café por semana?»
    ok 9 - sin la marca del fin: «¿Cuánto gasto en café por semana?»
      ---
      duration_ms: 0.265451
      type: 'test'
      ...
    # Subtest: sin la marca del fin: «Cuánto gasto en café por semana»
    ok 10 - sin la marca del fin: «Cuánto gasto en café por semana»
      ---
      duration_ms: 0.228617
      type: 'test'
      ...
    1..10
ok 2 - frontera · la D4 sale del horizonte nombrando a la D4
  ---
  duration_ms: 10.41197
  type: 'suite'
  ...
# Subtest: frontera · el horizonte con «a este ritmo» se queda en el horizonte
    # Subtest: «A este ritmo, ¿cuándo se me acaba lo de la Chase?»
    ok 1 - «A este ritmo, ¿cuándo se me acaba lo de la Chase?»
      ---
      duration_ms: 3.051331
      type: 'test'
      ...
    # Subtest: «A este ritmo, cuándo se me acaba lo de la Chase»
    ok 2 - «A este ritmo, cuándo se me acaba lo de la Chase»
      ---
      duration_ms: 0.794728
      type: 'test'
      ...
    # Subtest: «Si sigo así, ¿hasta cuándo me alcanza lo de Banpro?»
    ok 3 - «Si sigo así, ¿hasta cuándo me alcanza lo de Banpro?»
      ---
      duration_ms: 0.664051
      type: 'test'
      ...
    # Subtest: «Si sigo así, hasta cuándo me alcanza lo de Banpro»
    ok 4 - «Si sigo así, hasta cuándo me alcanza lo de Banpro»
      ---
      duration_ms: 0.584857
      type: 'test'
      ...
    # Subtest: «At this rate, when will my Chase money run out?»
    ok 5 - «At this rate, when will my Chase money run out?»
      ---
      duration_ms: 0.78458
      type: 'test'
      ...
    # Subtest: «At this rate, when will my Chase money run out»
    ok 6 - «At this rate, when will my Chase money run out»
      ---
      duration_ms: 0.62164
      type: 'test'
      ...
    1..6
ok 3 - frontera · el horizonte con «a este ritmo» se queda en el horizonte
  ---
  duration_ms: 6.752658
  type: 'suite'
  ...
# Subtest: frontera · en las derivadas, las frases de horizonte no salen calculadas
    # Subtest: «¿Cuándo se me acaba el dinero de la Chase?»
    ok 1 - «¿Cuándo se me acaba el dinero de la Chase?»
      ---
      duration_ms: 73.797001
      type: 'test'
      ...
    # Subtest: «¿Para cuánto tiempo me alcanza lo de Banpro?»
    ok 2 - «¿Para cuánto tiempo me alcanza lo de Banpro?»
      ---
      duration_ms: 1.133315
      type: 'test'
      ...
    # Subtest: «¿Hasta cuándo me alcanza el sueldo?»
    ok 3 - «¿Hasta cuándo me alcanza el sueldo?»
      ---
      duration_ms: 0.569527
      type: 'test'
      ...
    # Subtest: «How long will the money in my Chase account last?»
    ok 4 - «How long will the money in my Chase account last?»
      ---
      duration_ms: 0.415141
      type: 'test'
      ...
    # Subtest: «When will my Banpro money run out?»
    ok 5 - «When will my Banpro money run out?»
      ---
      duration_ms: 0.433681
      type: 'test'
      ...
    # Subtest: solape: «A este ritmo, ¿cuándo se me acaba lo de la Chase?» no sale calculado en las derivadas
    ok 6 - solape: «A este ritmo, ¿cuándo se me acaba lo de la Chase?» no sale calculado en las derivadas
      ---
      duration_ms: 9.159585
      type: 'test'
      ...
    1..6
ok 4 - frontera · en las derivadas, las frases de horizonte no salen calculadas
  ---
  duration_ms: 85.791949
  type: 'suite'
  ...
# Subtest: frontera · en las derivadas, las frases de la D4 entran en su forma
    # Subtest: «A este ritmo, ¿cuánto gastaré en comida en un año?»
    ok 1 - «A este ritmo, ¿cuánto gastaré en comida en un año?»
      ---
      duration_ms: 2.4033
      type: 'test'
      ...
    # Subtest: «At this rate, how much will I spend on food in a year?»
    ok 2 - «At this rate, how much will I spend on food in a year?»
      ---
      duration_ms: 0.709452
      type: 'test'
      ...
    1..2
ok 5 - frontera · en las derivadas, las frases de la D4 entran en su forma
  ---
  duration_ms: 3.228068
  type: 'suite'
  ...
# Subtest: H1 · el horizonte con su fecha exacta
    # Subtest: Chase: saldo 1,450, neto 900 en 30 días, 30 al día, 48 días, 2027-02-05
    ok 1 - Chase: saldo 1,450, neto 900 en 30 días, 30 al día, 48 días, 2027-02-05
      ---
      duration_ms: 10.27425
      type: 'test'
      ...
    # Subtest: Banpro (NIO): saldo 10,350, neto 6,000, 200 al día, 51.75 → 51 días, 2027-02-08; la deuda no entra
    ok 2 - Banpro (NIO): saldo 10,350, neto 6,000, 200 al día, 51.75 → 51 días, 2027-02-08; la deuda no entra
      ---
      duration_ms: 2.052832
      type: 'test'
      ...
    # Subtest: BDF: la remesa recibida suma; saldo 540, 2 al día, 270 días, 2027-09-15
    ok 3 - BDF: la remesa recibida suma; saldo 540, 2 al día, 270 días, 2027-09-15
      ---
      duration_ms: 1.172016
      type: 'test'
      ...
    # Subtest: Avanz con la tasa NIO→USD 0.027: saldo 850.05, neto 149.95, 5.00 al día, 170.07 → 170 días, 2027-06-07
    ok 4 - Avanz con la tasa NIO→USD 0.027: saldo 850.05, neto 149.95, 5.00 al día, 170.07 → 170 días, 2027-06-07
      ---
      duration_ms: 1.556542
      type: 'test'
      ...
    # Subtest: ventana que coincide con un mes completo (hoy = 2026-11-30): el ritmo diario igual va por días
    ok 5 - ventana que coincide con un mes completo (hoy = 2026-11-30): el ritmo diario igual va por días
      ---
      duration_ms: 1.093427
      type: 'test'
      ...
    # Subtest: Mini: el saldo no cubre ni un día de ritmo → 0 días, la fecha es hoy
    ok 6 - Mini: el saldo no cubre ni un día de ritmo → 0 días, la fecha es hoy
      ---
      duration_ms: 1.182001
      type: 'test'
      ...
    # Subtest: el libro de entrada no se modifica
    ok 7 - el libro de entrada no se modifica
      ---
      duration_ms: 1.516073
      type: 'test'
      ...
    1..7
ok 6 - H1 · el horizonte con su fecha exacta
  ---
  duration_ms: 19.786085
  type: 'suite'
  ...
# Subtest: H1 · el ritmo que no es de salida: sin fecha
    # Subtest: Ahorro BAC: solo entra (mover de entrada 300) → no se acaba, gana 10 al día, sin fecha
    ok 1 - Ahorro BAC: solo entra (mover de entrada 300) → no se acaba, gana 10 al día, sin fecha
      ---
      duration_ms: 2.139383
      type: 'test'
      ...
    # Subtest: Neutra: entra lo mismo que sale → ritmo 0, no se acaba, sin fecha
    ok 2 - Neutra: entra lo mismo que sale → ritmo 0, no se acaba, sin fecha
      ---
      duration_ms: 2.601366
      type: 'test'
      ...
    1..2
ok 7 - H1 · el ritmo que no es de salida: sin fecha
  ---
  duration_ms: 5.180416
  type: 'suite'
  ...
# Subtest: H1 · el saldo ya en cero o debajo: se declara, sin proyectar
    # Subtest: Lafise: saldo 0.00
    ok 1 - Lafise: saldo 0.00
      ---
      duration_ms: 0.971363
      type: 'test'
      ...
    # Subtest: Efectivo: saldo −30.00, con movimiento en la ventana, sin proyectar
    ok 2 - Efectivo: saldo −30.00, con movimiento en la ventana, sin proyectar
      ---
      duration_ms: 0.594471
      type: 'test'
      ...
    1..2
ok 8 - H1 · el saldo ya en cero o debajo: se declara, sin proyectar
  ---
  duration_ms: 2.906506
  type: 'suite'
  ...
# Subtest: H1 · faltas
    # Subtest: la cuenta ausente: Citi → falta la cuenta
    ok 1 - la cuenta ausente: Citi → falta la cuenta
      ---
      duration_ms: 0.779594
      type: 'test'
      ...
    # Subtest: la ventana sin movimiento: Ficohsa → falta el ritmo, sin otra ventana
    ok 2 - la ventana sin movimiento: Ficohsa → falta el ritmo, sin otra ventana
      ---
      duration_ms: 2.12407
      type: 'test'
      ...
    # Subtest: la moneda mezclada sin tasa: Avanz → falta la tasa NIO→USD
    ok 3 - la moneda mezclada sin tasa: Avanz → falta la tasa NIO→USD
      ---
      duration_ms: 0.469169
      type: 'test'
      ...
    # Subtest: la tasa dada al revés (USD→NIO) no se invierte: Avanz → falta la tasa NIO→USD
    ok 4 - la tasa dada al revés (USD→NIO) no se invierte: Avanz → falta la tasa NIO→USD
      ---
      duration_ms: 0.387229
      type: 'test'
      ...
    # Subtest: la moneda pedida sin tasa: Chase en córdobas → falta la tasa USD→NIO
    ok 5 - la moneda pedida sin tasa: Chase en córdobas → falta la tasa USD→NIO
      ---
      duration_ms: 0.534617
      type: 'test'
      ...
    # Subtest: la cuenta que casa con dos: «BAC» → falta la cuenta, con las dos nombradas
    ok 6 - la cuenta que casa con dos: «BAC» → falta la cuenta, con las dos nombradas
      ---
      duration_ms: 0.304394
      type: 'test'
      ...
    # Subtest: [TOQUE, expectativa movida por la ley 1] Tienda: la venta suma → saldo 500.00, no se acaba
    ok 7 - [TOQUE, expectativa movida por la ley 1] Tienda: la venta suma → saldo 500.00, no se acaba
      ---
      duration_ms: 0.695183
      type: 'test'
      ...
    1..7
ok 9 - H1 · faltas
  ---
  duration_ms: 5.497805
  type: 'suite'
  ...
# Subtest: H1 · la cuenta no nombrada («el sueldo»)
    # Subtest: libro con 12 cuentas de dinero → falta la cuenta, con las 12 nombradas
    ok 1 - libro con 12 cuentas de dinero → falta la cuenta, con las 12 nombradas
      ---
      duration_ms: 1.402056
      type: 'test'
      ...
    # Subtest: en inglés: «When will my money run out?» → falta la cuenta
    ok 2 - en inglés: «When will my money run out?» → falta la cuenta
      ---
      duration_ms: 1.678926
      type: 'test'
      ...
    # Subtest: libro con una sola cuenta de dinero → se toma esa, declarado
    ok 3 - libro con una sola cuenta de dinero → se toma esa, declarado
      ---
      duration_ms: 0.408461
      type: 'test'
      ...
    1..3
ok 10 - H1 · la cuenta no nombrada («el sueldo»)
  ---
  duration_ms: 3.733922
  type: 'suite'
  ...
# Subtest: H1 · la tarjeta se declara fuera
    # Subtest: «¿Cuándo se me acaba lo de la Visa?» (por la palabra)
    ok 1 - «¿Cuándo se me acaba lo de la Visa?» (por la palabra)
      ---
      duration_ms: 0.159102
      type: 'test'
      ...
    # Subtest: «When will my credit card run out?» (por la palabra, en inglés)
    ok 2 - «When will my credit card run out?» (por la palabra, en inglés)
      ---
      duration_ms: 0.056558
      type: 'test'
      ...
    # Subtest: «¿Cuándo se me acaba lo de Siman?» (por sus líneas (todas de tarjeta))
    ok 3 - «¿Cuándo se me acaba lo de Siman?» (por sus líneas (todas de tarjeta))
      ---
      duration_ms: 0.423811
      type: 'test'
      ...
    1..3
ok 11 - H1 · la tarjeta se declara fuera
  ---
  duration_ms: 0.780609
  type: 'suite'
  ...
# Subtest: H1 · el supuesto no es «a su ritmo»
    # Subtest: «Si gasto 20 al día, ¿cuándo se me acaba lo de la Chase?»
    ok 1 - «Si gasto 20 al día, ¿cuándo se me acaba lo de la Chase?»
      ---
      duration_ms: 0.221681
      type: 'test'
      ...
    # Subtest: «Si hubiera ahorrado más, ¿cuándo se me acabaría lo de la Chase?»
    ok 2 - «Si hubiera ahorrado más, ¿cuándo se me acabaría lo de la Chase?»
      ---
      duration_ms: 0.06821
      type: 'test'
      ...
    # Subtest: «What if I spend less, when will my Chase money run out?»
    ok 3 - «What if I spend less, when will my Chase money run out?»
      ---
      duration_ms: 0.059677
      type: 'test'
      ...
    1..3
ok 12 - H1 · el supuesto no es «a su ritmo»
  ---
  duration_ms: 0.437884
  type: 'suite'
  ...
# Subtest: H1 · la entrada
    # Subtest: sin hoy, el módulo no lee el reloj: lanza
    ok 1 - sin hoy, el módulo no lee el reloj: lanza
      ---
      duration_ms: 0.376639
      type: 'test'
      ...
    1..1
ok 13 - H1 · la entrada
  ---
  duration_ms: 0.437002
  type: 'suite'
  ...
# Subtest: toque de signos · firman y entran en la cuenta
    # Subtest: Puesto: la venta suma en el saldo y en el ritmo → saldo 550, 15 al día, 36 días, 2027-01-24
    ok 1 - Puesto: la venta suma en el saldo y en el ritmo → saldo 550, 15 al día, 36 días, 2027-01-24
      ---
      duration_ms: 11.460259
      type: 'test'
      ...
    # Subtest: Kora: préstamo recibido: «me prestaron» → saldo 600, 10 al día, 60 días, 2027-02-17
    ok 2 - Kora: préstamo recibido: «me prestaron» → saldo 600, 10 al día, 60 días, 2027-02-17
      ---
      duration_ms: 2.252767
      type: 'test'
      ...
    # Subtest: Lumo: préstamo recibido: «a loan I took» → saldo 500, 8.33 al día, 60 días, 2027-02-17
    ok 3 - Lumo: préstamo recibido: «a loan I took» → saldo 500, 8.33 al día, 60 días, 2027-02-17
      ---
      duration_ms: 0.736786
      type: 'test'
      ...
    # Subtest: Nexa: préstamo dado: «le presté a» → saldo 700, 10 al día, 70 días, 2027-02-27
    ok 4 - Nexa: préstamo dado: «le presté a» → saldo 700, 10 al día, 70 días, 2027-02-27
      ---
      duration_ms: 0.566934
      type: 'test'
      ...
    # Subtest: Orba: préstamo dado: «I lent» → saldo 400, 3.33 al día, 120 días, 2027-04-18
    ok 5 - Orba: préstamo dado: «I lent» → saldo 400, 3.33 al día, 120 días, 2027-04-18
      ---
      duration_ms: 0.608741
      type: 'test'
      ...
    # Subtest: Quen: remesa enviada por la nota: «mandé» → saldo 600, 10 al día, 60 días, 2027-02-17
    ok 6 - Quen: remesa enviada por la nota: «mandé» → saldo 600, 10 al día, 60 días, 2027-02-17
      ---
      duration_ms: 2.375049
      type: 'test'
      ...
    # Subtest: Wira: remesa enviada por su tipo → saldo 300, 3.33 al día, 90 días, 2027-03-19
    ok 7 - Wira: remesa enviada por su tipo → saldo 300, 3.33 al día, 90 días, 2027-03-19
      ---
      duration_ms: 0.521785
      type: 'test'
      ...
    # Subtest: Rilo: remesa recibida por la nota: «received» → saldo 600, 6.67 al día, 90 días, 2027-03-19
    ok 8 - Rilo: remesa recibida por la nota: «received» → saldo 600, 6.67 al día, 90 días, 2027-03-19
      ---
      duration_ms: 0.513369
      type: 'test'
      ...
    # Subtest: Vela: mover sin «hacia» con marca de salida → saldo 300, 6.67 al día, 45 días, 2027-02-02
    ok 9 - Vela: mover sin «hacia» con marca de salida → saldo 300, 6.67 al día, 45 días, 2027-02-02
      ---
      duration_ms: 1.387756
      type: 'test'
      ...
    # Subtest: Puesto: la venta de 150 cuenta como entrada en la ventana
    ok 10 - Puesto: la venta de 150 cuenta como entrada en la ventana
      ---
      duration_ms: 0.760681
      type: 'test'
      ...
    1..10
ok 14 - toque de signos · firman y entran en la cuenta
  ---
  duration_ms: 22.489911
  type: 'suite'
  ...
# Subtest: toque de signos · sin dirección, falta el signo citando la ley
    # Subtest: Pira: prestamo sin dirección → falta signo
    ok 1 - Pira: prestamo sin dirección → falta signo
      ---
      duration_ms: 0.878783
      type: 'test'
      ...
    # Subtest: Sumo: remesa sin dirección → falta signo
    ok 2 - Sumo: remesa sin dirección → falta signo
      ---
      duration_ms: 0.450915
      type: 'test'
      ...
    # Subtest: Tavo: mover sin dirección → falta signo
    ok 3 - Tavo: mover sin dirección → falta signo
      ---
      duration_ms: 0.340346
      type: 'test'
      ...
    1..3
ok 15 - toque de signos · sin dirección, falta el signo citando la ley
  ---
  duration_ms: 1.800334
  type: 'suite'
  ...
1..15
# tests 85
# suites 15
# pass 85
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 536.074962
```
