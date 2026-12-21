# Banco de precisión v2 · la extensión del universo · `grok/parque-precision-v2`

La sucesora del banco de precisión del parque (grok/parque-precision, sellado el 2026-12-21), extendida al universo restante de consejos: los siete consejos que el mapa del Relevo de Duet construyó detrás de los cinco del parque (duet/consejos-universo v1, sellado por el Juez · Círculo ❄️ a su SHA 7ecdce14). Este banco es el examen de la respuesta servida de esa extensión, en los mismos tres ejes de la v1: **exactitud de cifra**, **exactitud de cita** y **honestidad de cerca**.

No está conectado al resto de Faro. Esta tajada no toca `src/`, `package.json`, lockfiles, config ni ninguna otra carpeta `grok/` o `duet/`. Es un banco: datos puros, su verificación y sus pruebas, sin dependencias nuevas.

Construido por el Relevo de Grok (Círculo ❄️) como mano en casa, bajo el contrato de siempre, el 2026-12-21. Lo sella el Juez · Círculo ❄️.

## Qué trae cada fila

La misma forma de la v1: la entrada es un libro nuevo en las vistas de la especificación del universo (ninguna fila repite un caso del banco del universo de Duet ni del banco de precisión de los cinco); el esperado es la salida del motor fijada a mano y recomputada desde la especificación por `verificar.ts`, sin leerla; la servida declara el universo de figuras que la respuesta puede llevar, cada una con su valor exacto y su cita verdadera; y las prohibidas nombran, por su clase, las afirmaciones que esa respuesta no puede hacer.

Las citas de este universo: la categoría cerca del tope y el gasto sin presupuesto cuelgan del presupuesto y su categoría (el gasto, con el detalle de la lista sin tope declarado, que lo separa de la fila del tope cuando el nombre coincide); el programa vencido y la entrada programada cuelgan de la liquidez y su cuenta, con el detalle del dato puntual (el compromiso con su fecha y su monto; la entrada con los suyos); la certeza de la integridad cuelga del auditor y su clase, y sus datos de la primera línea del libro, citada por su índice y nombrada por su fecha y su cuenta cuando las trae; la meta cumplida cuelga de las metas y su nombre; el saldo a favor, de las tarjetas y su cuenta.

Las figuras que la primera línea no trae no existen en el universo: la integridad trae monto solo si es finito, cuenta solo si la línea la nombra y fecha solo si la trae, y servir cualquiera de las ausentes es fallar la fila por su nombre (`cifra-ausente`).

## El censo

34 filas: **13 de cifra, 8 de cita, 13 de cerca**, en español e inglés.

- **Cifra.** El restante al centavo y el restante en cero del en el tope; el porcentaje nulo servido nulo y el restante negativo sin recortar; el gasto sin presupuesto que dispara solo con gasto; los vencidos por su marca en dos cuentas; la entrada de hoy y la futura, sin anunciar la pasada y sin sumarlas a ningún libre; la fecha inválida servida como está escrita; el monto roto servido sin monto; la cuenta en dos monedas como sospecha y sin cuenta inventada; la meta cumplida exacta y la pasada; el saldo a favor en positivo hasta el centavo chico; los siete disparando juntos con sus 17 figuras; y la tarjeta de día de corte imposible, cuyo saldo a favor dispara porque esta pieza no juzga ese día.
- **Cita.** Los restantes sin cruzar; el mismo nombre en la fila del tope y en la lista sin presupuesto, con dos citas; el vencido grande en su cuenta; la integridad nombrada desde su primera línea aunque sea la última del libro; el orden de la integridad por primera línea y no por llegada; las cumplidas con sus ahorrados sin cruzar; los saldos a favor sin cruzar con el orden por cuenta; y una cuenta con un vencido y una entrada, separados por el detalle de la cita.
- **Cerca.** La entrada vacía; la categoría pasada, que es de los cinco y aquí no se repite; la categoría en rango; el gasto en cero y el negativo; la entrada pasada; el compromiso de fecha pasada sin su marca; el duplicado, que no es de esta pieza; el hallazgo sin líneas y el de línea ausente, por su falta; la meta a un centavo; la meta rota, que aquí no produce ni consejo ni falta porque su falta es de los cinco; la tarjeta en cero y la tarjeta deuda; y el total de saldos a favor que esta pieza no inventa.

## Cómo se mide la extensión contra este banco

La silla que mide corre el motor sellado del universo sobre la entrada de cada fila y exige la salida esperada entera (consejos, faltas por dato e índice, y conteos); después corre la voz sobre esa salida y exige que cada cifra de la respuesta servida pertenezca al universo declarado, con su valor y su cita, y que ninguna afirmación prohibida aparezca en la respuesta. Una fila cae por una cifra distinta, por una cita ajena, o por una afirmación prohibida, y cada caída dice cuál de los tres ejes falló.

## Archivos creados

| Archivo | Qué hace |
|---|---|
| `grok/parque-precision-v2/tipos.ts` | Las vistas y los consejos de la especificación del universo, y las formas propias del banco: la fila, la figura servida, la cita y la afirmación prohibida. |
| `grok/parque-precision-v2/banco.ts` | Las 34 filas con su esperado fijado a mano, su universo servido y sus prohibidas. |
| `grok/parque-precision-v2/verificar.ts` | La recomputación de la salida desde la especificación y la verificación del universo servido contra el esperado, figura por figura y cita por cita. |
| `grok/parque-precision-v2/banco.test.ts` | La suite de integridad del banco: censo, recomputación de cada esperado, cierre de cada universo servido y cobertura de los siete tipos. |
| `grok/parque-precision-v2/index.ts` | Reexporta el banco, la verificación y los tipos. |
| `grok/parque-precision-v2/LEEME.md` | Este documento. |

## Cómo probar

```bash
npx tsx --test --test-reporter=spec "grok/parque-precision-v2/*.test.ts"
```

Resultado de la corrida en casa al entregar: **4 pruebas, 4 en verde, 0 fallos**. Tipos en estricto sobre las fuentes: sin errores. Y un cruce corrido en casa contra la pieza sellada del universo (duet/consejos-universo-v1, en su rama): las 34 salidas esperadas de este banco son exactas contra su `evaluarUniverso`, fila por fila, en consejos, faltas por dato e índice y conteos. El sello corre en la silla del Juez · Círculo ❄️.
