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
| `libro-prueba.ts` | El libro sintético de las pruebas nuevas (el de la tajada 1 más gastos de gimnasio y café, y un préstamo y una compra para la forma 5). *(tajada 2)* |
| `contrafactual.test.ts` | Las 52 pruebas de la tajada 1, con su propio libro. Dos cambios, explicados en «Qué cambió». |
| `negado-cese.test.ts` | 40 pruebas: formas 5 y 6, sus especímenes, cercas y fronteras (2 del arreglo del cese). *(tajada 2)* |
| `leyes-casa.test.ts` | 8 pruebas de las respuestas de la casa: «pesos», remesa con dirección, base de la forma 4. *(tajada 2)* |
| `frase.test.ts` | 7 pruebas de las piezas de lectura y de fechas (tajada 1, sin cambios). |
| `contexto.test.ts` | 14 pruebas del campo de contexto de la casa. *(toque del 19 dic)* |
| `PRONOSTICO-toque-contexto.md` | El pronóstico del toque del contexto, registrado en su propio commit antes de correr. *(toque del 19 dic)* |

Uso:

```ts
import { responderContrafactual } from './duet/contrafactual/contrafactual.ts';
const r = responderContrafactual(libro, 'Si dejo de gastar en café, ¿cuánto ahorraría en tres meses?', { hoy: '2026-12-19' });
// r.estado === 'calculado' → r.hipotetica, r.real, r.diferencia, r.periodo, r.supuesto, r.pasos, r.declaraciones, r.resumen
// r.estado === 'falta_dato' → r.faltantes: [{ dato: 'hecho' | 'gasto' | 'historial' | 'tasa' | 'cuenta' | 'periodo' | …, detalle }]
```

## Qué cambió en la tajada 2 (rama duet/contrafactual-v2)

- **Formas nuevas:** 5 (el hecho que no ocurrió) en `negado.ts` y 6 (el cese) en `cese.ts`.
- **Piezas movidas:** lo común de las formas pasó de `contrafactual.ts` a `comun.ts` (contexto, formato, faltantes, cifra real, cuenta y saldo). La forma 2 usa ahora esas piezas; su cálculo no cambió.
- **`frase.ts`:** marcas negada y de cese, cláusula del supuesto, marcas de búsqueda, horizonte de la forma 6.
- **`libro.ts`:** la línea leída guarda la nota; signo de `remesa_recibida`, `remesa_enviada` y `remesa` sin dirección.
- **`tipos.ts`:** tipos `remesa_recibida` y `remesa_enviada`; formas `hecho_negado` y `cese`; faltantes `hecho`, `gasto`, `historial`.
- **Las 59 pruebas de la tajada 1 siguen verdes** (52 en `contrafactual.test.ts`, 7 en `frase.test.ts`). Cambié dos cosas en `contrafactual.test.ts`, y nada más:
  1. **Un dato del libro de prueba, no una expectativa:** la línea `remesa` de Chase pasa a `remesa_recibida`. Con la ley de la remesa, una `remesa` sin dirección ya no tiene signo y el saldo de Chase no se podría calcular; con la dirección, el saldo sigue siendo 4,150 y las 8 expectativas de la forma 2 quedan como estaban.
  2. **Una expectativa sí cambió (aprobado por la casa el 19 dic):** la prueba «contrafactual negativo queda fuera de la tajada» esperaba `forma_no_reconocida` para «Si no hubiera gastado en comida rápida…» y «If I hadn't bought coffee…». El encargo de la tajada 2 mete esas frases en la forma 5, así que ahora la prueba espera la forma 5 con el hecho como faltante (ninguna línea casa). Es la única expectativa tocada; si la casa prefiere otra salida para esas dos frases, se cambia ahí.
- **«Pesos»** queda como en la tajada 1 (ley de la casa, abajo).

## Arreglo del 19 dic (pedido por la casa tras aprobar la tajada 2)

