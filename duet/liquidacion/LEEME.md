# Liquidación del libro de Faro · forma P1 (duet/liquidacion)

El horizonte responde **cuándo se acaba el dinero** de una cuenta. Este módulo responde su espejo: **cuándo se acaba una deuda** si se le abona a un ritmo fijo. Calcula y declara. Nunca asienta, nunca escribe, nunca lee el reloj («hoy» entra como parámetro) y nunca inventa un abono, una tasa ni un interés: lo que falta se nombra.

```ts
import { responderLiquidacion } from './liquidacion.ts';
responderLiquidacion(libro, 'Si abono 200 al mes a la Visa, ¿cuándo termino de pagarla?', { hoy: '2026-12-19', tasas: [] });
// → «La deuda con Visa es hoy de 4,737.00 USD; con un abono de 200.00 USD al mes, terminas de pagarla en 24 pago(s):
//    23 de 200.00 USD y un último de 137.00 USD, el último el 2028-12-19. Sin interés: tu libro no registra interés
//    para esta deuda.»
```

`responderLiquidacion(libro, pregunta, { hoy, tasas })`. Lanza `TypeError` si el libro no es una lista, la pregunta no es texto o `hoy` no es una fecha `AAAA-MM-DD` válida.

El módulo es autocontenido: no importa nada de los módulos hermanos. Lo que trae de ellos está copiado dentro y declarado abajo. No hay dependencias nuevas, no se toca `package.json` y no se toca nada fuera de esta carpeta. Construido por Claude. El constructor no certifica su propio trabajo: lo de abajo es lo que corrí yo, no una revisión.

## La forma P1 · el fin de una deuda a abono fijo

Las frases de la nota: «Si abono 200 al mes a la Visa, ¿cuándo termino de pagarla?» · «Abonándole 150 mensuales a lo de Carlos, ¿en cuántos meses salgo?» · «If I pay 200 a month on the Visa, when will it be paid off?» · «Paying 150 a month, how long until I clear what I owe Carlos?».

El orden de la cuenta, paso por paso:

1. **Contrafactual.** «Si hubiera abonado…», «si dejo de pagar…», «if I had paid…» salen como `no_reconocida`, razón `supuesto`, hacia los contrafactuales. «Si abono 200 al mes» **no** es un supuesto en esta forma: es el abono fijo mismo. Por eso solo salen las marcas contrafactuales (copiadas) y no el «si…» general que usan el horizonte y las derivadas.
2. **La marca que manda** es la deuda con su abono. Sin ella, la frase no es de este módulo: sale con razón `horizonte` si pregunta por el fin de un saldo, `proyeccion_d4` si pide una cifra a una fecha, o `sin_marca` en otro caso.
3. **El interés.** Si la frase nombra una tasa de interés, sale con razón `interes` (ver «La cerca del interés»).
4. **El abono de la frase** y la moneda pedida («en córdobas»).
5. **La entidad** (la tarjeta o la persona), resuelta contra las deudas del libro. Si falta, ese faltante va solo.
6. **La deuda de hoy** = lo registrado − lo abonado, hasta hoy, en la moneda declarada. Las faltas posibles aquí son `deuda` y `tasa`, y van juntas con la falta del abono de la frase, si la hay.
7. **Deuda en cero o a favor.** Sale `calculado` con veredicto `ya_en_cero` o `a_favor` (este nombra el exceso), sin pagos y sin pedir abono.
8. **El abono mensual**: el de la frase, o el ritmo de abonos del libro (juicio 1). Si no hay, falta `abono`.
9. **Se liquida**: `calculado`, veredicto `se_liquida`, con la deuda de hoy, el abono usado y su origen, el número de pagos, el último pago con su cifra menor cuando no es exacto, la fecha del primer pago y la del último, `sinInteres: true` y `esProyeccion: true`.

Cada resultado calculado trae `pasos` (la cuenta legible) y `declaraciones` (cada supuesto de cálculo usado en ese resultado). Todos llevan la declaración del interés.

### La marca de la liquidación

| | Español | Inglés |
|---|---|---|
| Terminar de pagar | «termino / terminaré / acabo de pagar(la/lo/le)», también con abonar, saldar, cancelar, liquidar | «paid off», «pay (it / the Visa / Carlos…) off», «done paying», «finish(ed) paying», «paid in full» |
| Salir de la deuda | «salgo / saldré / quedo libre de (esta / la / mi) deuda» | «out of debt», «debt-free», «settle (it / the debt / what I owe)» |
| Cuándo / en cuánto | «¿cuándo (la) salgo / termino / liquido / cancelo?», «¿en cuántos meses / pagos salgo / la liquido?», «¿cuántos pagos me faltan?» | «clear what I owe», «clear my / the debt», «clear it», «how many payments / months until / to pay / left» |
| La deuda que se acaba | «¿cuándo se (me) acaba / termina / salda la deuda?», «¿cuándo queda pagada / saldada?» | |

### El abono de la frase

- **La cifra** se lee con la lectura de cifras del reparto, copiada sin cambios: dígitos con los separadores del idioma (en español «3.000» son tres mil; en inglés «1,500» son mil quinientos), palabras en los dos idiomas («two hundred»), y la moneda pegada o dicha («200 dólares», «$200», «C$ 3.000»).
- **La frecuencia** se lee con las marcas de mes de la D1: «al mes», «por mes», «mensual(es)», «cada mes», «a month», «per month», «monthly», «each/every month». Vale la cifra seguida de su marca («200 al mes»). Si la frase trae una sola cifra, también vale con la marca en otro sitio («pay 200 on the Visa every month»).
- **Las faltas del abono** (dato `abono`) son cuatro: una cifra ambigua («1,500» en español), una cifra por semana, quincena, día o año (no la paso a meses: sería una convención mía), una cifra sin frecuencia («si abono 200 a la Visa») y varios abonos al mes en la misma frase. Un abono en cero también falta.
- **Un abono sin moneda** se lee en la moneda de la deuda, y se declara. **Un abono en otra moneda** necesita la tasa dada abono→deuda, con su dirección. Si falta, falta `tasa`.

## Mi juicio sobre el abono no nombrado

**Adopto el ritmo del libro, declarado**, como se inclina la casa. La pregunta sin abono nombrado («¿Cuándo termino de pagar la Visa?», «When will the Visa be paid off?») es la forma común de esta pregunta. El libro ya trae la respuesta a «¿a qué ritmo abonas?», y esa respuesta es una cifra del libro, no mía.

- **La regla es la D1 de las derivadas sobre los abonos de la entidad, copiada sin cambios.** La ventana es la de la D1 por omisión: los tres meses completos antes del mes de hoy (con hoy = 2026-12-19, del 2026-09-01 al 2026-11-30). Se divide por meses completos (toque 1 de la casa, 19 dic): ritmo mensual = total ÷ 3. El abono usado es ese ritmo a dos decimales, y es la cifra de cada pago completo.
- **El resultado lo dice**: «a tu ritmo de abonos de 150.00 USD al mes», con la ventana, el total, las líneas y la división en `pasos` y `declaraciones`, y `abono.origen = 'ritmo_del_libro'`.
- **Los abonos de este mes, hasta hoy, cuentan en la deuda pero no en el ritmo.** La ventana de la D1 no los incluye, y cambiarla para meterlos sería otra regla.
- **Cuando el libro no da el ritmo, sale la falta del abono, no otra ventana.** Pasa en dos casos: (a) el libro no cubre la ventana (la regla de historial de la D1: el libro debe empezar el primer día de la ventana o antes); (b) la entidad no trae abonos en la ventana (ritmo cero: a ese ritmo la deuda no se liquida). Caer a una ventana mayor cambiaría la pregunta sin que la persona lo vea. Es el mismo juicio que el horizonte para la ventana sin movimiento.

Pruebas: Visa y Carlos sin abono (calculado, con su ritmo); Marta (falta: sin abonos en la ventana); el libro de una sola deuda (falta: el libro empieza el 2026-11-01); y las formas sin abono, con y sin signos, en los dos idiomas.

## El número de pagos y el último pago (redondeo declarado)

- **Número de pagos = la deuda entre el abono, hacia arriba.** Los pagos completos cubren lo que cubren, y lo que queda va en un último pago menor. Hacia abajo quedaría deuda sin pagar. Es la dirección contraria al horizonte, que cuenta hacia abajo los días que el dinero cubre. Las dos reglas dicen lo mismo, cada una en su sentido: no prometer lo que no está.
- La cuenta va en **centavos enteros**, sin coma flotante: pagos completos = ⌊deuda ÷ abono⌋; resto = deuda − completos × abono. Si el resto es cero, la cuenta es exacta (`exacto: true`, último pago = el abono). Si no, hay un pago más, y el último es el resto: «24 pagos: 23 de 200.00 USD y un último de 137.00 USD».
- Si la deuda es menor que el abono, basta **un solo pago** de la deuda, menor que el abono, y se declara (Claro: 120.00 contra 200).

## La regla del día del último pago

- **El primer pago cae un mes después de hoy.** El abono de hoy, si lo hubo, ya está en el libro y ya bajó la deuda: contarlo otra vez lo pagaría dos veces.
- **El pago k cae en hoy + k meses, contado siempre desde hoy**, no un mes tras otro. Así un 31 no se va corriendo a 28. El último pago cae en hoy + (número de pagos) meses.
- **El día de cada pago es el día de hoy en su mes.** En un mes sin ese día, el pago cae en su último día (la regla de `sumarMeses`, copiada). Con hoy = 2027-01-31 y 10 pagos: primero el 2027-02-28, último el 2027-11-30. Cuando le pasa al último pago, se declara aparte.
- Las fechas son una proyección a abono fijo, no cifras del libro: `esProyeccion: true`, declarado.

## La deuda de hoy y la entidad

- **La deuda = lo registrado (líneas de tipo `deuda`) − lo abonado (líneas de tipo `abono`), hasta hoy.** Es la regla de los módulos hermanos (la forma 8 de los contrafactuales, la C2 «por pagar» y la C3 «deuda» de comparaciones), escrita aquí como tabla (`SIGNO_DEUDA`).
- **Las líneas de la entidad** son las de tipo deuda o abono de su cuenta, más los abonos de otra cuenta cuya nota nombra a la entidad con todas sus palabras («abono a Carlos» desde el Efectivo). Así lo hace la C2, que casa marcas contra cuenta y nota. Esos abonos se declaran uno por uno.
- **Las deudas del libro** son las cuentas con al menos una línea de tipo deuda hasta hoy. La entidad se resuelve por **las palabras de su nombre que trae la frase**: gana la que más trae («Mastercard Black» contra «Mastercard Clásica»). Si empatan, falta `entidad` con las dos nombradas. Las palabras van enteras, sin tildes, sin palabras genéricas y con el plural de la copia de `contienePalabra`.
- **La frase que no nombra la deuda** («mi deuda»): si el libro trae una sola, se toma esa y se declara; si trae más, falta `entidad`, nombrándolas todas. Es la ley 4 del toque del horizonte (19 dic) para la cuenta no nombrada.
- **La entidad sin deuda**: si la frase nombra una cuenta o persona que está en el libro pero no trae ninguna línea de tipo deuda (Pedro, a quien le presté), falta `deuda`: «no hay deuda que liquidar». Si no está en el libro en absoluto (Roberto), falta `entidad`. Las dos son faltas y no ceros: la forma 8 tampoco tiene por cero una deuda que no está.
- **Otras líneas en la cuenta de la entidad** (Sofía tiene un gasto): falta `deuda`, «no sé si suben o bajan lo que se debe», como la forma 8, la C2 y la C3. `compra_credito` cae aquí también (ver «Huecos»).
- **La deuda en cero** se declara como está: `ya_en_cero`, sin pagos, aunque la frase traiga un abono. **La deuda negativa** (abonado de más) se declara como está: `a_favor`, con la deuda negativa y el `exceso` nombrado, sin ponerla en cero ni asignar el exceso a nada.
- **La moneda** es la que pide la frase («en córdobas»); si no, la única de la deuda; si hay varias, la de más líneas. Las otras necesitan su tasa dada, nunca invertida ni encadenada. Si la entidad trae dos monedas sin tasa, falta `tasa` con su dirección: Banpro sin tasa, o solo con NIO→USD, pide **USD→NIO**.

### Las faltas y su orden

`entidad` (sola) → `deuda` → `tasa` → `abono`. La entidad va sola porque sin ella no hay nada más que mirar. Deuda y tasa se juntan (las dos impiden la deuda de hoy), y con ellas va la falta del abono de la frase, si la hay. La falta del abono por ritmo solo se pide si hay deuda que liquidar: con la deuda en cero o a favor, el resultado es calculado.

## La cerca del interés

- **El interés no entra.** Esta pieza liquida sin interés porque el libro no trae tasas, y cada resultado calculado lo declara. El resumen de la liquidación cierra con la frase de la casa: «Sin interés: tu libro no registra interés para esta deuda.» / «Without interest: your book records no interest for this debt.»
- **Si la frase nombra una tasa de interés** («3% mensual», «24% APR», «tasa de interés», «interest», «por ciento», «percent»), sale `no_reconocida`, razón `interes`, con su motivo: el interés no está en el contrato de esta pieza. Calcularlo pide convenciones que ni la frase ni el libro traen: si capitaliza o no, la base de días, a qué saldo se aplica y desde cuándo. Escoger una sería fabricar la cifra. Prefiero no responder a responder con un número que parece exacto y no lo es.
- Cualquier `%` en una frase de liquidación cuenta como tasa: en esta forma no hay otro porcentaje que tenga sentido.

## Las fronteras

- **Con el horizonte.** El horizonte acaba un saldo que se gasta; la liquidación acaba una deuda que se abona. La marca que manda es la deuda con su abono. Una frase de horizonte («¿Cuándo se me acaba el dinero de la Chase?», «How long will the money in my Chase account last?») sale de aquí con razón `horizonte`, nombrándolo (la marca del horizonte, `RE_FIN`, está copiada para reconocerla). En el horizonte, las frases de liquidación no salen calculadas: las que empiezan con «si…» o «if I…» salen como `supuesto`, y las demás como `sin_marca`. Medido.
- **Con la D4.** Proyectar la deuda a una fecha («¿Cuánto deberé en marzo?», «How much will I owe in March?») es de la D4: sale de aquí con razón `proyeccion_d4`, nombrándola. Una frase de liquidación que además trae «a este ritmo» o «at this rate» se queda aquí, porque la marca de la deuda con su abono manda. Esta pieza da la fecha en que la deuda llega a cero.
- **En las derivadas** (medido en una copia de trabajo aparte, ver abajo), ninguna frase de liquidación sale calculada ni como proyección. Hay dos hallazgos para el asiento:
  1. **Solape con la D1.** «Abonándole 150 mensuales a lo de Carlos, ¿en cuántos meses salgo?» y «Paying 150 a month, how long until I clear what I owe Carlos?» entran en la **D1 (ritmo)** por su marca de unidad («mensuales», «a month»), y salen `falta_dato` pidiendo `gasto`. No calculan una cifra falsa, pero piden un dato que la pregunta no necesita. Es el mismo caso que el horizonte con «a este ritmo». **Propongo para el asiento:** consultar la liquidación antes que la D1 cuando la frase trae la marca de la deuda con su abono. No toqué las derivadas.
  2. **Hueco en la D4.** «¿Cuánto deberé en la Visa en marzo?» y «How much will I owe on the Visa in March?» salen de las derivadas `no_reconocida`, `sin_forma`: hoy la D4 **no toma** la deuda a una fecha sin «a este ritmo». Con «a este ritmo» / «at this rate» sí entra en su forma proyección (y pide `gasto`). Esta pieza la manda a la D4 como pide la nota, pero la D4 todavía no la responde. Queda a la casa.

## El libro de prueba (`libro-prueba.ts`, datos sintéticos, hoy = 2026-12-19)

