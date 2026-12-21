# Banco de precisión del parque de consejos · `grok/parque-precision`

El examen contra el que el parque de consejos sube o no sube. El parque ya tiene motor (la pieza de los cinco consejos, cerrada contra su banco de especificación) y asiento en la app, en sombra; lo que este banco mide es la **respuesta servida** — el motor con su voz — en los tres ejes de la precisión: **exactitud de cifra** (cada cifra servida es la que el motor dio, al centavo y al día), **exactitud de cita** (cada cifra cuelga de la fuente y del sujeto que la produjeron) y **honestidad de cerca** (el parque no inventa totales, no calcula sobre lo que salió por su falta y no sirve consejos que la cerca no dejó disparar).

No está conectado al resto de Faro. Esta tajada no toca `src/`, `package.json`, lockfiles, config ni ninguna otra carpeta `grok/` o `duet/`. Es un banco: datos puros, su verificación y sus pruebas, sin dependencias nuevas.

Construido por el Relevo de Grok (Círculo ❄️) como mano en casa, bajo el contrato de siempre, el 2026-12-21. Lo sella el Juez · Círculo ❄️.

## Qué trae cada fila

```ts
export interface FilaPrecision {
  id: string;
  clase: 'cifra' | 'cita' | 'cerca';
  idioma: 'es' | 'en';
  entrada: EntradaConsejos;          // un libro nuevo, en las vistas de la especificación
  esperado: SalidaEsperada;          // la salida del motor sobre ese libro, fijada a mano
  servida: FiguraServida[];          // el universo de figuras que la respuesta puede llevar
  prohibidas: AfirmacionProhibida[]; // las afirmaciones que esa respuesta no puede hacer
  nota: string;
}
```

- **La entrada** es un libro en las vistas que la especificación cerrada del banco de consejos (duet/consejos-banco v1.1) declara: categorías del presupuesto, cuentas de la liquidez con la ventana a fin de mes, hallazgos del auditor con las líneas del libro, metas y tarjetas. Ninguna fila repite un caso del banco cerrado ni de su adverso sellado: son libros nuevos, porque un examen sobre los mismos libros mediría memoria y no precisión.
- **El esperado** es la salida del motor fijada a mano, y no se sostiene por mi palabra: `verificar.ts` la recomputa desde la especificación, sin leerla, y la suite cae si una cifra no es la que la especificación manda.
- **La servida** declara, por cada figura de cada consejo, su valor exacto y su **cita verdadera**: la fuente cerrada que la produjo (`liquidez`, `presupuesto`, `metas`, `auditor`, `tarjetas` o el `libro`) y su sujeto (la cuenta, la categoría, la meta, la tarjeta; en el cruce, además, el compromiso que cruza; en el duplicado, la primera línea del libro y la clase del auditor). El conjunto de figuras de una fila es el universo permitido de esa respuesta: servir una cifra fuera de él, o una de él con otro valor u otra cita, es fallar la fila.
- **Las prohibidas** nombran, fila por fila, la afirmación falsa que esa respuesta no puede hacer, por su clase: `total-inventado`, `cita-ajena`, `hecho-por-sospecha`, `aviso-por-consejo`, `disparo-inventado`, `cifra-de-falta`, `cifra-ausente`, `ritmo-inventado`, `cruce-inventado`, `porcentaje-inventado`, `valor-distinto`.

## El censo

34 filas: **11 de cifra, 10 de cita, 13 de cerca**, en español e inglés.

- **Cifra.** El cruce que cae en el tercer compromiso; el ya negativo sin compromisos, con su cruce nulo; el ya negativo con compromisos, donde las dos señales conviven por el fallo del juez al sellar el adverso; el exceso y el porcentaje al centavo; el porcentaje nulo servido nulo; el ritmo recto con decimales periódicos; la meta vencida con su ritmo nulo; el corte del 31 ajustado a febrero; el cobro nombrado en positivo desde su primera línea; y los cinco consejos disparando juntos en una fila, con sus 22 figuras.
- **Cita.** Dos cuentas negativas con las citas sin cruzar; dos categorías pasadas; el duplicado cuya primera línea es la vieja y no la tentadora; una categoría y una meta con el mismo nombre y dos fuentes; una cuenta y una tarjeta con el mismo nombre y dos saldos; el duplicado que cruza dos cuentas y se nombra por la primera; el compromiso que cruza siendo el chico y último, no el mayor; dos metas con sus ritmos sin cruzar; el porcentaje que el módulo dio, servido tal cual y no recalculado; y la tarjeta que dispara siendo la de saldo chico.
- **Cerca.** La entrada vacía; la familia ausente, que no produce ni consejo ni falta; la meta, la tarjeta y el hallazgo injuzgables, nombrados por su falta y sin cifras; la sospecha que nunca se sirve como hecho; el cerca del tope que no se convierte en disparo; el total que el motor no dio y el parque no inventa; la meta cumplida; la tarjeta con saldo cero; el corte a seis días; el libre en cero; y el hallazgo de otra clase, que no es este consejo.

## Cómo se mide el parque contra este banco

La silla que mide corre el motor cerrado sobre la entrada de cada fila y exige la salida esperada entera (consejos, faltas por dato e índice, y conteos); después corre la voz sobre esa salida y exige que cada cifra de la respuesta servida pertenezca al universo declarado, con su valor y su cita, y que ninguna afirmación prohibida aparezca en la respuesta. Una fila cae por una cifra distinta, por una cita ajena, o por una afirmación prohibida, y cada caída dice cuál de los tres ejes falló.

## Archivos creados

| Archivo | Qué hace |
|---|---|
| `grok/parque-precision/tipos.ts` | Las vistas y los consejos de la especificación, y las formas propias del banco: la fila, la figura servida, la cita y la afirmación prohibida. |
| `grok/parque-precision/banco.ts` | Las 34 filas con su esperado fijado a mano, su universo servido y sus prohibidas. |
| `grok/parque-precision/verificar.ts` | La recomputación de la salida desde la especificación y la verificación del universo servido contra el esperado, figura por figura y cita por cita. |
| `grok/parque-precision/banco.test.ts` | La suite de integridad del banco: censo, recomputación de cada esperado y cierre de cada universo servido. |
| `grok/parque-precision/index.ts` | Reexporta el banco, la verificación y los tipos. |
| `grok/parque-precision/LEEME.md` | Este documento. |

## Cómo probar

```bash
npx tsx --test --test-reporter=spec "grok/parque-precision/*.test.ts"
```

Resultado de la corrida en casa al entregar: **4 pruebas, 4 en verde, 0 fallos**. Tipos en estricto sobre las fuentes: sin errores. Y un cruce corrido en casa contra la pieza cerrada de los consejos (duet/consejos-v1, en su rama): las 34 salidas esperadas de este banco son exactas contra su `evaluarConsejos`, fila por fila, en consejos, faltas y conteos. El sello corre en la silla del Juez · Círculo ❄️.