- **Qué cambió:** en la forma 6, si ninguna línea de gasto del libro, en ninguna fecha, casa con la categoría, el resultado nombra primero el gasto que falta («El libro no trae ningún gasto de «zapatos», en ninguna fecha») y después el periodo o el historial que también falten. Antes, con un libro corto, salía solo el historial. Si la categoría sí tiene líneas pero ninguna en la ventana, sigue como estaba: falta el gasto de la ventana, con sus fechas.
- **Pruebas nuevas:** 2 en `negado-cese.test.ts` (categoría sin líneas con libro corto → `['gasto', 'historial']`; categoría con líneas solo fuera de la ventana → `['gasto']`).
- **Expectativas movidas por el arreglo: ninguna.** La prueba «el libro no trae ese gasto → lo dice» sigue esperando `['gasto']` y el nombre «zapatos»; solo cambió el texto del detalle, que la prueba no fija palabra por palabra.

## Toque del 19 dic: el campo de contexto (pedido por el asiento temprano)

**Qué no se tocó, por orden de la casa:** el abono contrafactual a la Visa (fila EN48) y el horizonte «por 6 meses» (filas ES22 y EN22) los cerca la casa en su puerta; el módulo no cambia para ellos.

### La forma del campo (propuesta)

```ts
// en Opciones, opcional:
contexto?: {
  monedaPorOmision?: string;                                   // p. ej. 'USD'
  puntoDeMedida?: { cuenta: string } | { medida: 'ahorro' | 'gasto' };
}
```

- **`monedaPorOmision`**: se aplica solo a un monto de la frase **sin moneda** («guardado 50 mensual», «a 15 la hora»), y solo si **todas** las líneas legibles del libro están en esa moneda. Si el libro trae otra moneda, no se usa y sigue faltando la moneda. «Pesos» no es un monto sin moneda: queda como `PESOS` y, sin tasa, falta la tasa (ley de la casa). Sirve en las formas 1, 2, 3 y en el monto de la forma 5.
- **`puntoDeMedida`**: se usa solo cuando la frase no dice dónde medir. Con `{ cuenta }`, en la forma 2 y en la forma 5 la cuenta se busca en el libro como si la frase la nombrara (si no está o casa con varias, falta la cuenta y se nombra). Con `{ medida: 'ahorro' | 'gasto' }`, solo en la forma 5. Una cuenta o un verbo de ahorro/gasto en la frase mandan sobre el contexto.
- **Todo uso del contexto se declara** en `declaraciones` («se usó …, la moneda por omisión que dio la casa», «se usó el punto de medida que dio la casa: Chase»). Sin `contexto`, el módulo se comporta igual que antes del toque.

### Pronóstico contra resultado

- **Pronóstico** (commit propio, antes de correr): 107 pruebas anteriores verdes y 0 expectativas movidas; 14 pruebas nuevas verdes; 121 de 121.
- **Corrida 1:** 120 de 121. Las 107 anteriores, verdes y sin mover nada. De las 14 nuevas falló 1, «la cuenta de la frase manda sobre la del contexto»: la frase de la prueba decía «en mi cuenta de Ahorro Demo», y el lector de la tajada 1 toma «de ahorro» como tipo de cuenta, así que el nombre quedó «demo» y casó con dos cuentas. El fallo es de la frase elegida para la prueba, no del campo nuevo.
- **Cura:** cambié la frase de esa prueba (ahora en inglés, «my Ahorro Demo account»), no el código; queda marcado en la prueba y el lector queda como hueco abajo.
- **Corrida 2:** 121 de 121; `tsc` estricto, 0 errores.

## Propuesta: la remesa por persona y mes (para que la casa falle)

El choque: en «Si no le hubiera mandado la remesa de noviembre a mi mamá…», «noviembre» puede ser la **fecha** de la línea o el **nombre** de la remesa; una remesa de noviembre pagada el 2 de diciembre tiene fecha de diciembre.