| Entidad | Qué prueba | Resultado medido |
|---|---|---|
| Visa (USD) | abono nombrado con último pago menor; ritmo del libro; una línea futura | 4,737.00. A 200: **24 pagos, 23 de 200.00 y uno de 137.00, 2028-12-19**. Sin abono: 150.00 al mes (450 ÷ 3), **32 pagos, 31 de 150.00 y uno de 87.00, 2029-08-19** |
| Carlos (USD, persona) | pagos exactos; un abono desde el Efectivo por su nota; la regla del día | 1,500.00. A 150: **10 pagos exactos, 2027-10-19**. Sin abono: 100.00 al mes, **15 pagos, 2028-03-19**. Con hoy = 2027-01-31: **2027-02-28 … 2027-11-30** |
| Mastercard Clásica / Black | la entidad ambigua y la que gana por palabras | «Mastercard» → falta `entidad`. Black a 200: **3 pagos, 2 de 200.00 y uno de 100.00, 2027-03-19** |
| Banpro (NIO + un abono en USD) | la moneda sin tasa, con la tasa al revés, con la tasa; el abono en otra moneda | falta `tasa` USD→NIO (dos veces). Con 36.6: 14,340.00 NIO; a 3,000: **5 pagos, último 2,340.00, 2027-05-19**; a 100 USD (3,660.00 NIO): **4 pagos, último 3,360.00, 2027-04-19** |
| Luis | la deuda en cero | `ya_en_cero`, 0.00, sin pagos |
| Ana | abonado de más | `a_favor`, −50.00, exceso 50.00, sin pagos |
| Marta | sin abonos en la ventana | sin abono: falta `abono`. A 100: **5 pagos, 2027-05-19** |
| Claro | deuda menor que el abono | **1 pago de 120.00, 2027-01-19** |
| Sofía | una línea de otro tipo en su cuenta | falta `deuda` |
| Pedro | está en el libro sin deuda (solo un préstamo dado) | falta `deuda` |
| Chase, Efectivo | cuentas de dinero, no son deudas | (la primera línea del libro: 2026-08-15) |
| `LIBRO_UNA`: Lafise | la deuda no nombrada en un libro de una sola deuda; el libro que no cubre la ventana | «mi deuda» → Lafise, declarada; a 100: **8 pagos, 7 de 100.00 y uno de 50.00, 2027-08-19**. Sin abono: falta `abono` (el libro empieza el 2026-11-01) |

## Lo copiado (el módulo no importa nada de los hermanos)

| Aquí | De | Cambios |
|---|---|---|
| `fechas.ts` entero | `duet/horizonte/fechas.ts` (rama duet/horizonte-v1, b8a2a10), copia a su vez de derivadas y contrafactuales | ninguno (idéntico byte a byte) |
| `cifras.ts`, `exacto.ts`, `cifras.test.ts` enteros | `duet/reparto/` (rama duet/reparto-v1, 40eb673), copias a su vez de la calculadora | ninguno (idénticos byte a byte); `cifras.test.ts` protege la copia |
| `normalizar`, `codigoMoneda`, `contienePalabra`, `leerMonedaFrase`; `RE_FIN`; `RE_PROYECCION`, `RE_FUTURO`, `RE_CIFRA_FUTURA`; las marcas contrafactuales `MARCA_*`, `NEGATIVA_*`, `CESE_*` | `duet/horizonte/texto.ts` (b8a2a10) | ninguno; `RE_FIN` y las marcas de la D4 solo sirven para reconocer al vecino y sacarlo |
| `leerLibro`, `buscarTasa`, `sumar`, `sumarConSigno`, `redondear`, `monedaObjetivo`, `GENERICAS`, `clave`, `cuentasDelLibro` | `duet/comparaciones/libro.ts` (rama duet/comparaciones-v2, beeaff1) | ninguno |
| `ventanaTresMeses` | `duet/derivadas/periodo.ts` (rama duet/derivadas-v2, ee10f7d) | ninguno |
| `mesesCompletos` | `duet/derivadas/ritmo.ts` (ee10f7d) | ninguno |
| La regla de historial | `faltaHistorial` de `duet/derivadas/comun.ts` (ee10f7d) | reescrita sobre esta lectura del libro (`primeraFecha`, `cubreVentana`): la misma regla |
| Las marcas de mes del abono | `UNIDADES` (la del mes) de `duet/derivadas/texto.ts` (ee10f7d) | las mismas palabras, ancladas a la cifra |
| `fmt` | `duet/derivadas/comun.ts` (ee10f7d) | ninguno |
| `Linea`, `Tasa`, `Dinero`; `Idioma`, `Operacion` | `duet/derivadas/tipos.ts` (ee10f7d); `duet/reparto/tipos.ts` (40eb673) | ninguno en sus campos |

Comprobé que las copias son iguales a sus fuentes: los archivos enteros con `cmp`, y las funciones y constantes una por una con un comparador de texto en una copia aparte.

Nuevo: `RE_LIQUIDA`, `RE_DEUDA_FUTURA`, `RE_INTERES`, `esContrafactual`, `leerIdioma` (con las palabras de esta forma), `GENERICAS_DEUDA`, `VACIAS`, `palabrasDeEntidad`, `SIGNO_DEUDA`, `entidadesDeDeuda`, `lineasDeLaEntidad`, `otrasDeLaEntidad`, `ventanaDelRitmo`, todo `abono.ts` y todo `liquidacion.ts`.

## Huecos que quedan para Oscar

1. **`compra_credito` en una tarjeta.** La doctrina de los hermanos para la deuda es deuda − abono, y cualquier otro tipo en la cuenta hace preguntar. Una compra a crédito en la Visa sube la deuda en la vida real, pero ningún módulo de deuda lo ha dicho, así que aquí pide `deuda` («no sé si sube o baja»). Si la casa la pone en la tabla con signo +1, es una línea en `SIGNO_DEUDA`.
2. **El abono no mensual** (por semana, por quincena) sale como falta. Pasarlo a meses pide una convención (52/12, 26/12, 365/12…) que la casa no ha dicho.
3. **Defecto conocido, encontrado después de correr y sin arreglar: la pregunta inversa no sale.** (**Cerrado por la corrección de la casa, ver «La corrección de la v1» abajo: la inversa entró como forma propia y las tres frases de aquí son sus pruebas.**) «¿Cuánto abono para salir en 12 meses?» no es esta forma, pero el módulo no tiene cerca para ella, y medí en una copia aparte qué hace:
   - «¿Cuánto tengo que abonar al mes para salir de la deuda de la Visa en 12 meses?» → **calculado, 395 pagos**: lee «12» como el abono, porque es la única cifra y la frase trae «al mes». **Es una respuesta equivocada.**
   - «How much do I need to pay a month to pay off the Visa in a year?» → **calculado al ritmo del libro, 32 pagos**: responde otra pregunta.
   - «¿Cuánto tengo que abonar para terminar de pagar la Visa en 12 meses?» → falta `abono` (la cifra sin frecuencia).

   No lo arreglé porque el código de esta entrega es el del commit del pronóstico. **Propongo un toque aparte, con su propio pronóstico**: una cerca que saque la frase que pregunta por el abono («cuánto tengo que / debo / necesito abonar o pagar», «how much do I need to / should I pay») con una razón propia, y una cifra seguida de «meses» / «months» que no se lea como abono. La pregunta inversa merece su propia forma.
4. **Las palabras de las marcas** (de la liquidación y de la deuda a una fecha) son mías y quedan a la revisión.
5. **El solape con la D1 y el hueco de la D4** (ver «Las fronteras»), para el asiento.

## La corrección de la v1: la pregunta inversa (orden de la casa, 2026-12-19)

La casa aprobó la forma directa y ensanchó la propuesta del hueco 3: la pregunta inversa es la misma familia preguntada del otro lado («¿cuándo termino?» contra «¿cuánto abono para terminar en tanto?»), y Faro debe responderla, no solo negarse. La corrección corrió sobre esta misma rama, con su propio pronóstico (`PRONOSTICO-CORRECCION.md`, subido en su propio commit 3ef5bf9 antes de tocar el código y antes de correr nada).

**La forma inversa (`liquidacion_inversa`, forma propia de esta pieza).** La marca es `RE_INVERSA` en `texto.ts`: «cuánto tengo que / debo / necesito abonar o pagar», «cuánto abono», «how much do I need to / should I pay». Con esa marca la frase entra aunque no traiga la marca de la forma directa. El plazo lo lee `plazo.ts`, nuevo:

- **Conteo**: una cifra seguida de «meses»/«months» (×1) o «años»/«years» (×12), y el conteo sin cifra («in a year», «en un año», «en un mes»). Cero o no entero → falta `plazo` (dato nuevo en `tipos.ts`).
- **Mes nombrado** («para salir en diciembre», «by December»): los pagos se cuentan desde el mes siguiente a hoy hasta ese mes inclusive; si en el año en curso ese mes no queda después del mes de hoy, el plazo rueda al año siguiente y se declara en el resultado (`plazo.rueda`). Con año explícito no hay rueda: un mes ya pasado sale como falta `plazo`.
- **El abono** es la deuda entre el número de pagos, en centavos enteros **hacia arriba** (declarado: hacia abajo quedaría resto pasado el plazo). El último pago es lo que queda tras los pagos completos (deuda − abono × (pagos − 1)), menor o igual al abono, declarado; cuando la división es exacta, todos los pagos son iguales y el resultado lo dice. La regla del día es la de la forma directa (el pago k cae en hoy + k meses). El resultado calculado trae `forma: 'liquidacion_inversa'`, `abono.origen: 'plazo'` y el campo `plazo` entero; la falta trae la misma forma. Sin plazo sale la falta `plazo` con su motivo, en el lugar que el abono ocupa en el orden de faltas. La entidad, la deuda, la tasa y la cerca del interés se heredan de la forma directa sin cambios (medido: Banpro en la inversa sin tasa → falta `tasa` USD→NIO; con la tasa, 14,340.00 NIO en 5 meses → abono de 2,868.00 NIO exacto).

**La cerca en la forma directa.** En `leerAbono`, una cifra seguida de «meses» o «months» es un plazo y nunca se lee como abono: sale de las candidatas, y si era la única cifra el abono no se nombra (manda el ritmo del libro o su falta). Medido en prueba: «¿Cuándo termino de pagar la Visa en 12 meses?», sin marca inversa, sale al ritmo del libro (150.00, 32 pagos), no a 395 pagos; y una directa con abono nombrado y plazo al lado («abono 200 al mes durante 12 meses») sigue en 24 pagos.

**Pronóstico contra lo medido (la corrección)**

| | Pronóstico | Medido |
|---|---|---|
| Las 172 pruebas actuales | verdes, sin mover ninguna expectativa | **172: 156 pasan, 16 saltan, 0 fallan**, sin tocar ningún archivo de pruebas actual |
| `inversa.test.ts` (nuevo) | 18 pasan | **18 pasan** |
| Total en la rama | 190: 174 pasan, 16 saltan, 0 fallan | **190: 174 pasan, 16 saltan, 0 fallan**, exacto |
| Las tres frases del hueco 3 | Visa en 12 pagos de 394.75, exacto, último 2027-12-19 | exactas, las tres |
| Marta en 12 meses | abono 41.67, último 41.63 | exacto |
| Mes nombrado | diciembre rueda a 2027 (12 pagos); marzo con hoy 2027-01-15 no rueda (2 pagos, Carlos 750.00, 2027-03-15); diciembre de 2026 con año → falta `plazo` | exacto |
| Compilación estricta (`tsc --noEmit --strict`, módulo ES) | sin errores | sin errores |
| Sondas propias fuera de las pruebas | — | 6 de 6 exactas (Banpro con y sin tasa, Claro en 1 mes, la directa con plazo al lado, el plazo no entero en falta, «en un año») |

**El único fallo de la primera corrida, declarado**: 189 de 190, con la prueba de Lafise en falta `entidad` (««para» no está en el libro»): `palabrasDeEntidad` no traía «para» entre las palabras vacías, y la frase inversa de un libro de una sola deuda nombra a nadie y dice «para salir». La cura fue una palabra en `VACIAS` (`texto.ts`), sin tocar ninguna expectativa; la corrida final es la de la tabla. El pronóstico acertó los conteos y las cifras; falló en no prever ese hueco de las vacías, que queda registrado aquí.

**Del asiento** (asentado por la casa, sin cambio en esta corrección): la liquidación se consulta antes que la D1 de las derivadas cuando la frase pregunta por terminar de pagar una deuda; la forma inversa entra por esa misma puerta, porque su marca ya distingue la pregunta por el abono con plazo de la pregunta por el ritmo. El hueco de la D4 («¿cuánto deberé en marzo?») queda anotado para el asiento de las derivadas.

## Pronóstico contra lo medido

El pronóstico (`PRONOSTICO.md`) quedó registrado en el commit b0dc052 junto con el código y las pruebas, antes de correr nada.

| | Pronóstico | Medido |
|---|---|---|
| `liquidacion.test.ts`, `formas.test.ts`, `cercas.test.ts`, `frontera.test.ts` | 32 + 20 + 12 + 36 = 100: 84 pasan, 16 saltan | **100: 84 pasan, 16 saltan, 0 fallan**, exacto archivo por archivo |
| `cifras.test.ts` (la copia del reparto) | 13 pruebas | **72 pruebas, 72 pasan.** **Fallé el conteo**: conté a ojo los 13 `it(` del archivo, y varios están dentro de bucles. No es un fallo de conducta: la copia es idéntica a la del reparto. |
| Total en la rama | 113: 97 pasan, 16 saltan, 0 fallan | **172: 156 pasan, 16 saltan, 0 fallan** (la diferencia es solo ese conteo) |
| Junto a `duet/horizonte/` v1 y `duet/derivadas/` v2 | todas pasan | **172 de 172** |
| Las cifras de la P1 (Visa, Carlos, Black, Claro, Marta, Banpro, Lafise, la regla del día, cero, a favor) | las de la tabla | todas exactas |
| Las seis frases de liquidación en el horizonte | `supuesto` / `sin_marca`, una por una | exacto |
| Las seis en las derivadas | `supuesto`, `falta_dato` en la D1 (dos), `sin_forma` (dos) | exacto |
| La deuda a una fecha en las derivadas | `sin_forma` (dos), `falta_dato` en la proyección (dos) | exacto |

No hice ningún arreglo después de correr: el código es el del commit del pronóstico. Después de correr solo añadí este LEEME. Al escribirlo encontré el defecto de la pregunta inversa (hueco 3), que dejo declarado y sin arreglar.

## Lo que no verifiqué

- No corrí nada contra el libro real de la app ni contra datos reales: solo contra el libro sintético de prueba.
- No revisé el asiento: el módulo no enruta. Las fronteras con el horizonte y las derivadas se midieron en una copia de trabajo aparte, no subida, con `duet/horizonte/` (rama v1) y `duet/derivadas/` (rama v2) al lado.
- No probé los otros hermanos (contrafactuales, comparaciones, calculadora, reparto) contra las frases de liquidación. Por ejemplo, no medí si la C3 de comparaciones toma «¿Cuánto le debo a Carlos?»: esa frase sale de aquí como `sin_marca`.
- Compilé con TypeScript 5.9 en modo estricto en esa copia aparte (`tsc --noEmit --strict`, módulo ES), sin errores. TypeScript no está en el repo y no lo añadí.
- El constructor no certifica su obra: la revisión es de la casa.

## Cómo correr las pruebas

```sh
npx tsx --test "duet/liquidacion/*.test.ts"
```

Sin tocar `package.json`. Para medir la mitad de la frontera que corre en los vecinos, pon `duet/horizonte/` (rama duet/horizonte-v1) y `duet/derivadas/` (rama duet/derivadas-v2) al lado de `duet/liquidacion/` y corre lo mismo: las 16 pruebas que saltan se activan solas.

## Archivos

