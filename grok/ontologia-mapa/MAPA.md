# Mapa de la ontología viva del libro de Faro

Escrito contra el libro real: el árbol vivo de la app (`~/workspace/faro-130`, versión viva 1.3.991 al escribirlo), su modelo en `src/lib/faro/types.ts` y los destinos tal como el código los guarda. No se escribe contra el mapa del traslado ni contra lo que los lectores en sombra leen: donde una zona se nombra como hueco, la evidencia es del libro vivo o de las actas de la casa que lo midieron.

Es un mapa, no código y no propuesta: nombra lo que el libro puede nombrar hoy y lo que no puede, con su evidencia. Los modelos vienen después, contra este mapa y contra el censo del campo.

## 1. El libro hoy: una sola entidad de dinero y sus colecciones

### 1.1 La línea: la entidad universal del dinero

Todo el dinero del libro es una **línea** (`Line`, types.ts) guardada dentro de un mes: `LedgerState.months` es un mapa de `monthKey` a `{ lines: Line[] }`. No hay otra entidad de movimiento.

Lo que una línea puede nombrar:

- **Su clase**: `kind` en seis valores (`income-fixed`, `income-variable`, `expense-fixed`, `expense-variable`, `purchase`, `subscription`) y su grupo por la categoría (fijo o variable).
- **Su serie**: `seriesId` la ata a sus hermanas de otros meses; la recurrencia vive como instancias mensuales materializadas dentro de cada mes, no como una entidad aparte.
- **Su monto**: `amountMinor` en unidades menores y `currency`, que solo puede ser `NIO` o `USD`. Toda cifra del libro vive en una de esas dos monedas.
- **Su clasificación**: `categoryId` y `subId` sobre la escalera de la casa (Categoría, Tipo, Clase), y `partRef` cuando el gasto fue a un tipo y una clase del plan de un sobre.
- **Su cadencia**: `cadence` (semanal, quincenal, mensual, anual, o un intervalo `«n»d|w|m|y` desde la 1.3.76) y `nextDue`.
- **Sus días**: el mes que la guarda, `bookedOn`, `startedOn` y el historial de cargos (`history: Charge[]`, cada uno con su día). **Días, nunca horas** (ver el hueco 2.4).
- **Su procedencia**: `importId` (la llave exacta del estado de cuenta del que vino), `batch`, y la firma de autoría `by`/`byName` en libros compartidos.

### 1.2 Las relaciones que una línea puede declarar

La línea es también el único lugar donde el libro ata dinero con destinos:

- **Cuenta**: `sourceId` nombra el ítem del catálogo de clase `acct` por el que el dinero se movió; `via` nombra la cuenta de PayPal cuando el pago pasó por ella.
- **Traspaso**: `xfer` marca el movimiento entre cuentas propias (pago de tarjeta, PayPal y banco): se guarda inactivo y nunca cuenta en totales.
- **Deuda recibida**: `loanId` ata el abono a su `Loan`; `interestMinor` guarda, cuando se registró, la parte del abono que pagó interés (ausente = abono viejo sin desglose, y ningún total inventa uno).
- **Deuda prestada**: `lentId` ata el abono recibido a su `Lent`.
- **Tarjeta**: `cardId` marca el pago a una tarjeta (siempre traspaso); `rwCard` marca el canje de recompensas.
- **Persona**: `personId` (el gasto fue para alguien), `to` (el destinatario de una remesa), `occasionId` (la ocasión del regalo).
- **Reparto entre personas**: `split` (entre cuántos se repartió, con sus ids si se conocen), como lente del Asesor sobre la línea: los totales leen el bruto.
- **Libro compartido**: `fundedBy`, `declaration`, `declaredAccount` y `mirrorOf` nombran el dinero de otro miembro y el reflejo entre libros.
- **El otro extremo cambiario**: `srcMinor`/`srcCurrency` guardan lo que salió de la cuenta origen cuando un abono a tarjeta se oyó en otra moneda; la tasa implícita sale de los dos montos y jamás se crea una línea de diferencia cambiaria.
- **Fondo de ahorro**: `fund` (`saldo` o `aparte`) y `fundHost` declaran la naturaleza de la serie de ahorro y su cuenta anfitriona.
- **Descanso**: `rest` aparta la línea de toda lectura, con su período en `restingSpans`.

### 1.3 La estructura: lo que el libro declara sobre sí mismo

`Structure` guarda las **categorías** (con sus tipos y clases, su tope de presupuesto `capMinor`/`capCurrency` declarado por la persona y jamás inferido, y su clase flexible), las categorías de compra y el **catálogo**: tiendas, servicios de IA, suscripciones, **cuentas** (`kind: "acct"`) y seguros (con su plan `InsPlan`: prima, día o semana de cobro, cuenta de cargo; la póliza nunca es un activo y no tiene saldo).