Propongo separar las dos marcas por la forma de la frase:

1. **Mes como periodo** — «en noviembre», «el mes pasado», «in November», «last month»: filtra por la **fecha** de la línea. Es lo que ya hacen las formas con periodo.
2. **Mes como nombre** — «la remesa de noviembre», «November's remittance», «la de noviembre»: el mes va pegado al sustantivo con «de» o con posesivo, y se busca como palabra en la **nota** de la línea, nunca en la fecha.
3. **Persona** — «a mi mamá», «to my mom»: siempre en cuenta/destino y nota, nunca en la fecha.
4. **Si el mes como nombre no aparece en ninguna nota:** no se pasa en silencio a la fecha. El resultado es `falta_dato: hecho` y nombra las dos lecturas, con la línea que tendría cada una: «ninguna nota dice "noviembre"; por fecha, la remesa a "mamá" de noviembre sería la del 2026-11-30».
5. **Las dos marcas a la vez** («la remesa de noviembre que mandé en diciembre»): las dos se aplican, cada una en su campo.
6. **La frecuencia** («si le hubiera mandado $100 al mes a mi mamá») no choca: «al mes» es frecuencia; la persona filtra la cifra real comparable (remesas enviadas a esa persona en el periodo). Hoy ninguna forma la calcula.

Alternativa más blanda para el punto 4, por si la casa la prefiere: si ninguna nota trae el mes y por fecha casa exactamente una línea de esa persona en ese mes, usar esa línea y declararlo. Mi propuesta es la estricta.

Pruebas que traería, si la casa la aprueba (sintéticas): mes como periodo; mes como nombre en la nota; mes como nombre sin nota que lo diga (falta, con las dos lecturas); las dos marcas a la vez; las mismas en inglés, con y sin signos.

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

Orden del reparto: cese en pasado («si hubiera dejado de…») → `forma_no_reconocida`; cese → forma 6; negada → forma 5; tarifa por hora o «tiempo extra/overtime» → forma 3; porcentaje → forma 4; frecuencia → forma 1; monto con verbo de depósito o mención de cuenta → forma 2; si no, `forma_no_reconocida`. Sin ninguna marca → `no_es_contrafactual`; ahí queda el plan futuro genérico («si guardo $50 al mes»), que es territorio de otra pieza de la app.

## Las cercas y dónde se prueban

| Cerca | Cómo se cumple | Prueba |
|---|---|---|
| No asienta ni modifica | Funciones puras; el libro se lee a una copia; el resultado es dato plano. | «no modifica la entrada» (tajadas 1 y 2), «no asienta» |
| No inventa datos | Cada factor ausente sale en `faltantes` (monto, moneda, horas, tarifa, periodo, cuenta, tasa, base, saldo, hecho, gasto, historial); varios a la vez se nombran todos. | cercas y faltas de cada forma |
| Nunca elige en silencio (forma 5) | Varias líneas casan → `falta_dato: hecho` con la lista; ninguna → con las marcas. | «varias líneas», «ninguna línea casa», «el monto desempata» |
| Monedas | Solo se usa una tasa exacta `de → a` dada en `opciones.tasas`; nunca se invierte ni se encadena. «Pesos» queda como `PESOS` y nunca se vuelve otra moneda (ley de la casa, abajo). | especímenes 2, moto sin tasa, «tasa al revés», tarifa en córdobas, ingresos y gasto en dos monedas |
| Periodo | Sale de la frase. Formas 1 y 4 sin periodo usan el mes en curso hasta hoy y lo declaran; forma 3 y forma 6 lo piden; «hasta ahora/hoy» sin inicio lo pide. La ventana de la forma 6 se declara siempre. `hoy` es parámetro obligatorio. | «sin periodo», «sin horizonte», «hoy es parámetro», «no lee el reloj» |
| Ninguna tasa de gasto inventada (forma 6) | La tasa sale solo de líneas asentadas; si no hay, `falta_dato: gasto` (nombrado primero si la categoría no tiene ninguna línea en el libro); si el libro no cubre la ventana, `falta_dato: historial`. | «el libro no trae ese gasto», «gasto antes que historial», «no cubre la ventana» |
| Bilingüe | Español e inglés, con y sin signos. | 32 corridas de especímenes (8 especímenes × 2 idiomas × con/sin signos) y variantes |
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
- `contexto` (opcional, toque del 19 dic): moneda por omisión y punto de medida, como se describe arriba.