| Archivo | Qué es |
|---|---|
| `liquidacion.ts` | la forma P1: `responderLiquidacion(libro, pregunta, { hoy, tasas })`; con la corrección, también la forma inversa |
| `abono.ts` | el abono fijo de la frase: cifra, moneda y frecuencia; con la corrección, la cerca del plazo (la cifra seguida de «meses»/«months» no es abono) |
| `plazo.ts` | el plazo de la pregunta inversa: conteo y mes nombrado, con su rueda declarada (nuevo en la corrección) |
| `tipos.ts` | tipos planos del módulo |
| `texto.ts` | normalización, idioma, la marca de la liquidación, las marcas de los vecinos, la cerca del interés, la moneda pedida, las palabras de la entidad |
| `libro.ts` | lectura del libro, sumas con tasas dadas, las deudas del libro y sus líneas |
| `ritmo.ts` | la ventana y la división de la D1, y la regla de historial, para el ritmo de abonos |
| `fechas.ts` | aritmética de fechas (copia) |
| `cifras.ts`, `exacto.ts` | la lectura de cifras y la aritmética exacta (copia del reparto) |
| `libro-prueba.ts` | el libro de prueba declarado, sintético, y el libro de una sola deuda |
| `liquidacion.test.ts` | 32 pruebas de la forma: pagos, último pago, fechas, ritmo del libro, cero, a favor, faltas, nada se escribe |
| `formas.test.ts` | 20 pruebas: 10 formas dictadas, con y sin signos, en los dos idiomas |
| `cercas.test.ts` | 12 pruebas: la tasa de interés nombrada, el contrafactual, la frase sin marca |
| `frontera.test.ts` | 36 pruebas de las fronteras con el horizonte y la D4, en los dos sentidos (16 saltan sin los vecinos) |
| `cifras.test.ts` | 72 pruebas de la lectura de cifras copiada (copia del reparto) |
| `inversa.test.ts` | 18 pruebas de la corrección: las tres frases del hueco 3, el abono desde el plazo, el mes nombrado con y sin rueda, las faltas de plazo y las cercas heredadas, la cerca del plazo en la directa |
| `PRONOSTICO.md` | el pronóstico de la entrega, registrado antes de correr |
| `PRONOSTICO-CORRECCION.md` | el pronóstico de la corrección de la inversa, registrado en su propio commit antes de tocar el código |
| `LEEME.md` | este archivo |

## Salida completa de las pruebas en esta rama (sin `duet/horizonte/` ni `duet/derivadas/`)