Las cuentas del libro son ítems del catálogo: **nombre e icono, y nada más en el modelo** (ver el hueco 2.1). Su configuración de importación vive aparte, en `imports` (`ImportBook`: fuentes `BankSource` con sus tasas de recompensa por clase, reglas de comercio, mapas de columnas, pistas de pago aprendidas y saldos reales de recompensas anotados).

### 1.4 Las colecciones fuera de los meses

El `LedgerState` guarda, fuera de `months` y viajando con el libro, cada una con su regla de lectura:

- **Sobres** (`envelopes` + `envelopeEvents`): presupuestos con nombre, total y fechas, repartidos en partes y subpartes con ataduras a categorías; sus hechos (creado, renombrado, montos, ataduras, cierre) quedan en un registro separado que sobrevive al borrado del sobre. Ningún total del mes los lee.
- **Préstamos recibidos** (`loans: Loan[]`): prestamista, clase (simple o con interés), monto, `aprBps`, día en que se recibió, día de pago del mes; los abonos son líneas con `loanId`.
- **Dinero prestado** (`lent: Lent[]`): persona, clase, monto, tasa, inicio y día esperado de cobro; los abonos son líneas de ingreso con `lentId`.
- **Tarjetas** (`cards: CreditCard[]`): emisor, red, últimos cuatro, límite, día de vencimiento, `aprBps`, y **sus lecturas de saldo** (`snaps: CardSnap[]`: saldo, disponible, límite, mínimo, fecha de corte, guardadas para siempre, de la más vieja a la más nueva) y de recompensas (`rw: RewardSnap[]`).
- **Personas** (`people: Person[]`): nombre, cumpleaños, fechas anuales con su clase de ocasión y, desde la 1.3.544, su parentesco de la lista cerrada del Registro, que es lo que deja al Asesor contestar por «mi mamá». Las personas de remesa viven aparte (`remitPeople`).
- **El plan de deudas** (`debtPlan`): orden (avalancha o bola de nieve), cuánto al mes y su cadencia.
- **La bandeja de borradores** (`drafts`): dinero todavía no, fuera de los meses, invisible a todo total y al Asesor hasta que se asienta.
- **La papelera** (`trash`): borrar es mover; la línea cae con su mes y su fecha de borrado, se restaura con un toque y se purga a los 30 días.
- **Las listas-plan** (`plans`) y **los deseos** (`wishes`): la lista que al cerrar se vuelve folio intocable, y el deseo en cuarentena con su plazo propio guardado al nacer.
- **La Bitácora** (`logbook`): las fotos congeladas de los meses cerrados y las ediciones anuales; un documento, no dinero, que corregir el libro no reescribe.
- **Tus preguntas** (`askRecord: AskEntry[]`): cada intercambio completado con el Asesor, literal en los dos sentidos, con su día, su hora, la clave de la lectura que lo produjo y las cifras sobre las que se sostuvo. Certifica lo que el Asesor dijo, nunca lo que fue verdad. Sus lápidas sin contenido (`askRecordGone`) distinguen «eso ya no está» de «no me preguntaste nada».
- **Los resúmenes del día** (`resumenesDia`): un «Tu día en breve» por fecha, congelado en su primera presentación.
- **El libro compartido**: lápidas de líneas borradas (`tombstones`, el hecho firmado, nunca la línea), el mapa de financiación por categoría (`funding`) y los registros pasivos de quien se fue (`passiveRecords`, folios de historia).
- **El aprendizaje del Asesor** (`askPatterns`): las palabras del usuario para sus cosas, confirmadas por su toque; palabra a ciudadano, jamás una cifra.
- **Los ajustes** (`settings`): idioma, tema, modo de uso, **la moneda de exhibición y la tasa vigente** (`rateE4`, con su fuente y su fecha; ver el hueco 2.2), la moneda invitada de solo lectura, las horas del resumen y el plazo de los deseos.

### 1.5 El interés hoy: calculado, no guardado

El interés existe en el libro como **regla de cálculo**, no como destino: `Loan` y `Lent` guardan su tasa (`aprBps`, interés simple por el día desde `takenOn`/`startedOn`) y el motor lo compone al leer. La línea de deuda guarda `aprBps` y `balanceMinor` cuando la deuda vive como línea, y el abono guarda su desglose solo cuando se registró (`interestMinor`). Ninguna colección guarda el interés devengado de una deuda a una fecha (ver el hueco 2.3).