## Huecos: dónde no conozco la ley de la casa

Cada uno está aislado en un solo lugar del código.

**Del encargo de la tajada 2**

1. **Categoría en la forma 5**: «si no hubiera gastado en comida rápida» casa con varias líneas y hoy se pregunta cuál, como pide la regla. ¿Quiere la casa que una categoría niegue todas sus líneas juntas (la suma)?
2. **Cuenta de origen en la forma 5**: el libro tiene un solo campo «cuenta o destino». Si el préstamo está asentado con destino «Carlos», no sé de qué cuenta salió y se pregunta. ¿El adaptador dará la cuenta de origen?
3. **Ventana de la forma 6**: ¿«completos del libro» son los tres meses antes del mes de hoy (lo que hace) o los tres últimos meses completos que el libro trae, aunque sean más viejos?
4. **«Tendría a fin de año» en la forma 6**: ¿lo dejado de gastar (lo que hace) o el saldo total más eso?
5. **Cese en pasado** («si hubiera dejado de gastar en café») queda fuera. ¿Es forma 5 por categoría, forma 6 hacia atrás, o una forma nueva?
6. **Verbos de cese**: solo gastar, pagar, comprar, pedir (y sus equivalentes en inglés). «Dejar de ir al gimnasio» queda fuera.

**Del toque del contexto (19 dic)**

7. **«Cuenta de ahorro X»**: el lector toma «de ahorro» como tipo de cuenta y lee el nombre desde X. Una cuenta llamada «Ahorro Demo», nombrada así en español, se lee como «demo». Viene de la tajada 1; no lo cambié.
8. **Punto de medida en otras formas**: hoy solo lo usan las formas 2 y 5. ¿Lo necesitan otras?
9. **Remesa por persona y mes**: propuesta arriba, pendiente del fallo de la casa.

**Que siguen abiertos de la tajada 1**

10. ¿Qué mide «cuánto hubiera tenido» en la forma 1: lo apartado (lo que hace) o el saldo total + lo apartado?
11. ¿Se puede usar la inversa de una tasa dada? (Hoy no.)
12. ¿El periodo por omisión es el mes en curso hasta hoy o hasta fin de mes?
13. ¿«Quincenal» es cada 15 días (lo que hace) o los días 15 y último?
14. En la forma 3 con «ahorrado», ¿todo lo ganado de más cuenta como ahorro?
15. Ahorro periódico con cuenta nombrada: hoy se ignora la cuenta.
16. Números en palabras: solo para horas, «últimos N meses/semanas» y horizontes (uno a veinte); no para montos.

Respondidos por la casa el 19 dic: «pesos» (nunca se convierte solo; sin tasa, falta la tasa), el signo de la remesa, la base de la forma 4, y la expectativa cambiada del contrafactual negativo (se queda; una expectativa vieja cambia solo cuando un encargo posterior mete la forma en alcance expresamente, marcado en la prueba y en el LEEME).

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
▶ contexto · moneda por omisión
  ✔ libro de una sola moneda: el monto sin moneda la toma, y se declara (15.756045ms)
  ✔ en inglés y sin signos, igual (1.285113ms)
  ✔ libro de dos monedas: no se usa, sigue faltando la moneda (0.470103ms)
  ✔ libro de una sola moneda distinta: no se usa (0.229467ms)
  ✔ «pesos» no es un monto sin moneda: sigue faltando la tasa PESOS→USD (5.001073ms)
  ✔ sin contexto, igual que antes del toque (0.308671ms)
  ✔ forma 3: la tarifa sin moneda toma la de la casa (1.804574ms)