```
$ npx tsx --test "duet/liquidacion/*.test.ts"
TAP version 13
# Subtest: la cerca del interés: la tasa nombrada sale con su motivo
    # Subtest: Si abono 200 al mes a la Visa con un interés del 3% mensual, ¿cuándo termino de pagarla?
    ok 1 - Si abono 200 al mes a la Visa con un interés del 3% mensual, ¿cuándo termino de pagarla?
      ---
      duration_ms: 8.605544
      type: 'test'
      ...
    # Subtest: Si abono 200 al mes a la Visa con un interés del 3% mensual, cuándo termino de pagarla
    ok 2 - Si abono 200 al mes a la Visa con un interés del 3% mensual, cuándo termino de pagarla
      ---
      duration_ms: 1.284449
      type: 'test'
      ...
    # Subtest: If I pay 200 a month on the Visa at 24% APR, when will it be paid off?
    ok 3 - If I pay 200 a month on the Visa at 24% APR, when will it be paid off?
      ---
      duration_ms: 0.170371
      type: 'test'
      ...
    # Subtest: If I pay 200 a month on the Visa at 24% APR, when will it be paid off
    ok 4 - If I pay 200 a month on the Visa at 24% APR, when will it be paid off
      ---
      duration_ms: 0.137032
      type: 'test'
      ...
    # Subtest: Abonando 200 al mes a la Visa, con su tasa de interés, ¿cuándo termino de pagarla?
    ok 5 - Abonando 200 al mes a la Visa, con su tasa de interés, ¿cuándo termino de pagarla?
      ---
      duration_ms: 0.104169
      type: 'test'
      ...
    # Subtest: Abonando 200 al mes a la Visa, con su tasa de interés, cuándo termino de pagarla
    ok 6 - Abonando 200 al mes a la Visa, con su tasa de interés, cuándo termino de pagarla
      ---
      duration_ms: 0.098959
      type: 'test'
      ...
    # Subtest: Paying 150 a month with interest, how long until I clear what I owe Carlos?
    ok 7 - Paying 150 a month with interest, how long until I clear what I owe Carlos?
      ---
      duration_ms: 1.258143
      type: 'test'
      ...
    # Subtest: Paying 150 a month with interest, how long until I clear what I owe Carlos
    ok 8 - Paying 150 a month with interest, how long until I clear what I owe Carlos
      ---
      duration_ms: 0.160308
      type: 'test'
      ...
    1..8
ok 1 - la cerca del interés: la tasa nombrada sale con su motivo
  ---
  duration_ms: 12.953249
  type: 'suite'
  ...
# Subtest: el contrafactual sale a los contrafactuales
    # Subtest: Si hubiera abonado 200 al mes a la Visa, ¿ya habría terminado de pagarla?
    ok 1 - Si hubiera abonado 200 al mes a la Visa, ¿ya habría terminado de pagarla?
      ---
      duration_ms: 0.356478
      type: 'test'
      ...
    # Subtest: If I had paid 200 a month, would the Visa be paid off by now?
    ok 2 - If I had paid 200 a month, would the Visa be paid off by now?
      ---
      duration_ms: 0.209765
      type: 'test'
      ...
    1..2
ok 2 - el contrafactual sale a los contrafactuales
  ---
  duration_ms: 0.681459
  type: 'suite'
  ...
# Subtest: sin la marca de la liquidación, la frase sale
    # Subtest: ¿Cuánto le debo a Carlos?
    ok 1 - ¿Cuánto le debo a Carlos?
      ---
      duration_ms: 3.893035
      type: 'test'
      ...
    # Subtest: How much do I owe on the Visa?
    ok 2 - How much do I owe on the Visa?
      ---
      duration_ms: 0.812253
      type: 'test'
      ...
    1..2
ok 3 - sin la marca de la liquidación, la frase sale
  ---
  duration_ms: 4.786053
  type: 'suite'
  ...
# Subtest: dígitos en español: punto de miles, coma decimal
    # Subtest: «2300» → 2300
    ok 1 - «2300» → 2300
      ---
      duration_ms: 0.984937
      type: 'test'
      ...
    # Subtest: «2.300» → 2300
    ok 2 - «2.300» → 2300
      ---
      duration_ms: 1.413125
      type: 'test'
      ...
    # Subtest: «2.300,50» → 2300.5
    ok 3 - «2.300,50» → 2300.5
      ---
      duration_ms: 5.902481
      type: 'test'
      ...
    # Subtest: «12,5» → 12.5
    ok 4 - «12,5» → 12.5
      ---
      duration_ms: 0.107381
      type: 'test'
      ...
    # Subtest: «1.000.000» → 1000000
    ok 5 - «1.000.000» → 1000000
      ---
      duration_ms: 0.064196
      type: 'test'
      ...
    # Subtest: «0,125» → 0.125
    ok 6 - «0,125» → 0.125
      ---
      duration_ms: 0.061024
      type: 'test'
      ...
    # Subtest: «12.5» → 12.5
    ok 7 - «12.5» → 12.5
      ---
      duration_ms: 0.062834
      type: 'test'
      ...
    # Subtest: «2.30» → 2.3
    ok 8 - «2.30» → 2.3
      ---
      duration_ms: 0.082559
      type: 'test'
      ...
    # Subtest: «0.150» → 0.15
    ok 9 - «0.150» → 0.15
      ---
      duration_ms: 0.140452
      type: 'test'
      ...
    # Subtest: «2,300» → coma_tres
    ok 10 - «2,300» → coma_tres
      ---
      duration_ms: 0.219697
      type: 'test'
      ...
    # Subtest: «2,300.50» → otro_idioma
    ok 11 - «2,300.50» → otro_idioma
      ---
      duration_ms: 0.062314
      type: 'test'
      ...
    # Subtest: «1,234,567» → otro_idioma
    ok 12 - «1,234,567» → otro_idioma
      ---
      duration_ms: 0.062298
      type: 'test'
      ...
    # Subtest: «12.3456» → otro_idioma
    ok 13 - «12.3456» → otro_idioma
      ---
      duration_ms: 0.033389
      type: 'test'
      ...
    1..13
ok 4 - dígitos en español: punto de miles, coma decimal
  ---
  duration_ms: 13.116095
  type: 'suite'
  ...
# Subtest: dígitos en inglés: coma de miles, punto decimal
    # Subtest: «2300» → 2300
    ok 1 - «2300» → 2300
      ---
      duration_ms: 0.109089
      type: 'test'
      ...
    # Subtest: «2,300» → 2300
    ok 2 - «2,300» → 2300
      ---
      duration_ms: 0.067168
      type: 'test'
      ...
    # Subtest: «2,300.50» → 2300.5
    ok 3 - «2,300.50» → 2300.5
      ---
      duration_ms: 0.049614
      type: 'test'
      ...
    # Subtest: «12.5» → 12.5
    ok 4 - «12.5» → 12.5
      ---
      duration_ms: 0.027442
      type: 'test'
      ...
    # Subtest: «1,000,000» → 1000000
    ok 5 - «1,000,000» → 1000000
      ---
      duration_ms: 0.024256
      type: 'test'
      ...
    # Subtest: «0.125» → 0.125
    ok 6 - «0.125» → 0.125
      ---
      duration_ms: 0.024082
      type: 'test'
      ...
    # Subtest: «12,5» → 12.5
    ok 7 - «12,5» → 12.5
      ---
      duration_ms: 0.024261
      type: 'test'
      ...
    # Subtest: «0,150» → 0.15
    ok 8 - «0,150» → 0.15
      ---
      duration_ms: 0.027929
      type: 'test'
      ...
    # Subtest: «2.300» → punto_tres
    ok 9 - «2.300» → punto_tres
      ---
      duration_ms: 0.028475
      type: 'test'
      ...
    # Subtest: «2.300,50» → otro_idioma
    ok 10 - «2.300,50» → otro_idioma
      ---
      duration_ms: 0.034315
      type: 'test'
      ...
    # Subtest: «1.234.567» → otro_idioma
    ok 11 - «1.234.567» → otro_idioma
      ---
      duration_ms: 0.027746
      type: 'test'
      ...
    1..11
ok 5 - dígitos en inglés: coma de miles, punto decimal
  ---
  duration_ms: 0.567134
  type: 'suite'
  ...
# Subtest: palabras en español
    # Subtest: «cero» = 0
    ok 1 - «cero» = 0
      ---
      duration_ms: 0.925412
      type: 'test'
      ...
    # Subtest: «uno» = 1
    ok 2 - «uno» = 1
      ---
      duration_ms: 0.227836
      type: 'test'
      ...
    # Subtest: «quince» = 15
    ok 3 - «quince» = 15
      ---
      duration_ms: 0.053212
      type: 'test'
      ...
    # Subtest: «veintiún» = 21
    ok 4 - «veintiún» = 21
      ---
      duration_ms: 0.065486
      type: 'test'
      ...
    # Subtest: «treinta y cinco» = 35
    ok 5 - «treinta y cinco» = 35
      ---
      duration_ms: 0.156235
      type: 'test'
      ...
    # Subtest: «cien» = 100
    ok 6 - «cien» = 100
      ---
      duration_ms: 0.05455
      type: 'test'
      ...
    # Subtest: «ciento veinte» = 120
    ok 7 - «ciento veinte» = 120
      ---
      duration_ms: 0.044084
      type: 'test'
      ...
    # Subtest: «ciento veinticinco» = 125
    ok 8 - «ciento veinticinco» = 125
      ---
      duration_ms: 0.037112
      type: 'test'
      ...
    # Subtest: «cuatrocientos cincuenta» = 450
    ok 9 - «cuatrocientos cincuenta» = 450
      ---
      duration_ms: 0.136068
      type: 'test'
      ...
    # Subtest: «mil» = 1000
    ok 10 - «mil» = 1000
      ---
      duration_ms: 0.050266
      type: 'test'
      ...
    # Subtest: «mil quinientos» = 1500
    ok 11 - «mil quinientos» = 1500
      ---
      duration_ms: 0.078052
      type: 'test'
      ...
    # Subtest: «dos mil trescientos» = 2300
    ok 12 - «dos mil trescientos» = 2300
      ---
      duration_ms: 0.05778
      type: 'test'
      ...
    # Subtest: «veintiún mil» = 21000
    ok 13 - «veintiún mil» = 21000
      ---
      duration_ms: 0.048372
      type: 'test'
      ...
    # Subtest: «cien mil» = 100000
    ok 14 - «cien mil» = 100000
      ---
      duration_ms: 0.031354
      type: 'test'
      ...
    # Subtest: «novecientos noventa y nueve mil novecientos noventa y nueve» = 999999
    ok 15 - «novecientos noventa y nueve mil novecientos noventa y nueve» = 999999
      ---
      duration_ms: 0.039733
      type: 'test'
      ...
    # Subtest: «un millón» = 1000000
    ok 16 - «un millón» = 1000000
      ---
      duration_ms: 0.629863
      type: 'test'
      ...
    # Subtest: «dos millones trescientos mil» = 2300000
    ok 17 - «dos millones trescientos mil» = 2300000
      ---
      duration_ms: 0.139281
      type: 'test'
      ...
    # Subtest: «un» y «una» solos son artículo, no cifra
    ok 18 - «un» y «una» solos son artículo, no cifra
      ---
      duration_ms: 0.27779
      type: 'test'
      ...
    # Subtest: «treinta cinco» (sin «y») son dos cifras, no treinta y cinco
    ok 19 - «treinta cinco» (sin «y») son dos cifras, no treinta y cinco
      ---
      duration_ms: 0.146829
      type: 'test'
      ...
    1..19
ok 6 - palabras en español
  ---
  duration_ms: 3.560019
  type: 'suite'
  ...
# Subtest: palabras en inglés
    # Subtest: «zero» = 0
    ok 1 - «zero» = 0
      ---
      duration_ms: 0.26808
      type: 'test'
      ...
    # Subtest: «one» = 1
    ok 2 - «one» = 1
      ---
      duration_ms: 0.0526
      type: 'test'
      ...
    # Subtest: «fifteen» = 15
    ok 3 - «fifteen» = 15
      ---
      duration_ms: 0.034395
      type: 'test'
      ...
    # Subtest: «twenty-five» = 25
    ok 4 - «twenty-five» = 25
      ---
      duration_ms: 0.543654
      type: 'test'
      ...
    # Subtest: «a hundred» = 100
    ok 5 - «a hundred» = 100
      ---
      duration_ms: 0.069525
      type: 'test'
      ...
    # Subtest: «one hundred twenty» = 120
    ok 6 - «one hundred twenty» = 120
      ---
      duration_ms: 0.052443
      type: 'test'
      ...
    # Subtest: «one hundred and twenty-five» = 125
    ok 7 - «one hundred and twenty-five» = 125
      ---
      duration_ms: 0.104248
      type: 'test'
      ...
    # Subtest: «four hundred fifty» = 450
    ok 8 - «four hundred fifty» = 450
      ---
      duration_ms: 0.062762
      type: 'test'
      ...
    # Subtest: «a thousand» = 1000
    ok 9 - «a thousand» = 1000
      ---
      duration_ms: 0.059059
      type: 'test'
      ...
    # Subtest: «two thousand three hundred» = 2300
    ok 10 - «two thousand three hundred» = 2300
      ---
      duration_ms: 0.092959
      type: 'test'
      ...
    # Subtest: «nine hundred ninety-nine thousand» = 999000
    ok 11 - «nine hundred ninety-nine thousand» = 999000
      ---
      duration_ms: 0.074146
      type: 'test'
      ...
    # Subtest: «one million» = 1000000
    ok 12 - «one million» = 1000000
      ---
      duration_ms: 0.060782
      type: 'test'
      ...
    # Subtest: «a» y «an» solos son artículo, no cifra
    ok 13 - «a» y «an» solos son artículo, no cifra
      ---
      duration_ms: 0.09517
      type: 'test'
      ...
    1..13
ok 7 - palabras en inglés
  ---
  duration_ms: 1.789733
  type: 'suite'
  ...
# Subtest: cifras mixtas y monedas
    # Subtest: «3 mil» (es) = 3000 
    ok 1 - «3 mil» (es) = 3000 
      ---
      duration_ms: 0.210328
      type: 'test'
      ...
    # Subtest: «2,5 millones» (es) = 2500000 
    ok 2 - «2,5 millones» (es) = 2500000 
      ---
      duration_ms: 0.07548
      type: 'test'
      ...
    # Subtest: «3 mil quinientos» (es) = 3500 
    ok 3 - «3 mil quinientos» (es) = 3500 
      ---
      duration_ms: 0.075866
      type: 'test'
      ...
    # Subtest: «2 thousand» (en) = 2000 
    ok 4 - «2 thousand» (en) = 2000 
      ---
      duration_ms: 0.052436
      type: 'test'
      ...
    # Subtest: «1.5 million» (en) = 1500000 
    ok 5 - «1.5 million» (en) = 1500000 
      ---
      duration_ms: 0.051189
      type: 'test'
      ...
    # Subtest: «$2,300» (en) = 2300 USD
    ok 6 - «$2,300» (en) = 2300 USD
      ---
      duration_ms: 0.109876
      type: 'test'
      ...
    # Subtest: «US$100» (en) = 100 USD
    ok 7 - «US$100» (en) = 100 USD
      ---
      duration_ms: 0.081033
      type: 'test'
      ...
    # Subtest: «C$ 2.300» (es) = 2300 NIO
    ok 8 - «C$ 2.300» (es) = 2300 NIO
      ---
      duration_ms: 0.059481
      type: 'test'
      ...
    # Subtest: «2.300 córdobas» (es) = 2300 NIO
    ok 9 - «2.300 córdobas» (es) = 2300 NIO
      ---
      duration_ms: 0.064846
      type: 'test'
      ...
    # Subtest: «mil dólares» (es) = 1000 USD
    ok 10 - «mil dólares» (es) = 1000 USD
      ---
      duration_ms: 0.061483
      type: 'test'
      ...
    # Subtest: «50 euros» (en) = 50 EUR
    ok 11 - «50 euros» (en) = 50 EUR
      ---
      duration_ms: 0.050232
      type: 'test'
      ...
    1..11
ok 8 - cifras mixtas y monedas
  ---
  duration_ms: 1.09436
  type: 'suite'
  ...
# Subtest: «por» frente a «por ciento»
    # Subtest: «15 por ciento de 2300» lleva la marca de porcentaje
    ok 1 - «15 por ciento de 2300» lleva la marca de porcentaje
      ---
      duration_ms: 0.168162
      type: 'test'
      ...
    # Subtest: «15 por 3» no lleva la marca de porcentaje
    ok 2 - «15 por 3» no lleva la marca de porcentaje
      ---
      duration_ms: 0.050905
      type: 'test'
      ...
    # Subtest: «15 por ciento veinte» no lleva la marca: es 15 por 120
    ok 3 - «15 por ciento veinte» no lleva la marca: es 15 por 120
      ---
      duration_ms: 0.051793
      type: 'test'
      ...
    # Subtest: «15 porciento de 2300» lleva la marca
    ok 4 - «15 porciento de 2300» lleva la marca
      ---
      duration_ms: 0.048655
      type: 'test'
      ...
    # Subtest: «20 per cent of 450» lleva la marca
    ok 5 - «20 per cent of 450» lleva la marca
      ---
      duration_ms: 0.053532
      type: 'test'
      ...
    1..5
ok 9 - «por» frente a «por ciento»
  ---
  duration_ms: 0.476431
  type: 'suite'
  ...
# Subtest: formas dictadas de la P1, con y sin signos
    # Subtest: «Si abono 200 al mes a la Visa, ¿cuándo termino de pagarla?» → 24 pagos, el último el 2028-12-19
    ok 1 - «Si abono 200 al mes a la Visa, ¿cuándo termino de pagarla?» → 24 pagos, el último el 2028-12-19
      ---
      duration_ms: 10.315722
      type: 'test'
      ...
    # Subtest: «Si abono 200 al mes a la Visa, cuándo termino de pagarla» → 24 pagos, el último el 2028-12-19
    ok 2 - «Si abono 200 al mes a la Visa, cuándo termino de pagarla» → 24 pagos, el último el 2028-12-19
      ---
      duration_ms: 3.89443
      type: 'test'
      ...
    # Subtest: «Abonándole 150 mensuales a lo de Carlos, ¿en cuántos meses salgo?» → 10 pagos, el último el 2027-10-19
    ok 3 - «Abonándole 150 mensuales a lo de Carlos, ¿en cuántos meses salgo?» → 10 pagos, el último el 2027-10-19
      ---
      duration_ms: 0.519814
      type: 'test'
      ...
    # Subtest: «Abonándole 150 mensuales a lo de Carlos, en cuántos meses salgo» → 10 pagos, el último el 2027-10-19
    ok 4 - «Abonándole 150 mensuales a lo de Carlos, en cuántos meses salgo» → 10 pagos, el último el 2027-10-19
      ---
      duration_ms: 0.637096
      type: 'test'
      ...
    # Subtest: «If I pay 200 a month on the Visa, when will it be paid off?» → 24 pagos, el último el 2028-12-19
    ok 5 - «If I pay 200 a month on the Visa, when will it be paid off?» → 24 pagos, el último el 2028-12-19
      ---
      duration_ms: 0.448015
      type: 'test'
      ...
    # Subtest: «If I pay 200 a month on the Visa, when will it be paid off» → 24 pagos, el último el 2028-12-19
    ok 6 - «If I pay 200 a month on the Visa, when will it be paid off» → 24 pagos, el último el 2028-12-19
      ---
      duration_ms: 0.361773
      type: 'test'
      ...
    # Subtest: «Paying 150 a month, how long until I clear what I owe Carlos?» → 10 pagos, el último el 2027-10-19
    ok 7 - «Paying 150 a month, how long until I clear what I owe Carlos?» → 10 pagos, el último el 2027-10-19
      ---
      duration_ms: 0.437079
      type: 'test'
      ...
    # Subtest: «Paying 150 a month, how long until I clear what I owe Carlos» → 10 pagos, el último el 2027-10-19
    ok 8 - «Paying 150 a month, how long until I clear what I owe Carlos» → 10 pagos, el último el 2027-10-19
      ---
      duration_ms: 0.54679
      type: 'test'
      ...
    # Subtest: «¿Cuándo termino de pagar la Visa?» → 32 pagos, el último el 2029-08-19
    ok 9 - «¿Cuándo termino de pagar la Visa?» → 32 pagos, el último el 2029-08-19
      ---
      duration_ms: 1.509537
      type: 'test'
      ...
    # Subtest: «Cuándo termino de pagar la Visa» → 32 pagos, el último el 2029-08-19
    ok 10 - «Cuándo termino de pagar la Visa» → 32 pagos, el último el 2029-08-19
      ---
      duration_ms: 4.671147
      type: 'test'
      ...
    # Subtest: «When will the Visa be paid off?» → 32 pagos, el último el 2029-08-19
    ok 11 - «When will the Visa be paid off?» → 32 pagos, el último el 2029-08-19
      ---
      duration_ms: 0.381562
      type: 'test'
      ...
    # Subtest: «When will the Visa be paid off» → 32 pagos, el último el 2029-08-19
    ok 12 - «When will the Visa be paid off» → 32 pagos, el último el 2029-08-19
      ---
      duration_ms: 0.371822
      type: 'test'
      ...
    # Subtest: «¿Cuándo salgo de la deuda con Carlos?» → 15 pagos, el último el 2028-03-19
    ok 13 - «¿Cuándo salgo de la deuda con Carlos?» → 15 pagos, el último el 2028-03-19
      ---
      duration_ms: 0.318763
      type: 'test'
      ...
    # Subtest: «Cuándo salgo de la deuda con Carlos» → 15 pagos, el último el 2028-03-19
    ok 14 - «Cuándo salgo de la deuda con Carlos» → 15 pagos, el último el 2028-03-19
      ---
      duration_ms: 0.289421
      type: 'test'
      ...
    # Subtest: «How many months until I pay off Carlos?» → 15 pagos, el último el 2028-03-19
    ok 15 - «How many months until I pay off Carlos?» → 15 pagos, el último el 2028-03-19
      ---
      duration_ms: 0.364714
      type: 'test'
      ...
    # Subtest: «How many months until I pay off Carlos» → 15 pagos, el último el 2028-03-19
    ok 16 - «How many months until I pay off Carlos» → 15 pagos, el último el 2028-03-19
      ---
      duration_ms: 0.345031
      type: 'test'
      ...
    # Subtest: «Pagando 200 dólares mensuales a la Visa, ¿en cuántos pagos la liquido?» → 24 pagos, el último el 2028-12-19
    ok 17 - «Pagando 200 dólares mensuales a la Visa, ¿en cuántos pagos la liquido?» → 24 pagos, el último el 2028-12-19
      ---
      duration_ms: 0.385371
      type: 'test'
      ...
    # Subtest: «Pagando 200 dólares mensuales a la Visa, en cuántos pagos la liquido» → 24 pagos, el último el 2028-12-19
    ok 18 - «Pagando 200 dólares mensuales a la Visa, en cuántos pagos la liquido» → 24 pagos, el último el 2028-12-19
      ---
      duration_ms: 0.355944
      type: 'test'
      ...
    # Subtest: «If I pay two hundred a month on the Visa, when will it be paid off?» → 24 pagos, el último el 2028-12-19
    ok 19 - «If I pay two hundred a month on the Visa, when will it be paid off?» → 24 pagos, el último el 2028-12-19
      ---
      duration_ms: 3.49862
      type: 'test'
      ...
    # Subtest: «If I pay two hundred a month on the Visa, when will it be paid off» → 24 pagos, el último el 2028-12-19
    ok 20 - «If I pay two hundred a month on the Visa, when will it be paid off» → 24 pagos, el último el 2028-12-19
      ---
      duration_ms: 0.41398
      type: 'test'
      ...
    1..20
ok 10 - formas dictadas de la P1, con y sin signos
  ---
  duration_ms: 31.239805
  type: 'suite'
  ...
# Subtest: frontera · el horizonte sale de la liquidación nombrando al horizonte
    # Subtest: «¿Cuándo se me acaba el dinero de la Chase?»
    ok 1 - «¿Cuándo se me acaba el dinero de la Chase?»
      ---
      duration_ms: 9.129266
      type: 'test'
      ...
    # Subtest: «Cuándo se me acaba el dinero de la Chase»
    ok 2 - «Cuándo se me acaba el dinero de la Chase»
      ---
      duration_ms: 1.204061
      type: 'test'
      ...
    # Subtest: «¿Hasta cuándo me alcanza el sueldo?»
    ok 3 - «¿Hasta cuándo me alcanza el sueldo?»
      ---
      duration_ms: 0.138642
      type: 'test'
      ...
    # Subtest: «Hasta cuándo me alcanza el sueldo»
    ok 4 - «Hasta cuándo me alcanza el sueldo»
      ---
      duration_ms: 0.063609
      type: 'test'
      ...
    # Subtest: «How long will the money in my Chase account last?»
    ok 5 - «How long will the money in my Chase account last?»
      ---
      duration_ms: 0.09375
      type: 'test'
      ...
    # Subtest: «How long will the money in my Chase account last»
    ok 6 - «How long will the money in my Chase account last»
      ---
      duration_ms: 0.05199
      type: 'test'
      ...
    # Subtest: «When will my Banpro money run out?»
    ok 7 - «When will my Banpro money run out?»
      ---
      duration_ms: 0.046984
      type: 'test'
      ...
    # Subtest: «When will my Banpro money run out»
    ok 8 - «When will my Banpro money run out»
      ---
      duration_ms: 0.071689
      type: 'test'
      ...
    1..8
ok 11 - frontera · el horizonte sale de la liquidación nombrando al horizonte
  ---
  duration_ms: 14.246959
  type: 'suite'
  ...
# Subtest: frontera · la D4 sale de la liquidación nombrando a la D4
    # Subtest: «¿Cuánto deberé en la Visa en marzo?»
    ok 1 - «¿Cuánto deberé en la Visa en marzo?»
      ---
      duration_ms: 0.527237
      type: 'test'
      ...
    # Subtest: «Cuánto deberé en la Visa en marzo»
    ok 2 - «Cuánto deberé en la Visa en marzo»
      ---
      duration_ms: 0.241322
      type: 'test'
      ...
    # Subtest: «A este ritmo, ¿cuánto le deberé a Carlos en marzo?»
    ok 3 - «A este ritmo, ¿cuánto le deberé a Carlos en marzo?»
      ---
      duration_ms: 0.064884
      type: 'test'
      ...
    # Subtest: «A este ritmo, cuánto le deberé a Carlos en marzo»
    ok 4 - «A este ritmo, cuánto le deberé a Carlos en marzo»
      ---
      duration_ms: 0.043292
      type: 'test'
      ...
    # Subtest: «How much will I owe on the Visa in March?»
    ok 5 - «How much will I owe on the Visa in March?»
      ---
      duration_ms: 0.041892
      type: 'test'
      ...
    # Subtest: «How much will I owe on the Visa in March»
    ok 6 - «How much will I owe on the Visa in March»
      ---
      duration_ms: 0.034385
      type: 'test'
      ...
    # Subtest: «At this rate, how much will I still owe Carlos by March?»
    ok 7 - «At this rate, how much will I still owe Carlos by March?»
      ---
      duration_ms: 0.032651
      type: 'test'
      ...
    # Subtest: «At this rate, how much will I still owe Carlos by March»
    ok 8 - «At this rate, how much will I still owe Carlos by March»
      ---
      duration_ms: 0.031126
      type: 'test'
      ...
    1..8
ok 12 - frontera · la D4 sale de la liquidación nombrando a la D4
  ---
  duration_ms: 1.146835
  type: 'suite'
  ...
# Subtest: frontera · la liquidación con «a este ritmo» se queda en la liquidación
    # Subtest: «A este ritmo, ¿cuándo termino de pagar la Visa?»
    ok 1 - «A este ritmo, ¿cuándo termino de pagar la Visa?»
      ---
      duration_ms: 2.763043
      type: 'test'
      ...
    # Subtest: «A este ritmo, cuándo termino de pagar la Visa»
    ok 2 - «A este ritmo, cuándo termino de pagar la Visa»
      ---
      duration_ms: 0.746473
      type: 'test'
      ...
    # Subtest: «At this rate, when will the Visa be paid off?»
    ok 3 - «At this rate, when will the Visa be paid off?»
      ---
      duration_ms: 0.315632
      type: 'test'
      ...
    # Subtest: «At this rate, when will the Visa be paid off»
    ok 4 - «At this rate, when will the Visa be paid off»
      ---
      duration_ms: 0.400281
      type: 'test'
      ...
    1..4
ok 13 - frontera · la liquidación con «a este ritmo» se queda en la liquidación
  ---
  duration_ms: 4.318065
  type: 'suite'
  ...
# Subtest: frontera · en el horizonte, las frases de liquidación no salen calculadas
    # Subtest: «Si abono 200 al mes a la Visa, ¿cuándo termino de pagarla?» → no reconocida (supuesto)
    ok 1 - «Si abono 200 al mes a la Visa, ¿cuándo termino de pagarla?» → no reconocida (supuesto) # SKIP duet/horizonte/ no está en esta rama (main no lo trae); corre junto a ella para medir esta mitad
      ---
      duration_ms: 0.065773
      type: 'test'
      ...
    # Subtest: «Abonándole 150 mensuales a lo de Carlos, ¿en cuántos meses salgo?» → no reconocida (sin_marca)
    ok 2 - «Abonándole 150 mensuales a lo de Carlos, ¿en cuántos meses salgo?» → no reconocida (sin_marca) # SKIP duet/horizonte/ no está en esta rama (main no lo trae); corre junto a ella para medir esta mitad
      ---
      duration_ms: 0.03229
      type: 'test'
      ...
    # Subtest: «If I pay 200 a month on the Visa, when will it be paid off?» → no reconocida (supuesto)
    ok 3 - «If I pay 200 a month on the Visa, when will it be paid off?» → no reconocida (supuesto) # SKIP duet/horizonte/ no está en esta rama (main no lo trae); corre junto a ella para medir esta mitad
      ---
      duration_ms: 0.025096
      type: 'test'
      ...
    # Subtest: «Paying 150 a month, how long until I clear what I owe Carlos?» → no reconocida (sin_marca)
    ok 4 - «Paying 150 a month, how long until I clear what I owe Carlos?» → no reconocida (sin_marca) # SKIP duet/horizonte/ no está en esta rama (main no lo trae); corre junto a ella para medir esta mitad
      ---
      duration_ms: 0.023038
      type: 'test'
      ...
    # Subtest: «¿Cuándo termino de pagar la Visa?» → no reconocida (sin_marca)
    ok 5 - «¿Cuándo termino de pagar la Visa?» → no reconocida (sin_marca) # SKIP duet/horizonte/ no está en esta rama (main no lo trae); corre junto a ella para medir esta mitad
      ---
      duration_ms: 0.024313
      type: 'test'
      ...
    # Subtest: «When will the Visa be paid off?» → no reconocida (sin_marca)
    ok 6 - «When will the Visa be paid off?» → no reconocida (sin_marca) # SKIP duet/horizonte/ no está en esta rama (main no lo trae); corre junto a ella para medir esta mitad
      ---
      duration_ms: 0.023906
      type: 'test'
      ...
    1..6
ok 14 - frontera · en el horizonte, las frases de liquidación no salen calculadas
  ---
  duration_ms: 0.305893
  type: 'suite'
  ...
# Subtest: frontera · en las derivadas, las frases de liquidación no salen calculadas ni como proyección
    # Subtest: «Si abono 200 al mes a la Visa, ¿cuándo termino de pagarla?» → no_reconocida (supuesto)
    ok 1 - «Si abono 200 al mes a la Visa, ¿cuándo termino de pagarla?» → no_reconocida (supuesto) # SKIP duet/derivadas/ no está en esta rama (main no lo trae); corre junto a ella para medir esta mitad
      ---
      duration_ms: 0.053309
      type: 'test'
      ...
    # Subtest: «Abonándole 150 mensuales a lo de Carlos, ¿en cuántos meses salgo?» → falta_dato (ritmo)
    ok 2 - «Abonándole 150 mensuales a lo de Carlos, ¿en cuántos meses salgo?» → falta_dato (ritmo) # SKIP duet/derivadas/ no está en esta rama (main no lo trae); corre junto a ella para medir esta mitad
      ---
      duration_ms: 0.022727
      type: 'test'
      ...
    # Subtest: «If I pay 200 a month on the Visa, when will it be paid off?» → no_reconocida (supuesto)
    ok 3 - «If I pay 200 a month on the Visa, when will it be paid off?» → no_reconocida (supuesto) # SKIP duet/derivadas/ no está en esta rama (main no lo trae); corre junto a ella para medir esta mitad
      ---
      duration_ms: 0.022142
      type: 'test'
      ...
    # Subtest: «Paying 150 a month, how long until I clear what I owe Carlos?» → falta_dato (ritmo)
    ok 4 - «Paying 150 a month, how long until I clear what I owe Carlos?» → falta_dato (ritmo) # SKIP duet/derivadas/ no está en esta rama (main no lo trae); corre junto a ella para medir esta mitad
      ---
      duration_ms: 0.023002
      type: 'test'
      ...
    # Subtest: «¿Cuándo termino de pagar la Visa?» → no_reconocida (sin_forma)
    ok 5 - «¿Cuándo termino de pagar la Visa?» → no_reconocida (sin_forma) # SKIP duet/derivadas/ no está en esta rama (main no lo trae); corre junto a ella para medir esta mitad
      ---
      duration_ms: 0.023426
      type: 'test'
      ...
    # Subtest: «When will the Visa be paid off?» → no_reconocida (sin_forma)
    ok 6 - «When will the Visa be paid off?» → no_reconocida (sin_forma) # SKIP duet/derivadas/ no está en esta rama (main no lo trae); corre junto a ella para medir esta mitad
      ---
      duration_ms: 0.02503
      type: 'test'
      ...
    1..6
ok 15 - frontera · en las derivadas, las frases de liquidación no salen calculadas ni como proyección
  ---
  duration_ms: 0.240404
  type: 'suite'
  ...
# Subtest: frontera · en las derivadas, la deuda a una fecha (medida, con el hueco reportado)
    # Subtest: «¿Cuánto deberé en la Visa en marzo?» → no_reconocida (sin_forma)
    ok 1 - «¿Cuánto deberé en la Visa en marzo?» → no_reconocida (sin_forma) # SKIP duet/derivadas/ no está en esta rama (main no lo trae); corre junto a ella para medir esta mitad
      ---
      duration_ms: 0.044412
      type: 'test'
      ...
    # Subtest: «A este ritmo, ¿cuánto le deberé a Carlos en marzo?» → falta_dato (proyeccion)
    ok 2 - «A este ritmo, ¿cuánto le deberé a Carlos en marzo?» → falta_dato (proyeccion) # SKIP duet/derivadas/ no está en esta rama (main no lo trae); corre junto a ella para medir esta mitad
      ---
      duration_ms: 0.022687
      type: 'test'
      ...
    # Subtest: «How much will I owe on the Visa in March?» → no_reconocida (sin_forma)
    ok 3 - «How much will I owe on the Visa in March?» → no_reconocida (sin_forma) # SKIP duet/derivadas/ no está en esta rama (main no lo trae); corre junto a ella para medir esta mitad
      ---
      duration_ms: 0.058202
      type: 'test'
      ...
    # Subtest: «At this rate, how much will I still owe Carlos by March?» → falta_dato (proyeccion)
    ok 4 - «At this rate, how much will I still owe Carlos by March?» → falta_dato (proyeccion) # SKIP duet/derivadas/ no está en esta rama (main no lo trae); corre junto a ella para medir esta mitad
      ---
      duration_ms: 0.071698
      type: 'test'
      ...
    1..4
ok 16 - frontera · en las derivadas, la deuda a una fecha (medida, con el hueco reportado)
  ---
  duration_ms: 0.256763
  type: 'suite'
  ...
# Subtest: liquidación con abono nombrado
    # Subtest: Visa con 200 al mes: deuda 4,737.00, 24 pagos, 23 de 200.00 y un último de 137.00, el 2028-12-19
    ok 1 - Visa con 200 al mes: deuda 4,737.00, 24 pagos, 23 de 200.00 y un último de 137.00, el 2028-12-19
      ---
      duration_ms: 10.738978
      type: 'test'
      ...
    # Subtest: el último pago menor se declara en el resumen, con la frase del interés
    ok 2 - el último pago menor se declara en el resumen, con la frase del interés
      ---
      duration_ms: 1.938292
      type: 'test'
      ...
    # Subtest: la línea futura de la Visa no entra, y se declara
    ok 3 - la línea futura de la Visa no entra, y se declara
      ---
      duration_ms: 0.500742
      type: 'test'
      ...
    # Subtest: el abono sin moneda se lee en la moneda de la deuda, declarado
    ok 4 - el abono sin moneda se lee en la moneda de la deuda, declarado
      ---
      duration_ms: 0.588037
      type: 'test'
      ...
    # Subtest: Carlos con 150 mensuales: 1,500.00 (un abono entra por su nota), 10 pagos exactos de 150.00, el 2027-10-19
    ok 5 - Carlos con 150 mensuales: 1,500.00 (un abono entra por su nota), 10 pagos exactos de 150.00, el 2027-10-19
      ---
      duration_ms: 0.625146
      type: 'test'
      ...
    # Subtest: Mastercard Black con 200 al mes: 500.00, 3 pagos, 2 de 200.00 y un último de 100.00, el 2027-03-19
    ok 6 - Mastercard Black con 200 al mes: 500.00, 3 pagos, 2 de 200.00 y un último de 100.00, el 2027-03-19
      ---
      duration_ms: 0.452763
      type: 'test'
      ...
    # Subtest: Claro: la deuda (120.00) es menor que el abono (200): un solo pago de 120.00, el 2027-01-19
    ok 7 - Claro: la deuda (120.00) es menor que el abono (200): un solo pago de 120.00, el 2027-01-19
      ---
      duration_ms: 0.5067
      type: 'test'
      ...
    # Subtest: Marta con 100 al mes (sin abonos en la ventana, pero la frase lo nombra): 5 pagos exactos, el 2027-05-19
    ok 8 - Marta con 100 al mes (sin abonos en la ventana, pero la frase lo nombra): 5 pagos exactos, el 2027-05-19
      ---
      duration_ms: 0.438383
      type: 'test'
      ...
    1..8
ok 17 - liquidación con abono nombrado
  ---
  duration_ms: 16.574592
  type: 'suite'
  ...
# Subtest: la fecha final y la regla del día
    # Subtest: con hoy = 2027-01-31, Carlos a 150: primer pago 2027-02-28, último 2027-11-30 (el mes sin día 31 toma su último día)
    ok 1 - con hoy = 2027-01-31, Carlos a 150: primer pago 2027-02-28, último 2027-11-30 (el mes sin día 31 toma su último día)
      ---
      duration_ms: 0.859994
      type: 'test'
      ...
    1..1
ok 18 - la fecha final y la regla del día
  ---
  duration_ms: 0.998925
  type: 'suite'
  ...
# Subtest: el abono tomado del ritmo del libro (la D1 copiada, declarada)
    # Subtest: Visa sin abono: 150.00 al mes (450.00 ÷ 3, del 2026-09-01 al 2026-11-30), 32 pagos, 31 de 150.00 y un último de 87.00, el 2029-08-19
    ok 1 - Visa sin abono: 150.00 al mes (450.00 ÷ 3, del 2026-09-01 al 2026-11-30), 32 pagos, 31 de 150.00 y un último de 87.00, el 2029-08-19
      ---
      duration_ms: 0.803284
      type: 'test'
      ...
    # Subtest: Carlos sin abono: 100.00 al mes (300.00 ÷ 3, uno por su nota), 15 pagos exactos, el 2028-03-19
    ok 2 - Carlos sin abono: 100.00 al mes (300.00 ÷ 3, uno por su nota), 15 pagos exactos, el 2028-03-19
      ---
      duration_ms: 4.891253
      type: 'test'
      ...
    # Subtest: Marta sin abono: no trae abonos en la ventana → falta el abono, sin otra ventana
    ok 3 - Marta sin abono: no trae abonos en la ventana → falta el abono, sin otra ventana
      ---
      duration_ms: 0.537323
      type: 'test'
      ...
    # Subtest: libro que no cubre la ventana: falta el abono, con el historial nombrado
    ok 4 - libro que no cubre la ventana: falta el abono, con el historial nombrado
      ---
      duration_ms: 0.441676
      type: 'test'
      ...
    1..4
ok 19 - el abono tomado del ritmo del libro (la D1 copiada, declarada)
  ---
  duration_ms: 6.808325
  type: 'suite'
  ...
# Subtest: la deuda en cero, a favor y la entidad sin deuda
    # Subtest: Luis: la deuda ya está en cero; se declara tal cual, sin pagos
    ok 1 - Luis: la deuda ya está en cero; se declara tal cual, sin pagos
      ---
      duration_ms: 0.30382
      type: 'test'
      ...
    # Subtest: Ana: abonado de más; la deuda queda negativa y el exceso (50.00) se nombra
    ok 2 - Ana: abonado de más; la deuda queda negativa y el exceso (50.00) se nombra
      ---
      duration_ms: 0.400554
      type: 'test'
      ...
    # Subtest: Luis en cero aunque la frase traiga un abono: no se inventan pagos
    ok 3 - Luis en cero aunque la frase traiga un abono: no se inventan pagos
      ---
      duration_ms: 0.327728
      type: 'test'
      ...
    # Subtest: Pedro: está en el libro, pero sin líneas de deuda → falta la deuda
    ok 4 - Pedro: está en el libro, pero sin líneas de deuda → falta la deuda
      ---
      duration_ms: 2.612207
      type: 'test'
      ...
    # Subtest: Roberto: no está en el libro → falta la entidad
    ok 5 - Roberto: no está en el libro → falta la entidad
      ---
      duration_ms: 0.346156
      type: 'test'
      ...
    # Subtest: Sofía: una línea de gasto en su cuenta → falta la deuda (no sé si sube o baja)
    ok 6 - Sofía: una línea de gasto en su cuenta → falta la deuda (no sé si sube o baja)
      ---
      duration_ms: 0.391605
      type: 'test'
      ...
    1..6
ok 20 - la deuda en cero, a favor y la entidad sin deuda
  ---
  duration_ms: 4.514588
  type: 'suite'
  ...
# Subtest: la entidad no nombrada o ambigua
    # Subtest: «Mastercard» casa con dos deudas → falta la entidad, con las dos
    ok 1 - «Mastercard» casa con dos deudas → falta la entidad, con las dos
      ---
      duration_ms: 0.266273
      type: 'test'
      ...
    # Subtest: «mi deuda» en un libro de diez deudas → falta la entidad, con las diez
    ok 2 - «mi deuda» en un libro de diez deudas → falta la entidad, con las diez
      ---
      duration_ms: 0.243868
      type: 'test'
      ...
    # Subtest: «mi deuda» en un libro de una sola deuda → Lafise, declarada: 750.00, 8 pagos, 7 de 100.00 y un último de 50.00, el 2027-08-19
    ok 3 - «mi deuda» en un libro de una sola deuda → Lafise, declarada: 750.00, 8 pagos, 7 de 100.00 y un último de 50.00, el 2027-08-19
      ---
      duration_ms: 0.338375
      type: 'test'
      ...
    1..3
ok 21 - la entidad no nombrada o ambigua
  ---
  duration_ms: 0.971293
  type: 'suite'
  ...
# Subtest: la moneda y la tasa
    # Subtest: Banpro sin tasa: falta la tasa USD→NIO
    ok 1 - Banpro sin tasa: falta la tasa USD→NIO
      ---
      duration_ms: 0.480342
      type: 'test'
      ...
    # Subtest: Banpro con la tasa al revés (NIO→USD) sola: sigue faltando USD→NIO, sin invertirla
    ok 2 - Banpro con la tasa al revés (NIO→USD) sola: sigue faltando USD→NIO, sin invertirla
      ---
      duration_ms: 1.106063
      type: 'test'
      ...
    # Subtest: Banpro con USD→NIO 36.6 y 3.000 córdobas al mes: 14,340.00 NIO, 5 pagos, 4 de 3,000.00 y un último de 2,340.00, el 2027-05-19
    ok 3 - Banpro con USD→NIO 36.6 y 3.000 córdobas al mes: 14,340.00 NIO, 5 pagos, 4 de 3,000.00 y un último de 2,340.00, el 2027-05-19
      ---
      duration_ms: 0.51143
      type: 'test'
      ...
    # Subtest: Banpro con abono de 100 dólares al mes y USD→NIO 36.6: abono 3,660.00 NIO, 4 pagos, 3 de 3,660.00 y un último de 3,360.00, el 2027-04-19
    ok 4 - Banpro con abono de 100 dólares al mes y USD→NIO 36.6: abono 3,660.00 NIO, 4 pagos, 3 de 3,660.00 y un último de 3,360.00, el 2027-04-19
      ---
      duration_ms: 0.427635
      type: 'test'
      ...
    # Subtest: Visa pedida en córdobas: falta la tasa USD→NIO
    ok 5 - Visa pedida en córdobas: falta la tasa USD→NIO
      ---
      duration_ms: 0.428843
      type: 'test'
      ...
    1..5
ok 22 - la moneda y la tasa
  ---
  duration_ms: 3.081584
  type: 'suite'
  ...
# Subtest: el abono de la frase que no se lee
    # Subtest: «1,500» en español es ambiguo → falta el abono
    ok 1 - «1,500» en español es ambiguo → falta el abono
      ---
      duration_ms: 0.377728
      type: 'test'
      ...
    # Subtest: un abono por semana → falta el abono al mes, sin convertirlo
    ok 2 - un abono por semana → falta el abono al mes, sin convertirlo
      ---
      duration_ms: 0.291813
      type: 'test'
      ...
    # Subtest: una cifra sin frecuencia → falta el abono
    ok 3 - una cifra sin frecuencia → falta el abono
      ---
      duration_ms: 0.660987
      type: 'test'
      ...
    1..3
ok 23 - el abono de la frase que no se lee
  ---
  duration_ms: 1.456269
  type: 'suite'
  ...
# Subtest: nada se asienta ni se escribe
    # Subtest: el libro de entrada queda igual
    ok 1 - el libro de entrada queda igual
      ---
      duration_ms: 2.913333
      type: 'test'
      ...
    # Subtest: sin «hoy» válido no hay respuesta: lanza TypeError (no lee el reloj)
    ok 2 - sin «hoy» válido no hay respuesta: lanza TypeError (no lee el reloj)
      ---
      duration_ms: 0.333008
      type: 'test'
      ...
    1..2
ok 24 - nada se asienta ni se escribe
  ---
  duration_ms: 3.315949
  type: 'suite'
  ...
1..24
# tests 172
# suites 24
# pass 156
# fail 0
# cancelled 0
# skipped 16
# todo 0
# duration_ms 522.108151
```