### 1.6 Las metas hoy: una serie de ahorro con blanco, sin plazo

Una meta en el libro vivo **es una serie de ahorro**: sus líneas llevan un `subId` que termina en `.meta` (la muestra del árbol: `f.ahorro.meta`), su blanco vive en la línea (`targetMinor`, en la moneda de la línea, fallo de Oscar del 2026-12-07: «la meta ES la línea; el bolsillo es su familia»), su naturaleza es la del fondo (`saldo` o `aparte`) y sus apartados son las líneas de la serie. La última fecha de apartado se deriva de sus líneas, y la extensión que la nombra ya está sellada en este círculo. Lo que la serie no tiene es **plazo** (ver el hueco 2.6).

## 2. Lo que el campo pide y el libro no puede nombrar

Cada hueco se nombra con su evidencia: qué lo pide, qué guarda hoy el libro en su lugar, y por qué eso no alcanza.

### 2.1 Saldos de cuentas — el destino ausente

- **Lo que se pide**: el saldo de una cuenta en un día («¿cuánto hay en el banco?»), y su historia.
- **Lo que el libro guarda**: la cuenta como ítem del catálogo (nombre e icono) y su configuración de importación. El único saldo guardado por lecturas es el de las **tarjetas** (`CardSnap`, con su tendencia y su sparkline reales). De una línea de deuda se guarda su `balanceMinor`; del fondo de ahorro «saldo», el saldo se **deriva** sumando sus líneas (`funds.ts: accountBalance`), no se lee de ninguna lectura guardada.
- **Por qué no alcanza**: no existe ninguna lectura de saldo de cuenta bancaria con su fecha. El saldo de una cuenta de banco solo puede salir de sumar líneas, y las líneas no cubren lo que el banco movió fuera del libro. Es uno de los cinco lectores que la ola de la 1.3.978 dejó en sombra «sin destino en el modelo del libro», y el plan lo nombra primero en el orden de evidencia.

### 2.2 Cambio — una sola tasa, sin historia

- **Lo que se pide**: la tasa de un día («¿a cómo estaba el dólar cuando…?»), y convertir con la tasa de entonces.
- **Lo que el libro guarda**: **una** tasa vigente en los ajustes (`rateE4`, con `rateSource` y `rateAsOf`), la de la moneda invitada en su capa de solo lectura (`guestRate`, que jamás entra en una línea ni en un total), y la tasa implícita de una sola clase de operación, guardada en la línea del abono a tarjeta oído en otra moneda (`srcMinor`/`srcCurrency`). Las monedas de línea son solo `NIO` y `USD`.
- **Por qué no alcanza**: no hay historia de tasas ni tasa por fecha ni por cuenta; la tasa de ayer se pierde cuando la de hoy la reemplaza. El lector de cambio de la 1.3.978 quedó en sombra por este destino ausente.

### 2.3 Intereses — la cifra que se calcula y no se guarda

- **Lo que se pide**: el interés devengado o pagado de una deuda a una fecha, como cifra del libro.
- **Lo que el libro guarda**: la tasa y el inicio (en `Loan`, `Lent` y las líneas de deuda), el desglose del abono cuando se registró (`interestMinor`; ausente en abonos viejos, y la casa manda que ningún total invente el desglose que falta), y la tasa que el banco mostró en una lectura de tarjeta (`CardSnap.aprBps`, sin cifra devengada).
- **Por qué no alcanza**: el interés devengado a una fecha no vive en ninguna colección: se compone al vuelo en cada lectura y no queda asentado en ninguna parte que un lector pueda citar como destino. El lector de intereses de la 1.3.978 quedó en sombra por este destino ausente.

### 2.4 Horas — el día sin hora

- **Lo que se pide**: la hora de los movimientos («¿a qué hora gasto más?»).
- **Lo que el libro guarda**: los movimientos llevan **días** (el mes, `bookedOn`, los días del historial de cargos). Las horas existen solo en los registros de hechos: la auditoría (`AuditEntry.at`), Tus preguntas (`AskEntry.at`), los hechos de los sobres y las lecturas de tarjeta llevan instante; y en dos ajustes (la hora de nacimiento del resumen, el plazo de los deseos en horas).
- **Por qué no alcanza**: la hora de un gasto no es un dato del libro: ninguna línea la guarda. El lector de horas de la 1.3.978 quedó en sombra por este destino ausente.

### 2.5 Duraciones — cuánto duró, sin dónde guardarlo