✔ contexto · moneda por omisión (25.905026ms)
▶ contexto · punto de medida
  ✔ forma 2: la frase no dice la cuenta, se usa la de la casa, y se declara (2.273785ms)
  ✔ forma 2 en inglés (0.794742ms)
  ✔ la cuenta del contexto no está en el libro: falta la cuenta, y se nombra (1.484234ms)
  ✔ la cuenta de la frase manda sobre la del contexto (0.524432ms)
  ✔ forma 5: el préstamo a Carlos se mide en la cuenta de la casa (1.957441ms)
  ✔ forma 5: el punto de medida puede ser lo ahorrado (0.6129ms)
  ✔ no modifica la entrada, ni el contexto (0.843989ms)
✔ contexto · punto de medida (8.898869ms)
▶ forma 1 · ahorro periódico
  ✔ espécimen es (9.048829ms)
  ✔ espécimen es sin signos (1.198953ms)
  ✔ espécimen en (0.395738ms)
  ✔ espécimen en sin signos (0.246059ms)
  ✔ semanal desde octubre, real no disponible por ahorro en córdobas sin tasa (3.493185ms)
  ✔ semanal desde octubre con tasa NIO→USD dada: real disponible (1.135443ms)
  ✔ inglés, mensual este año, sin signo (0.42933ms)
  ✔ córdobas quincenal el mes pasado (0.397227ms)
  ✔ sin periodo: mes en curso hasta hoy, declarado (1.076543ms)
✔ forma 1 · ahorro periódico (18.801682ms)
▶ forma 2 · depósito único a una cuenta nombrada
  ✔ espécimen es: pesos sin tasa → falta la tasa (1.72184ms)
  ✔ espécimen es sin signos: pesos sin tasa → falta la tasa (0.608653ms)
  ✔ espécimen es con tasa dada (0.426158ms)
  ✔ espécimen en: pesos sin tasa → falta la tasa (0.622043ms)
  ✔ espécimen en sin signos: pesos sin tasa → falta la tasa (0.466993ms)
  ✔ espécimen en con tasa dada (0.310503ms)
  ✔ misma moneda, sin tasa necesaria (0.299357ms)
  ✔ una tasa dada al revés no se invierte (0.2826ms)
✔ forma 2 · depósito único a una cuenta nombrada (5.061017ms)
▶ forma 3 · ingreso hipotético
  ✔ espécimen es: faltan las horas (1.397511ms)
  ✔ espécimen es sin signos: faltan las horas (0.470531ms)
  ✔ espécimen en: faltan las horas (0.18122ms)
  ✔ espécimen en sin signos: faltan las horas (0.204061ms)
  ✔ con horas: ahorro real de la semana pasada hasta hoy más lo ganado de más (0.993649ms)
  ✔ inglés, horas en palabras, «earned» compara con ingresos de la semana (0.327285ms)
  ✔ horas por día sin número de días → falta horas (0.355405ms)
  ✔ sin tarifa → falta tarifa (0.279325ms)
  ✔ sin periodo → falta periodo (0.201079ms)
  ✔ tarifa en córdobas y ahorro en dólares sin tasa → falta tasa (0.230731ms)
✔ forma 3 · ingreso hipotético (4.956292ms)
▶ forma 4 · porcentaje de los ingresos
  ✔ espécimen es: mes en curso declarado (1.098934ms)
  ✔ espécimen es sin signos: mes en curso declarado (0.552958ms)
  ✔ espécimen en: mes en curso declarado (0.249906ms)
  ✔ espécimen en sin signos: mes en curso declarado (0.20332ms)
  ✔ ahorro del 10 % del sueldo el mes pasado (0.499202ms)
  ✔ inglés con símbolo % y sin signo (0.33172ms)
  ✔ ingresos en dos monedas sin tasa → falta tasa (0.311264ms)
  ✔ sin ingresos en el periodo → falta la base (0.261866ms)