## Salida completa junto a `duet/horizonte/` v1 y `duet/derivadas/` v2 (copia de trabajo aparte, no subida)

```
$ npx tsx --test "duet/liquidacion/*.test.ts"
TAP version 13
# Subtest: la cerca del interés: la tasa nombrada sale con su motivo
    # Subtest: Si abono 200 al mes a la Visa con un interés del 3% mensual, ¿cuándo termino de pagarla?
    ok 1 - Si abono 200 al mes a la Visa con un interés del 3% mensual, ¿cuándo termino de pagarla?
      ---
      duration_ms: 7.016212
      type: 'test'
      ...
    # Subtest: Si abono 200 al mes a la Visa con un interés del 3% mensual, cuándo termino de pagarla
    ok 2 - Si abono 200 al mes a la Visa con un interés del 3% mensual, cuándo termino de pagarla
      ---
      duration_ms: 0.994298
      type: 'test'
      ...
    # Subtest: If I pay 200 a month on the Visa at 24% APR, when will it be paid off?
    ok 3 - If I pay 200 a month on the Visa at 24% APR, when will it be paid off?
      ---
      duration_ms: 0.130723
      type: 'test'
      ...
    # Subtest: If I pay 200 a month on the Visa at 24% APR, when will it be paid off
    ok 4 - If I pay 200 a month on the Visa at 24% APR, when will it be paid off
      ---
      duration_ms: 0.106601
      type: 'test'
      ...
    # Subtest: Abonando 200 al mes a la Visa, con su tasa de interés, ¿cuándo termino de pagarla?
    ok 5 - Abonando 200 al mes a la Visa, con su tasa de interés, ¿cuándo termino de pagarla?
      ---
      duration_ms: 0.133857
      type: 'test'
      ...
    # Subtest: Abonando 200 al mes a la Visa, con su tasa de interés, cuándo termino de pagarla
    ok 6 - Abonando 200 al mes a la Visa, con su tasa de interés, cuándo termino de pagarla
      ---
      duration_ms: 0.06117
      type: 'test'
      ...
    # Subtest: Paying 150 a month with interest, how long until I clear what I owe Carlos?
    ok 7 - Paying 150 a month with interest, how long until I clear what I owe Carlos?
      ---
      duration_ms: 0.055279
      type: 'test'
      ...
    # Subtest: Paying 150 a month with interest, how long until I clear what I owe Carlos
    ok 8 - Paying 150 a month with interest, how long until I clear what I owe Carlos
      ---
      duration_ms: 0.121316
      type: 'test'
      ...
    1..8
ok 1 - la cerca del interés: la tasa nombrada sale con su motivo
  ---
  duration_ms: 9.371269
  type: 'suite'
  ...
# Subtest: el contrafactual sale a los contrafactuales
    # Subtest: Si hubiera abonado 200 al mes a la Visa, ¿ya habría terminado de pagarla?
    ok 1 - Si hubiera abonado 200 al mes a la Visa, ¿ya habría terminado de pagarla?
      ---
      duration_ms: 0.21816
      type: 'test'
      ...
    # Subtest: If I had paid 200 a month, would the Visa be paid off by now?
    ok 2 - If I had paid 200 a month, would the Visa be paid off by now?
      ---
      duration_ms: 0.246744
      type: 'test'
      ...
    1..2
ok 2 - el contrafactual sale a los contrafactuales
  ---
  duration_ms: 0.551929
  type: 'suite'
  ...
# Subtest: sin la marca de la liquidación, la frase sale
    # Subtest: ¿Cuánto le debo a Carlos?
    ok 1 - ¿Cuánto le debo a Carlos?
      ---
      duration_ms: 4.903968
      type: 'test'
      ...
    # Subtest: How much do I owe on the Visa?
    ok 2 - How much do I owe on the Visa?
      ---
      duration_ms: 0.626188
      type: 'test'
      ...
    1..2
ok 3 - sin la marca de la liquidación, la frase sale
  ---
  duration_ms: 5.598921
  type: 'suite'
  ...
# Subtest: dígitos en español: punto de miles, coma decimal
    # Subtest: «2300» → 2300
    ok 1 - «2300» → 2300
      ---
      duration_ms: 0.771704
      type: 'test'
      ...
    # Subtest: «2.300» → 2300
    ok 2 - «2.300» → 2300
      ---
      duration_ms: 0.186561
      type: 'test'
      ...
    # Subtest: «2.300,50» → 2300.5
    ok 3 - «2.300,50» → 2300.5
      ---
      duration_ms: 0.079095
      type: 'test'
      ...
    # Subtest: «12,5» → 12.5
    ok 4 - «12,5» → 12.5
      ---
      duration_ms: 0.065729
      type: 'test'
      ...
    # Subtest: «1.000.000» → 1000000
    ok 5 - «1.000.000» → 1000000
      ---
      duration_ms: 0.054082
      type: 'test'
      ...
    # Subtest: «0,125» → 0.125
    ok 6 - «0,125» → 0.125
      ---
      duration_ms: 0.052392
      type: 'test'
      ...
    # Subtest: «12.5» → 12.5
    ok 7 - «12.5» → 12.5
      ---
      duration_ms: 0.055764
      type: 'test'
      ...
    # Subtest: «2.30» → 2.3
    ok 8 - «2.30» → 2.3
      ---
      duration_ms: 0.130897
      type: 'test'
      ...
    # Subtest: «0.150» → 0.15
    ok 9 - «0.150» → 0.15
      ---
      duration_ms: 0.174049
      type: 'test'
      ...
    # Subtest: «2,300» → coma_tres
    ok 10 - «2,300» → coma_tres
      ---
      duration_ms: 0.15792
      type: 'test'
      ...
    # Subtest: «2,300.50» → otro_idioma
    ok 11 - «2,300.50» → otro_idioma
      ---
      duration_ms: 0.040938
      type: 'test'
      ...
    # Subtest: «1,234,567» → otro_idioma
    ok 12 - «1,234,567» → otro_idioma
      ---
      duration_ms: 0.052182
      type: 'test'
      ...
    # Subtest: «12.3456» → otro_idioma
    ok 13 - «12.3456» → otro_idioma
      ---
      duration_ms: 0.030023
      type: 'test'
      ...
    1..13
ok 4 - dígitos en español: punto de miles, coma decimal
  ---
  duration_ms: 3.930894
  type: 'suite'
  ...
# Subtest: dígitos en inglés: coma de miles, punto decimal
    # Subtest: «2300» → 2300
    ok 1 - «2300» → 2300
      ---
      duration_ms: 0.095048
      type: 'test'
      ...
    # Subtest: «2,300» → 2300
    ok 2 - «2,300» → 2300
      ---
      duration_ms: 0.064095
      type: 'test'
      ...
    # Subtest: «2,300.50» → 2300.5
    ok 3 - «2,300.50» → 2300.5
      ---
      duration_ms: 0.092287
      type: 'test'
      ...
    # Subtest: «12.5» → 12.5
    ok 4 - «12.5» → 12.5
      ---
      duration_ms: 0.199007
      type: 'test'
      ...
    # Subtest: «1,000,000» → 1000000
    ok 5 - «1,000,000» → 1000000
      ---
      duration_ms: 0.031088
      type: 'test'
      ...
    # Subtest: «0.125» → 0.125
    ok 6 - «0.125» → 0.125
      ---
      duration_ms: 0.027779
      type: 'test'
      ...
    # Subtest: «12,5» → 12.5
    ok 7 - «12,5» → 12.5
      ---
      duration_ms: 0.075419
      type: 'test'
      ...
    # Subtest: «0,150» → 0.15
    ok 8 - «0,150» → 0.15
      ---
      duration_ms: 0.038563
      type: 'test'
      ...
    # Subtest: «2.300» → punto_tres
    ok 9 - «2.300» → punto_tres
      ---
      duration_ms: 0.028926
      type: 'test'
      ...
    # Subtest: «2.300,50» → otro_idioma
    ok 10 - «2.300,50» → otro_idioma
      ---
      duration_ms: 0.033923
      type: 'test'
      ...
    # Subtest: «1.234.567» → otro_idioma
    ok 11 - «1.234.567» → otro_idioma
      ---
      duration_ms: 0.024204
      type: 'test'
      ...
    1..11
ok 5 - dígitos en inglés: coma de miles, punto decimal
  ---
  duration_ms: 0.84102
  type: 'suite'
  ...
# Subtest: palabras en español
    # Subtest: «cero» = 0
    ok 1 - «cero» = 0
      ---
      duration_ms: 0.767793
      type: 'test'
      ...
    # Subtest: «uno» = 1
    ok 2 - «uno» = 1
      ---
      duration_ms: 0.118882
      type: 'test'
      ...
    # Subtest: «quince» = 15
    ok 3 - «quince» = 15
      ---
      duration_ms: 0.045543
      type: 'test'
      ...
    # Subtest: «veintiún» = 21
    ok 4 - «veintiún» = 21
      ---
      duration_ms: 0.05282
      type: 'test'
      ...
    # Subtest: «treinta y cinco» = 35
    ok 5 - «treinta y cinco» = 35
      ---
      duration_ms: 0.115031
      type: 'test'
      ...
    # Subtest: «cien» = 100
    ok 6 - «cien» = 100
      ---
      duration_ms: 0.04645
      type: 'test'
      ...
    # Subtest: «ciento veinte» = 120
    ok 7 - «ciento veinte» = 120
      ---
      duration_ms: 0.044883
      type: 'test'
      ...
    # Subtest: «ciento veinticinco» = 125
    ok 8 - «ciento veinticinco» = 125
      ---
      duration_ms: 0.036904
      type: 'test'
      ...
    # Subtest: «cuatrocientos cincuenta» = 450
    ok 9 - «cuatrocientos cincuenta» = 450
      ---
      duration_ms: 0.140569
      type: 'test'
      ...
    # Subtest: «mil» = 1000
    ok 10 - «mil» = 1000
      ---
      duration_ms: 0.05348
      type: 'test'
      ...
    # Subtest: «mil quinientos» = 1500
    ok 11 - «mil quinientos» = 1500
      ---
      duration_ms: 0.066909
      type: 'test'
      ...
    # Subtest: «dos mil trescientos» = 2300
    ok 12 - «dos mil trescientos» = 2300
      ---
      duration_ms: 0.038067
      type: 'test'
      ...
    # Subtest: «veintiún mil» = 21000
    ok 13 - «veintiún mil» = 21000
      ---
      duration_ms: 0.032669
      type: 'test'
      ...
    # Subtest: «cien mil» = 100000
    ok 14 - «cien mil» = 100000
      ---
      duration_ms: 0.035096
      type: 'test'
      ...
    # Subtest: «novecientos noventa y nueve mil novecientos noventa y nueve» = 999999
    ok 15 - «novecientos noventa y nueve mil novecientos noventa y nueve» = 999999
      ---
      duration_ms: 0.043852
      type: 'test'
      ...
    # Subtest: «un millón» = 1000000
    ok 16 - «un millón» = 1000000
      ---
      duration_ms: 0.03937
      type: 'test'
      ...
    # Subtest: «dos millones trescientos mil» = 2300000
    ok 17 - «dos millones trescientos mil» = 2300000
      ---
      duration_ms: 0.035692
      type: 'test'
      ...
    # Subtest: «un» y «una» solos son artículo, no cifra
    ok 18 - «un» y «una» solos son artículo, no cifra
      ---
      duration_ms: 0.141965
      type: 'test'
      ...
    # Subtest: «treinta cinco» (sin «y») son dos cifras, no treinta y cinco
    ok 19 - «treinta cinco» (sin «y») son dos cifras, no treinta y cinco
      ---
      duration_ms: 0.41635
      type: 'test'
      ...
    1..19
ok 6 - palabras en español
  ---
  duration_ms: 2.492599
  type: 'suite'
  ...
# Subtest: palabras en inglés
    # Subtest: «zero» = 0
    ok 1 - «zero» = 0
      ---
      duration_ms: 0.165838
      type: 'test'
      ...
    # Subtest: «one» = 1
    ok 2 - «one» = 1
      ---
      duration_ms: 0.039724
      type: 'test'
      ...
    # Subtest: «fifteen» = 15
    ok 3 - «fifteen» = 15
      ---
      duration_ms: 0.033205
      type: 'test'
      ...
    # Subtest: «twenty-five» = 25
    ok 4 - «twenty-five» = 25
      ---
      duration_ms: 0.036665
      type: 'test'
      ...
    # Subtest: «a hundred» = 100
    ok 5 - «a hundred» = 100
      ---
      duration_ms: 0.035443
      type: 'test'
      ...
    # Subtest: «one hundred twenty» = 120
    ok 6 - «one hundred twenty» = 120
      ---
      duration_ms: 0.080285
      type: 'test'
      ...
    # Subtest: «one hundred and twenty-five» = 125
    ok 7 - «one hundred and twenty-five» = 125
      ---
      duration_ms: 0.076951
      type: 'test'
      ...
    # Subtest: «four hundred fifty» = 450
    ok 8 - «four hundred fifty» = 450
      ---
      duration_ms: 0.036741
      type: 'test'
      ...
    # Subtest: «a thousand» = 1000
    ok 9 - «a thousand» = 1000
      ---
      duration_ms: 0.037894
      type: 'test'
      ...
    # Subtest: «two thousand three hundred» = 2300
    ok 10 - «two thousand three hundred» = 2300
      ---
      duration_ms: 0.038984
      type: 'test'
      ...
    # Subtest: «nine hundred ninety-nine thousand» = 999000
    ok 11 - «nine hundred ninety-nine thousand» = 999000
      ---
      duration_ms: 0.038069
      type: 'test'
      ...
    # Subtest: «one million» = 1000000
    ok 12 - «one million» = 1000000
      ---
      duration_ms: 0.032437
      type: 'test'
      ...
    # Subtest: «a» y «an» solos son artículo, no cifra
    ok 13 - «a» y «an» solos son artículo, no cifra
      ---
      duration_ms: 0.04999
      type: 'test'
      ...
    1..13
ok 7 - palabras en inglés
  ---
  duration_ms: 0.85298
  type: 'suite'
  ...
# Subtest: cifras mixtas y monedas
    # Subtest: «3 mil» (es) = 3000 
    ok 1 - «3 mil» (es) = 3000 
      ---
      duration_ms: 0.181954
      type: 'test'
      ...
    # Subtest: «2,5 millones» (es) = 2500000 
    ok 2 - «2,5 millones» (es) = 2500000 
      ---
      duration_ms: 0.049649
      type: 'test'
      ...
    # Subtest: «3 mil quinientos» (es) = 3500 
    ok 3 - «3 mil quinientos» (es) = 3500 
      ---
      duration_ms: 0.054453
      type: 'test'
      ...
    # Subtest: «2 thousand» (en) = 2000 
    ok 4 - «2 thousand» (en) = 2000 
      ---
      duration_ms: 0.033108
      type: 'test'
      ...
    # Subtest: «1.5 million» (en) = 1500000 
    ok 5 - «1.5 million» (en) = 1500000 
      ---
      duration_ms: 0.037589
      type: 'test'
      ...
    # Subtest: «$2,300» (en) = 2300 USD
    ok 6 - «$2,300» (en) = 2300 USD
      ---
      duration_ms: 0.053917
      type: 'test'
      ...
    # Subtest: «US$100» (en) = 100 USD
    ok 7 - «US$100» (en) = 100 USD
      ---
      duration_ms: 0.047708
      type: 'test'
      ...
    # Subtest: «C$ 2.300» (es) = 2300 NIO
    ok 8 - «C$ 2.300» (es) = 2300 NIO
      ---
      duration_ms: 0.038311
      type: 'test'
      ...
    # Subtest: «2.300 córdobas» (es) = 2300 NIO
    ok 9 - «2.300 córdobas» (es) = 2300 NIO
      ---
      duration_ms: 0.038096
      type: 'test'
      ...
    # Subtest: «mil dólares» (es) = 1000 USD
    ok 10 - «mil dólares» (es) = 1000 USD
      ---
      duration_ms: 0.036822
      type: 'test'
      ...
    # Subtest: «50 euros» (en) = 50 EUR
    ok 11 - «50 euros» (en) = 50 EUR
      ---
      duration_ms: 0.033405
      type: 'test'
      ...
    1..11
ok 8 - cifras mixtas y monedas
  ---
  duration_ms: 0.738113
  type: 'suite'
  ...
# Subtest: «por» frente a «por ciento»
    # Subtest: «15 por ciento de 2300» lleva la marca de porcentaje
    ok 1 - «15 por ciento de 2300» lleva la marca de porcentaje
      ---
      duration_ms: 0.098559
      type: 'test'
      ...
    # Subtest: «15 por 3» no lleva la marca de porcentaje
    ok 2 - «15 por 3» no lleva la marca de porcentaje
      ---
      duration_ms: 0.035479
      type: 'test'
      ...
    # Subtest: «15 por ciento veinte» no lleva la marca: es 15 por 120
    ok 3 - «15 por ciento veinte» no lleva la marca: es 15 por 120
      ---
      duration_ms: 0.072904
      type: 'test'
      ...
    # Subtest: «15 porciento de 2300» lleva la marca
    ok 4 - «15 porciento de 2300» lleva la marca
      ---
      duration_ms: 0.049091
      type: 'test'
      ...
    # Subtest: «20 per cent of 450» lleva la marca
    ok 5 - «20 per cent of 450» lleva la marca
      ---
      duration_ms: 0.039156
      type: 'test'
      ...
    1..5
ok 9 - «por» frente a «por ciento»
  ---
  duration_ms: 0.369585
  type: 'suite'
  ...
# Subtest: formas dictadas de la P1, con y sin signos
    # Subtest: «Si abono 200 al mes a la Visa, ¿cuándo termino de pagarla?» → 24 pagos, el último el 2028-12-19
    ok 1 - «Si abono 200 al mes a la Visa, ¿cuándo termino de pagarla?» → 24 pagos, el último el 2028-12-19
      ---
      duration_ms: 9.633734
      type: 'test'
      ...
    # Subtest: «Si abono 200 al mes a la Visa, cuándo termino de pagarla» → 24 pagos, el último el 2028-12-19
    ok 2 - «Si abono 200 al mes a la Visa, cuándo termino de pagarla» → 24 pagos, el último el 2028-12-19
      ---
      duration_ms: 2.356579
      type: 'test'
      ...
    # Subtest: «Abonándole 150 mensuales a lo de Carlos, ¿en cuántos meses salgo?» → 10 pagos, el último el 2027-10-19
    ok 3 - «Abonándole 150 mensuales a lo de Carlos, ¿en cuántos meses salgo?» → 10 pagos, el último el 2027-10-19
      ---
      duration_ms: 0.403033
      type: 'test'
      ...
    # Subtest: «Abonándole 150 mensuales a lo de Carlos, en cuántos meses salgo» → 10 pagos, el último el 2027-10-19
    ok 4 - «Abonándole 150 mensuales a lo de Carlos, en cuántos meses salgo» → 10 pagos, el último el 2027-10-19
      ---
      duration_ms: 0.435949
      type: 'test'
      ...
    # Subtest: «If I pay 200 a month on the Visa, when will it be paid off?» → 24 pagos, el último el 2028-12-19
    ok 5 - «If I pay 200 a month on the Visa, when will it be paid off?» → 24 pagos, el último el 2028-12-19
      ---
      duration_ms: 0.50071
      type: 'test'
      ...
    # Subtest: «If I pay 200 a month on the Visa, when will it be paid off» → 24 pagos, el último el 2028-12-19
    ok 6 - «If I pay 200 a month on the Visa, when will it be paid off» → 24 pagos, el último el 2028-12-19
      ---
      duration_ms: 0.327604
      type: 'test'
      ...
    # Subtest: «Paying 150 a month, how long until I clear what I owe Carlos?» → 10 pagos, el último el 2027-10-19
    ok 7 - «Paying 150 a month, how long until I clear what I owe Carlos?» → 10 pagos, el último el 2027-10-19
      ---
      duration_ms: 0.316162
      type: 'test'
      ...
    # Subtest: «Paying 150 a month, how long until I clear what I owe Carlos» → 10 pagos, el último el 2027-10-19
    ok 8 - «Paying 150 a month, how long until I clear what I owe Carlos» → 10 pagos, el último el 2027-10-19
      ---
      duration_ms: 0.40561
      type: 'test'
      ...
    # Subtest: «¿Cuándo termino de pagar la Visa?» → 32 pagos, el último el 2029-08-19
    ok 9 - «¿Cuándo termino de pagar la Visa?» → 32 pagos, el último el 2029-08-19
      ---
      duration_ms: 0.979386
      type: 'test'
      ...
    # Subtest: «Cuándo termino de pagar la Visa» → 32 pagos, el último el 2029-08-19
    ok 10 - «Cuándo termino de pagar la Visa» → 32 pagos, el último el 2029-08-19
      ---
      duration_ms: 0.552601
      type: 'test'
      ...
    # Subtest: «When will the Visa be paid off?» → 32 pagos, el último el 2029-08-19
    ok 11 - «When will the Visa be paid off?» → 32 pagos, el último el 2029-08-19
      ---
      duration_ms: 0.401116
      type: 'test'
      ...
    # Subtest: «When will the Visa be paid off» → 32 pagos, el último el 2029-08-19
    ok 12 - «When will the Visa be paid off» → 32 pagos, el último el 2029-08-19
      ---
      duration_ms: 0.300607
      type: 'test'
      ...
    # Subtest: «¿Cuándo salgo de la deuda con Carlos?» → 15 pagos, el último el 2028-03-19
    ok 13 - «¿Cuándo salgo de la deuda con Carlos?» → 15 pagos, el último el 2028-03-19
      ---
      duration_ms: 0.292874
      type: 'test'
      ...
    # Subtest: «Cuándo salgo de la deuda con Carlos» → 15 pagos, el último el 2028-03-19
    ok 14 - «Cuándo salgo de la deuda con Carlos» → 15 pagos, el último el 2028-03-19
      ---
      duration_ms: 0.33676
      type: 'test'
      ...
    # Subtest: «How many months until I pay off Carlos?» → 15 pagos, el último el 2028-03-19
    ok 15 - «How many months until I pay off Carlos?» → 15 pagos, el último el 2028-03-19
      ---
      duration_ms: 0.28628
      type: 'test'
      ...
    # Subtest: «How many months until I pay off Carlos» → 15 pagos, el último el 2028-03-19
    ok 16 - «How many months until I pay off Carlos» → 15 pagos, el último el 2028-03-19
      ---
      duration_ms: 0.416034
      type: 'test'
      ...
    # Subtest: «Pagando 200 dólares mensuales a la Visa, ¿en cuántos pagos la liquido?» → 24 pagos, el último el 2028-12-19
    ok 17 - «Pagando 200 dólares mensuales a la Visa, ¿en cuántos pagos la liquido?» → 24 pagos, el último el 2028-12-19
      ---
      duration_ms: 0.396184
      type: 'test'
      ...
    # Subtest: «Pagando 200 dólares mensuales a la Visa, en cuántos pagos la liquido» → 24 pagos, el último el 2028-12-19
    ok 18 - «Pagando 200 dólares mensuales a la Visa, en cuántos pagos la liquido» → 24 pagos, el último el 2028-12-19
      ---
      duration_ms: 0.323486
      type: 'test'
      ...
    # Subtest: «If I pay two hundred a month on the Visa, when will it be paid off?» → 24 pagos, el último el 2028-12-19
    ok 19 - «If I pay two hundred a month on the Visa, when will it be paid off?» → 24 pagos, el último el 2028-12-19
      ---
      duration_ms: 1.380045
      type: 'test'
      ...
    # Subtest: «If I pay two hundred a month on the Visa, when will it be paid off» → 24 pagos, el último el 2028-12-19
    ok 20 - «If I pay two hundred a month on the Visa, when will it be paid off» → 24 pagos, el último el 2028-12-19
      ---
      duration_ms: 0.345727
      type: 'test'
      ...
    1..20
ok 10 - formas dictadas de la P1, con y sin signos
  ---
  duration_ms: 21.628731
  type: 'suite'
  ...
# Subtest: frontera · el horizonte sale de la liquidación nombrando al horizonte
    # Subtest: «¿Cuándo se me acaba el dinero de la Chase?»
    ok 1 - «¿Cuándo se me acaba el dinero de la Chase?»
      ---
      duration_ms: 13.069859
      type: 'test'
      ...
    # Subtest: «Cuándo se me acaba el dinero de la Chase»
    ok 2 - «Cuándo se me acaba el dinero de la Chase»
      ---
      duration_ms: 1.287343
      type: 'test'
      ...
    # Subtest: «¿Hasta cuándo me alcanza el sueldo?»
    ok 3 - «¿Hasta cuándo me alcanza el sueldo?»
      ---
      duration_ms: 0.103303
      type: 'test'
      ...
    # Subtest: «Hasta cuándo me alcanza el sueldo»
    ok 4 - «Hasta cuándo me alcanza el sueldo»
      ---
      duration_ms: 0.066323
      type: 'test'
      ...
    # Subtest: «How long will the money in my Chase account last?»
    ok 5 - «How long will the money in my Chase account last?»
      ---
      duration_ms: 0.094205
      type: 'test'
      ...
    # Subtest: «How long will the money in my Chase account last»
    ok 6 - «How long will the money in my Chase account last»
      ---
      duration_ms: 0.059075
      type: 'test'
      ...
    # Subtest: «When will my Banpro money run out?»
    ok 7 - «When will my Banpro money run out?»
      ---
      duration_ms: 0.048454
      type: 'test'
      ...
    # Subtest: «When will my Banpro money run out»
    ok 8 - «When will my Banpro money run out»
      ---
      duration_ms: 0.071832
      type: 'test'
      ...
    1..8
ok 11 - frontera · el horizonte sale de la liquidación nombrando al horizonte
  ---
  duration_ms: 15.758449
  type: 'suite'
  ...
# Subtest: frontera · la D4 sale de la liquidación nombrando a la D4
    # Subtest: «¿Cuánto deberé en la Visa en marzo?»
    ok 1 - «¿Cuánto deberé en la Visa en marzo?»
      ---
      duration_ms: 0.457581
      type: 'test'
      ...
    # Subtest: «Cuánto deberé en la Visa en marzo»
    ok 2 - «Cuánto deberé en la Visa en marzo»
      ---
      duration_ms: 0.228219
      type: 'test'
      ...
    # Subtest: «A este ritmo, ¿cuánto le deberé a Carlos en marzo?»
    ok 3 - «A este ritmo, ¿cuánto le deberé a Carlos en marzo?»
      ---
      duration_ms: 0.065302
      type: 'test'
      ...
    # Subtest: «A este ritmo, cuánto le deberé a Carlos en marzo»
    ok 4 - «A este ritmo, cuánto le deberé a Carlos en marzo»
      ---
      duration_ms: 0.044436
      type: 'test'
      ...
    # Subtest: «How much will I owe on the Visa in March?»
    ok 5 - «How much will I owe on the Visa in March?»
      ---
      duration_ms: 0.041353
      type: 'test'
      ...
    # Subtest: «How much will I owe on the Visa in March»
    ok 6 - «How much will I owe on the Visa in March»
      ---
      duration_ms: 0.085676
      type: 'test'
      ...
    # Subtest: «At this rate, how much will I still owe Carlos by March?»
    ok 7 - «At this rate, how much will I still owe Carlos by March?»
      ---
      duration_ms: 0.038081
      type: 'test'
      ...
    # Subtest: «At this rate, how much will I still owe Carlos by March»
    ok 8 - «At this rate, how much will I still owe Carlos by March»
      ---
      duration_ms: 0.033128
      type: 'test'
      ...
    1..8
ok 12 - frontera · la D4 sale de la liquidación nombrando a la D4
  ---
  duration_ms: 1.126935
  type: 'suite'
  ...
# Subtest: frontera · la liquidación con «a este ritmo» se queda en la liquidación
    # Subtest: «A este ritmo, ¿cuándo termino de pagar la Visa?»
    ok 1 - «A este ritmo, ¿cuándo termino de pagar la Visa?»
      ---
      duration_ms: 2.984286
      type: 'test'
      ...
    # Subtest: «A este ritmo, cuándo termino de pagar la Visa»
    ok 2 - «A este ritmo, cuándo termino de pagar la Visa»
      ---
      duration_ms: 0.651639
      type: 'test'
      ...
    # Subtest: «At this rate, when will the Visa be paid off?»
    ok 3 - «At this rate, when will the Visa be paid off?»
      ---
      duration_ms: 0.416917
      type: 'test'
      ...
    # Subtest: «At this rate, when will the Visa be paid off»
    ok 4 - «At this rate, when will the Visa be paid off»
      ---
      duration_ms: 0.36466
      type: 'test'
      ...
    1..4
ok 13 - frontera · la liquidación con «a este ritmo» se queda en la liquidación
  ---
  duration_ms: 4.517454
  type: 'suite'
  ...
# Subtest: frontera · en el horizonte, las frases de liquidación no salen calculadas
    # Subtest: «Si abono 200 al mes a la Visa, ¿cuándo termino de pagarla?» → no reconocida (supuesto)
    ok 1 - «Si abono 200 al mes a la Visa, ¿cuándo termino de pagarla?» → no reconocida (supuesto)
      ---
      duration_ms: 51.466858
      type: 'test'
      ...
    # Subtest: «Abonándole 150 mensuales a lo de Carlos, ¿en cuántos meses salgo?» → no reconocida (sin_marca)
    ok 2 - «Abonándole 150 mensuales a lo de Carlos, ¿en cuántos meses salgo?» → no reconocida (sin_marca)
      ---
      duration_ms: 1.133551
      type: 'test'
      ...
    # Subtest: «If I pay 200 a month on the Visa, when will it be paid off?» → no reconocida (supuesto)
    ok 3 - «If I pay 200 a month on the Visa, when will it be paid off?» → no reconocida (supuesto)
      ---
      duration_ms: 0.384096
      type: 'test'
      ...
    # Subtest: «Paying 150 a month, how long until I clear what I owe Carlos?» → no reconocida (sin_marca)
    ok 4 - «Paying 150 a month, how long until I clear what I owe Carlos?» → no reconocida (sin_marca)
      ---
      duration_ms: 0.49374
      type: 'test'
      ...
    # Subtest: «¿Cuándo termino de pagar la Visa?» → no reconocida (sin_marca)
    ok 5 - «¿Cuándo termino de pagar la Visa?» → no reconocida (sin_marca)
      ---
      duration_ms: 0.306354
      type: 'test'
      ...
    # Subtest: «When will the Visa be paid off?» → no reconocida (sin_marca)
    ok 6 - «When will the Visa be paid off?» → no reconocida (sin_marca)
      ---
      duration_ms: 0.359786
      type: 'test'
      ...
    1..6
ok 14 - frontera · en el horizonte, las frases de liquidación no salen calculadas
  ---
  duration_ms: 54.386288
  type: 'suite'
  ...
# Subtest: frontera · en las derivadas, las frases de liquidación no salen calculadas ni como proyección
    # Subtest: «Si abono 200 al mes a la Visa, ¿cuándo termino de pagarla?» → no_reconocida (supuesto)
    ok 1 - «Si abono 200 al mes a la Visa, ¿cuándo termino de pagarla?» → no_reconocida (supuesto)
      ---
      duration_ms: 58.487721
      type: 'test'
      ...
    # Subtest: «Abonándole 150 mensuales a lo de Carlos, ¿en cuántos meses salgo?» → falta_dato (ritmo)
    ok 2 - «Abonándole 150 mensuales a lo de Carlos, ¿en cuántos meses salgo?» → falta_dato (ritmo)
      ---
      duration_ms: 5.009366
      type: 'test'
      ...
    # Subtest: «If I pay 200 a month on the Visa, when will it be paid off?» → no_reconocida (supuesto)
    ok 3 - «If I pay 200 a month on the Visa, when will it be paid off?» → no_reconocida (supuesto)
      ---
      duration_ms: 0.51318
      type: 'test'
      ...
    # Subtest: «Paying 150 a month, how long until I clear what I owe Carlos?» → falta_dato (ritmo)
    ok 4 - «Paying 150 a month, how long until I clear what I owe Carlos?» → falta_dato (ritmo)
      ---
      duration_ms: 1.365423
      type: 'test'
      ...
    # Subtest: «¿Cuándo termino de pagar la Visa?» → no_reconocida (sin_forma)
    ok 5 - «¿Cuándo termino de pagar la Visa?» → no_reconocida (sin_forma)
      ---
      duration_ms: 0.490807
      type: 'test'
      ...
    # Subtest: «When will the Visa be paid off?» → no_reconocida (sin_forma)
    ok 6 - «When will the Visa be paid off?» → no_reconocida (sin_forma)
      ---
      duration_ms: 0.370062
      type: 'test'
      ...
    1..6
ok 15 - frontera · en las derivadas, las frases de liquidación no salen calculadas ni como proyección
  ---
  duration_ms: 66.489608
  type: 'suite'
  ...
# Subtest: frontera · en las derivadas, la deuda a una fecha (medida, con el hueco reportado)
    # Subtest: «¿Cuánto deberé en la Visa en marzo?» → no_reconocida (sin_forma)
    ok 1 - «¿Cuánto deberé en la Visa en marzo?» → no_reconocida (sin_forma)
      ---
      duration_ms: 0.379742
      type: 'test'
      ...
    # Subtest: «A este ritmo, ¿cuánto le deberé a Carlos en marzo?» → falta_dato (proyeccion)
    ok 2 - «A este ritmo, ¿cuánto le deberé a Carlos en marzo?» → falta_dato (proyeccion)
      ---
      duration_ms: 4.134788
      type: 'test'
      ...
    # Subtest: «How much will I owe on the Visa in March?» → no_reconocida (sin_forma)
    ok 3 - «How much will I owe on the Visa in March?» → no_reconocida (sin_forma)
      ---
      duration_ms: 0.408772
      type: 'test'
      ...
    # Subtest: «At this rate, how much will I still owe Carlos by March?» → falta_dato (proyeccion)
    ok 4 - «At this rate, how much will I still owe Carlos by March?» → falta_dato (proyeccion)
      ---
      duration_ms: 1.261261
      type: 'test'
      ...
    1..4
ok 16 - frontera · en las derivadas, la deuda a una fecha (medida, con el hueco reportado)
  ---
  duration_ms: 6.360999
  type: 'suite'
  ...
# Subtest: liquidación con abono nombrado
    # Subtest: Visa con 200 al mes: deuda 4,737.00, 24 pagos, 23 de 200.00 y un último de 137.00, el 2028-12-19
    ok 1 - Visa con 200 al mes: deuda 4,737.00, 24 pagos, 23 de 200.00 y un último de 137.00, el 2028-12-19
      ---
      duration_ms: 11.163609
      type: 'test'
      ...
    # Subtest: el último pago menor se declara en el resumen, con la frase del interés
    ok 2 - el último pago menor se declara en el resumen, con la frase del interés
      ---
      duration_ms: 1.797651
      type: 'test'
      ...
    # Subtest: la línea futura de la Visa no entra, y se declara
    ok 3 - la línea futura de la Visa no entra, y se declara
      ---
      duration_ms: 0.45299
      type: 'test'
      ...
    # Subtest: el abono sin moneda se lee en la moneda de la deuda, declarado
    ok 4 - el abono sin moneda se lee en la moneda de la deuda, declarado
      ---
      duration_ms: 0.544595
      type: 'test'
      ...
    # Subtest: Carlos con 150 mensuales: 1,500.00 (un abono entra por su nota), 10 pagos exactos de 150.00, el 2027-10-19
    ok 5 - Carlos con 150 mensuales: 1,500.00 (un abono entra por su nota), 10 pagos exactos de 150.00, el 2027-10-19
      ---
      duration_ms: 0.593174
      type: 'test'
      ...
    # Subtest: Mastercard Black con 200 al mes: 500.00, 3 pagos, 2 de 200.00 y un último de 100.00, el 2027-03-19
    ok 6 - Mastercard Black con 200 al mes: 500.00, 3 pagos, 2 de 200.00 y un último de 100.00, el 2027-03-19
      ---
      duration_ms: 0.409712
      type: 'test'
      ...
    # Subtest: Claro: la deuda (120.00) es menor que el abono (200): un solo pago de 120.00, el 2027-01-19
    ok 7 - Claro: la deuda (120.00) es menor que el abono (200): un solo pago de 120.00, el 2027-01-19
      ---
      duration_ms: 0.556627
      type: 'test'
      ...
    # Subtest: Marta con 100 al mes (sin abonos en la ventana, pero la frase lo nombra): 5 pagos exactos, el 2027-05-19
    ok 8 - Marta con 100 al mes (sin abonos en la ventana, pero la frase lo nombra): 5 pagos exactos, el 2027-05-19
      ---
      duration_ms: 0.427742
      type: 'test'
      ...
    1..8
ok 17 - liquidación con abono nombrado
  ---
  duration_ms: 16.947449
  type: 'suite'
  ...
# Subtest: la fecha final y la regla del día
    # Subtest: con hoy = 2027-01-31, Carlos a 150: primer pago 2027-02-28, último 2027-11-30 (el mes sin día 31 toma su último día)
    ok 1 - con hoy = 2027-01-31, Carlos a 150: primer pago 2027-02-28, último 2027-11-30 (el mes sin día 31 toma su último día)
      ---
      duration_ms: 0.748068
      type: 'test'
      ...
    1..1
ok 18 - la fecha final y la regla del día
  ---
  duration_ms: 0.983814
  type: 'suite'
  ...
# Subtest: el abono tomado del ritmo del libro (la D1 copiada, declarada)
    # Subtest: Visa sin abono: 150.00 al mes (450.00 ÷ 3, del 2026-09-01 al 2026-11-30), 32 pagos, 31 de 150.00 y un último de 87.00, el 2029-08-19
    ok 1 - Visa sin abono: 150.00 al mes (450.00 ÷ 3, del 2026-09-01 al 2026-11-30), 32 pagos, 31 de 150.00 y un último de 87.00, el 2029-08-19
      ---
      duration_ms: 0.757028
      type: 'test'
      ...
    # Subtest: Carlos sin abono: 100.00 al mes (300.00 ÷ 3, uno por su nota), 15 pagos exactos, el 2028-03-19
    ok 2 - Carlos sin abono: 100.00 al mes (300.00 ÷ 3, uno por su nota), 15 pagos exactos, el 2028-03-19
      ---
      duration_ms: 1.488344
      type: 'test'
      ...
    # Subtest: Marta sin abono: no trae abonos en la ventana → falta el abono, sin otra ventana
    ok 3 - Marta sin abono: no trae abonos en la ventana → falta el abono, sin otra ventana
      ---
      duration_ms: 0.390793
      type: 'test'
      ...
    # Subtest: libro que no cubre la ventana: falta el abono, con el historial nombrado
    ok 4 - libro que no cubre la ventana: falta el abono, con el historial nombrado
      ---
      duration_ms: 0.453113
      type: 'test'
      ...
    1..4
ok 19 - el abono tomado del ritmo del libro (la D1 copiada, declarada)
  ---
  duration_ms: 3.210226
  type: 'suite'
  ...
# Subtest: la deuda en cero, a favor y la entidad sin deuda
    # Subtest: Luis: la deuda ya está en cero; se declara tal cual, sin pagos
    ok 1 - Luis: la deuda ya está en cero; se declara tal cual, sin pagos
      ---
      duration_ms: 0.301403
      type: 'test'
      ...
    # Subtest: Ana: abonado de más; la deuda queda negativa y el exceso (50.00) se nombra
    ok 2 - Ana: abonado de más; la deuda queda negativa y el exceso (50.00) se nombra
      ---
      duration_ms: 0.330174
      type: 'test'
      ...
    # Subtest: Luis en cero aunque la frase traiga un abono: no se inventan pagos
    ok 3 - Luis en cero aunque la frase traiga un abono: no se inventan pagos
      ---
      duration_ms: 0.35037
      type: 'test'
      ...
    # Subtest: Pedro: está en el libro, pero sin líneas de deuda → falta la deuda
    ok 4 - Pedro: está en el libro, pero sin líneas de deuda → falta la deuda
      ---
      duration_ms: 0.340697
      type: 'test'
      ...
    # Subtest: Roberto: no está en el libro → falta la entidad
    ok 5 - Roberto: no está en el libro → falta la entidad
      ---
      duration_ms: 0.280838
      type: 'test'
      ...
    # Subtest: Sofía: una línea de gasto en su cuenta → falta la deuda (no sé si sube o baja)
    ok 6 - Sofía: una línea de gasto en su cuenta → falta la deuda (no sé si sube o baja)
      ---
      duration_ms: 0.648157
      type: 'test'
      ...
    1..6
ok 20 - la deuda en cero, a favor y la entidad sin deuda
  ---
  duration_ms: 2.37559
  type: 'suite'
  ...
# Subtest: la entidad no nombrada o ambigua
    # Subtest: «Mastercard» casa con dos deudas → falta la entidad, con las dos
    ok 1 - «Mastercard» casa con dos deudas → falta la entidad, con las dos
      ---
      duration_ms: 0.314986
      type: 'test'
      ...
    # Subtest: «mi deuda» en un libro de diez deudas → falta la entidad, con las diez
    ok 2 - «mi deuda» en un libro de diez deudas → falta la entidad, con las diez
      ---
      duration_ms: 0.314681
      type: 'test'
      ...
    # Subtest: «mi deuda» en un libro de una sola deuda → Lafise, declarada: 750.00, 8 pagos, 7 de 100.00 y un último de 50.00, el 2027-08-19
    ok 3 - «mi deuda» en un libro de una sola deuda → Lafise, declarada: 750.00, 8 pagos, 7 de 100.00 y un último de 50.00, el 2027-08-19
      ---
      duration_ms: 0.299506
      type: 'test'
      ...
    1..3
ok 21 - la entidad no nombrada o ambigua
  ---
  duration_ms: 1.058776
  type: 'suite'
  ...
# Subtest: la moneda y la tasa
    # Subtest: Banpro sin tasa: falta la tasa USD→NIO
    ok 1 - Banpro sin tasa: falta la tasa USD→NIO
      ---
      duration_ms: 0.522174
      type: 'test'
      ...
    # Subtest: Banpro con la tasa al revés (NIO→USD) sola: sigue faltando USD→NIO, sin invertirla
    ok 2 - Banpro con la tasa al revés (NIO→USD) sola: sigue faltando USD→NIO, sin invertirla
      ---
      duration_ms: 0.402357
      type: 'test'
      ...
    # Subtest: Banpro con USD→NIO 36.6 y 3.000 córdobas al mes: 14,340.00 NIO, 5 pagos, 4 de 3,000.00 y un último de 2,340.00, el 2027-05-19
    ok 3 - Banpro con USD→NIO 36.6 y 3.000 córdobas al mes: 14,340.00 NIO, 5 pagos, 4 de 3,000.00 y un último de 2,340.00, el 2027-05-19
      ---
      duration_ms: 0.449052
      type: 'test'
      ...
    # Subtest: Banpro con abono de 100 dólares al mes y USD→NIO 36.6: abono 3,660.00 NIO, 4 pagos, 3 de 3,660.00 y un último de 3,360.00, el 2027-04-19
    ok 4 - Banpro con abono de 100 dólares al mes y USD→NIO 36.6: abono 3,660.00 NIO, 4 pagos, 3 de 3,660.00 y un último de 3,360.00, el 2027-04-19
      ---
      duration_ms: 0.49451
      type: 'test'
      ...
    # Subtest: Visa pedida en córdobas: falta la tasa USD→NIO
    ok 5 - Visa pedida en córdobas: falta la tasa USD→NIO
      ---
      duration_ms: 0.378234
      type: 'test'
      ...
    1..5
ok 22 - la moneda y la tasa
  ---
  duration_ms: 2.369322
  type: 'suite'
  ...
# Subtest: el abono de la frase que no se lee
    # Subtest: «1,500» en español es ambiguo → falta el abono
    ok 1 - «1,500» en español es ambiguo → falta el abono
      ---
      duration_ms: 0.371826
      type: 'test'
      ...
    # Subtest: un abono por semana → falta el abono al mes, sin convertirlo
    ok 2 - un abono por semana → falta el abono al mes, sin convertirlo
      ---
      duration_ms: 0.285531
      type: 'test'
      ...
    # Subtest: una cifra sin frecuencia → falta el abono
    ok 3 - una cifra sin frecuencia → falta el abono
      ---
      duration_ms: 0.969051
      type: 'test'
      ...
    1..3
ok 23 - el abono de la frase que no se lee
  ---
  duration_ms: 1.711485
  type: 'suite'
  ...
# Subtest: nada se asienta ni se escribe
    # Subtest: el libro de entrada queda igual
    ok 1 - el libro de entrada queda igual
      ---
      duration_ms: 1.841293
      type: 'test'
      ...
    # Subtest: sin «hoy» válido no hay respuesta: lanza TypeError (no lee el reloj)
    ok 2 - sin «hoy» válido no hay respuesta: lanza TypeError (no lee el reloj)
      ---
      duration_ms: 0.347657
      type: 'test'
      ...
    1..2
ok 24 - nada se asienta ni se escribe
  ---
  duration_ms: 2.25845
  type: 'suite'
  ...
1..24
# tests 172
# suites 24
# pass 172
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 610.85966
```