- **Lo que se pide**: la duración de las cosas (cuánto duró una suscripción, un viaje, un proyecto, una deuda).
- **Lo que el libro guarda**: duraciones solo como **cadencias** sobre líneas y como el plazo de un deseo (`waitHours` al nacer). El inicio de una serie se puede derivar de su primera línea y su fin de la última, cuando las hay; nada declara una duración ni la guarda como dato.
- **Por qué no alcanza**: no hay entidad ni campo de duración: lo que duró se infiere de extremos que el libro no promete (una serie archivada conserva su historia, pero su duración no es una cifra que el libro nombre). El lector de duraciones de la 1.3.978 quedó en sombra por este destino ausente.

### 2.6 Metas con plazo — el blanco sin fecha

- **Lo que se pide**: la meta con su fecha («¿llego a la meta para diciembre?»), y el consejo que avisa de la meta quieta contando desde su plazo.
- **Lo que el libro guarda**: la meta como serie de ahorro con blanco (`targetMinor`), naturaleza de fondo y apartados; el lector de metas del traslado lee una declaración con nombre, objetivo, inicio y **plazo** que el libro vivo nunca escribe, porque ningún campo de la línea ni de la serie guarda un plazo de meta (el `nextDue` de la línea es el próximo cobro de lo recurrente, no el plazo de una meta).
- **Por qué no alcanza**: la evidencia está medida en la app viva: el asiento de la meta sin movimiento (1.3.989) «hoy lee cero metas porque el libro no guarda declaraciones de meta con plazo; su suelo llega con el dato». El consejo sirve y lee cero: el destino no existe.

### 2.7 Frecuencias — el modelo que no existe

- **Lo que se pide**: la cadencia con intervalo como cosa del libro («esto sale cada diez días», «¿cada cuánto…?»), leída a través de los meses.
- **Lo que el libro guarda**: la cadencia como **una palabra sobre cada línea** (`cadence`, con sus fichas `freqPresets` y `freqCustom` en los ajustes del libro) y las instancias mensuales materializadas de cada serie dentro de su mes. No hay ninguna entidad de cadencia: la serie es un `seriesId` compartido por líneas, y su ritmo se lee contando instancias.
- **Por qué no alcanza**: una cadencia con intervalo que cruza meses (cada diez días, cada tres semanas) no tiene dónde vivir entera: vive partida en instancias por mes, y ningún destino guarda el intervalo como dato propio. El acta de la 1.3.978 lo dejó asentado: el lector de frecuencias «espera un modelo de cadencia con intervalo» — el modelo no existe, y este mapa lo nombra como modelo ausente, no como destino ausente.

### 2.8 Estado de sesión — lo dictado y lo contestado sin unidad

- **Lo que se pide**: lo que el núcleo puede guardar de **esta** sesión: qué se dictó, qué se contestó, y dónde termina una sesión y empieza otra.
- **Lo que el libro guarda**: los intercambios **completados** (Tus preguntas, con su clave y sus cifras), la bandeja de borradores (lo dictado y aún no asentado, fuera de los meses) y los patrones aprendidos. La lectura de la cadena del dictado (HILO) corre en sombra desde la 1.3.985: calcula su lectura en cada turno y la deja escrita en `sombraCadena` sin servir, y su acta declara que «su servicio espera la señal de frontera de sesión».
- **Por qué no alcanza**: el `LedgerState` no tiene ninguna entidad de sesión: ni id, ni apertura, ni cierre, ni la lista de lo dictado y lo contestado dentro de ella. La frontera de sesión no existe en el modelo, y sin ella la cadena no tiene contra qué servir.

## 3. Lo que este mapa deja nombrado

Ocho zonas, en el orden de evidencia del plan:

1. **Saldos** — destino ausente: ninguna lectura de saldo de cuenta bancaria con su fecha.
2. **Cambio** — destino ausente: una sola tasa vigente, sin historia ni tasa por fecha.
3. **Intereses** — destino ausente: el interés se calcula al vuelo y no se asienta en ninguna colección.
4. **Horas** — destino ausente: los movimientos llevan días, nunca horas.
5. **Duraciones** — destino ausente: ninguna entidad ni campo guarda cuánto duró algo.
6. **Metas con plazo** — la meta tiene blanco y no tiene plazo en ningún campo.
7. **Frecuencias** — el modelo ausente: la cadencia es una palabra por línea, sin entidad con intervalo.
8. **Estado de sesión** — la frontera ausente: el libro no guarda la sesión como unidad de lo dictado y lo contestado.

Contra este mapa, y contra el censo del paso 2 del plan, vienen los modelos: uno por zona, en este orden, cada uno con su puerta de entrada, su lector, su banco de frases y su criterio de muerte. Este mapa no propone ninguno todavía.