✔ forma 4 · porcentaje de los ingresos (3.74ms)
▶ cercas
  ✔ moneda ausente en el monto → falta moneda (0.418959ms)
  ✔ cuenta desconocida → falta cuenta, con el nombre (0.359052ms)
  ✔ cuenta sin nombre → falta cuenta (0.417988ms)
  ✔ nombre que casa con dos cuentas → falta cuenta (0.330797ms)
  ✔ cuenta con línea de signo desconocido (préstamo) → falta saldo (0.367169ms)
  ✔ periodo ausente con «hasta ahora» sin inicio → falta periodo (0.24759ms)
  ✔ varios datos faltan a la vez → se nombran todos (0.273705ms)
  ✔ «hoy» es parámetro: otro hoy, otro periodo (1.05984ms)
  ✔ sin «hoy» o con «hoy» inválido lanza error en vez de leer el reloj (0.465008ms)
  ✔ no lee el reloj: Date() sin argumentos y Date.now() rotos no cambian nada (0.589448ms)
  ✔ no modifica la entrada (libro congelado y comparado byte a byte) (3.441693ms)
  ✔ no asienta: solo exporta funciones de cálculo y el resultado es dato plano (1.542059ms)
  ✔ líneas ilegibles quedan fuera y se declaran (0.282466ms)
✔ cercas (10.217406ms)
▶ lo que no es de esta familia
  ✔ pregunta de hecho, sin «si hubiera» (0.605762ms)
  ✔ hipotético futuro («si guardo…») no es contrafactual (0.092618ms)
  ✔ contrafactual negativo: fuera en la tajada 1, forma 5 desde la tajada 2 (1.955885ms)
  ✔ contrafactual sin ninguna de las cuatro formas (0.183939ms)
✔ lo que no es de esta familia (2.973345ms)
▶ números y montos
  ✔ formatos de número (0.821384ms)
  ✔ monedas (5.183518ms)
  ✔ porcentaje y horas (1.176282ms)
✔ números y montos (8.114743ms)
▶ fechas y periodos
  ✔ la semana va de lunes a domingo (0.494494ms)
  ✔ sumar meses recorta al último día (0.319336ms)
  ✔ periodos de la frase (4.868808ms)
  ✔ cuotas (0.4769ms)
✔ fechas y periodos (6.587247ms)
▶ «pesos»: nunca se convierte solo; sin tasa, falta la tasa
  ✔ ni con la cuenta en MXN: falta PESOS→MXN; con la tasa dada, calcula (14.293405ms)
  ✔ sin cuenta: falta la cuenta, no la moneda (1.116679ms)
  ✔ forma 1: la cifra queda en PESOS y la real pide su tasa (1.508758ms)
  ✔ una tasa dada al revés no se invierte (córdobas) (0.685835ms)
✔ «pesos»: nunca se convierte solo; sin tasa, falta la tasa (18.562728ms)
▶ remesa: el signo sale de la dirección
  ✔ recibida suma (0.375006ms)
  ✔ enviada resta (0.391148ms)
  ✔ sin dirección: falta el saldo, no se supone (0.374681ms)
✔ remesa: el signo sale de la dirección (1.488601ms)
▶ forma 4: la base son solo líneas de ingreso
  ✔ ventas y remesas recibidas no entran, y se declara (2.103952ms)
✔ forma 4: la base son solo líneas de ingreso (2.258707ms)
▶ forma 5 · el hecho que no ocurrió
  ✔ espécimen préstamo es: saldo de Chase más lo prestado (12.274239ms)
  ✔ espécimen préstamo es sin signos: saldo de Chase más lo prestado (1.997473ms)
  ✔ espécimen préstamo en: saldo de Chase más lo prestado (2.209937ms)
  ✔ espécimen préstamo en sin signos: saldo de Chase más lo prestado (0.462348ms)
  ✔ espécimen moto es: ahorro real más la compra (1.08654ms)
  ✔ espécimen moto es sin signos: ahorro real más la compra (0.462953ms)
  ✔ espécimen moto en: ahorro real más la compra (0.429033ms)
  ✔ espécimen moto en sin signos: ahorro real más la compra (0.399356ms)
  ✔ moto sin tasa NIO→USD → falta la tasa (el ahorro trae córdobas) (0.876495ms)
  ✔ moto medida como gasto: gasto real menos la compra (0.776484ms)
  ✔ marcas que casan con varias líneas → ambiguo, las nombra todas (0.652073ms)
  ✔ el monto desempata: una sola línea de café de 30 (0.40415ms)
  ✔ ninguna línea casa → falta el hecho, con las marcas (0.303106ms)
  ✔ las marcas se leen tal cual: una palabra que no está en la línea no casa (0.369426ms)
  ✔ el hecho no está asentado en la cuenta preguntada → falta cuenta (0.424902ms)
  ✔ otra línea sin signo en la cuenta → falta saldo (0.377934ms)
  ✔ sin dónde medirlo (ni cuenta, ni ahorro, ni gasto) → falta cuenta (0.234551ms)
  ✔ sin marcas para hallar el hecho → falta el hecho (0.214404ms)
  ✔ no modifica la entrada (2.040369ms)
✔ forma 5 · el hecho que no ocurrió (27.594487ms)
▶ forma 6 · el cese
  ✔ espécimen café es: 120 en la ventana → 40 por mes × 3 (4.233032ms)
  ✔ espécimen café es sin signos: 120 en la ventana → 40 por mes × 3 (0.919991ms)
  ✔ espécimen café en: 120 en la ventana → 40 por mes × 3 (0.660078ms)
  ✔ espécimen café en sin signos: 120 en la ventana → 40 por mes × 3 (0.420066ms)
  ✔ espécimen gimnasio es: tasa diaria × días hasta el 31 de diciembre (0.889573ms)
  ✔ espécimen gimnasio es sin signos: tasa diaria × días hasta el 31 de diciembre (0.512914ms)
  ✔ espécimen gimnasio en: tasa diaria × días hasta el 31 de diciembre (0.456784ms)
  ✔ espécimen gimnasio en sin signos: tasa diaria × días hasta el 31 de diciembre (0.342396ms)
  ✔ al mes (0.616338ms)
  ✔ en un año (0.592488ms)
  ✔ en dos semanas, con la tasa diaria (0.490619ms)
  ✔ el libro no trae ese gasto → lo dice (0.498619ms)
  ✔ categoría sin ninguna línea en todo el libro y libro corto → nombra primero el gasto, luego el historial (0.34897ms)
  ✔ categoría con líneas en el libro pero fuera de la ventana → falta el gasto de la ventana (0.345653ms)
  ✔ sin horizonte → falta periodo (0.776729ms)
  ✔ el libro no cubre la ventana entera → falta historial (1.518154ms)
  ✔ gasto en dos monedas sin tasa → falta tasa (0.368063ms)
  ✔ las líneas fuera de la ventana no cuentan (0.348952ms)
  ✔ cese que no es de gasto («dejo de trabajar») queda fuera (0.224627ms)
  ✔ cese en pasado («si hubiera dejado de…») queda fuera (0.076972ms)
  ✔ plan futuro genérico («si guardo $50 al mes») sigue fuera (0.550942ms)
✔ forma 6 · el cese (15.853296ms)
ℹ tests 121
ℹ suites 15
ℹ pass 121
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 521.273331
```
