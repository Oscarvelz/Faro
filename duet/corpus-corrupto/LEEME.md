# Corpus de libros corruptos · `duet/corpus-corrupto`

Corpus determinista de libros sintéticos con contradicciones plantadas, para
certificar al auditor de consistencia de este plan (hoy `grok/consistencia`,
`auditarLibro(lineas, { hoy })`). Cada libro nace con su acta de plantación y
su salida esperada completa: la certificación es correr el auditor contra el
corpus y comparar su salida, libro por libro, contra `esperado`. Ni un
hallazgo de más ni uno de menos.

Construido en casa por el Relevo de Duet, bajo el contrato de siempre:
carpeta nueva, TypeScript, cero archivos existentes tocados, sin
dependencias nuevas, todo sintético con nombres inventados.

**Nota de la v2.** La v1 (rama `duet/corpus-corrupto-v1`) se cerró con un
hueco con dirección: `NaN` e `Infinity` no iban plantados, y la dirección
que el Juez · Círculo ❄️ dejó nombrada, y el comandante ordenó ejecutar,
era que la v2 los planta. Esta v2, en rama nueva desde la v1, los planta
en código, que es donde el generador vive: dos libros nuevos,
`monto_roto--nan` y `monto_roto--infinito`, cada uno con su acta y su
hallazgo esperado. El corpus pasa a 38 libros y 40 hallazgos esperados;
los 36 libros de la v1 quedan intactos. Con esto la certificación del
auditor queda completa para su asiento: su clase `monto_roto` queda
plantada en todas sus formas, la finita y las dos no finitas.

## La forma

```ts
generarCorpus(): LibroCorrupto[]
```

```ts
type LibroCorrupto = {
  id: string;              // unico, ver la lista de abajo
  hoy: string;             // '2026-12-15' en todo el corpus v1
  lineas: LineaLibro[];    // la misma forma que recibe el auditor
  esperado: HallazgoEsperado[];  // { clase, severidad, lineas } en orden canonico
  acta: ActaPlantacion[];        // { clase, mutacion, lineas, descripcion }
};
```

- `LineaLibro` es la forma exacta del auditor, sin adaptador.
- `verificarActa(corpus)` es la verificación propia: detecta las
  contradicciones con una implementación independiente de las reglas y las
  compara contra el acta. Si el generador plantara mal, o plantara una clase
  de más, lo caza antes de que el corpus salga.
- `detectarContradicciones(lineas, hoy)` es esa detección, exportada para
  que quien certifique pueda correrla también sin el auditor.
- Sin reloj, sin azar, sin estado: dos generaciones son idénticas, y la
  suite lo prueba.

## El contenido: 38 libros, 40 hallazgos esperados

| Grupo | Libros | Hallazgos por libro |
| --- | ---: | ---: |
| Una clase, en base y 3 mutaciones | 32 | 1 |
| Limpios (control) | 2 | 0 |
| Cruzados (3 clases en un libro) | 2 | 3 |
| **Total** | **36** | **38** |

Las 8 clases del auditor, cada una en 4 formas:

| Clase | Severidad | Mutaciones |
| --- | --- | --- |
| `duplicada_exacta` | hecho | cifra movida, moneda cambiada, fecha corrida |
| `duplicada_cercana` | sospecha | cifra movida, moneda cambiada, fecha corrida |
| `fecha_invalida` | hecho | cifra movida, moneda cambiada, otra fecha imposible |
| `fecha_futura` | hecho | cifra movida, moneda cambiada, fecha más futura |
| `monto_roto` | hecho | cero en vez de negativo, moneda cambiada, fecha corrida |
| `remesa_sin_direccion` | hecho | cifra movida, moneda cambiada, fecha corrida |
| `cuenta_en_dos_monedas` | sospecha | cifra movida, segundo par de monedas, fecha corrida |
| `prestamo_sin_nombre` | hecho | cifra movida, moneda cambiada, fecha corrida |

La mutación cambia la superficie (la cifra, la moneda o la fecha) sin
cambiar la clase: un auditor que solo caza la forma base no certifica.

Los libros limpios no son relleno: el segundo trae las formas que rozan las
clases sin dispararlas (un `programa` con fecha futura, una remesa con
dirección, un préstamo con contraparte nombrada, una cuenta en una sola
moneda con el código en minúsculas). Un auditor que las dispare está
sobre-detectando, y el corpus lo caza igual que al que no detecta.

Los cruzados plantan tres clases en un mismo libro y fijan también el orden
canónico de la salida.

Cada libro abre con la misma base limpia de 4 líneas; las plantaciones van
después, en líneas nombradas por el acta. Las cuentas plantadas son cuentas
aisladas que no aparecen en la base, para que una mutación de moneda no
arrastre `cuenta_en_dos_monedas` como efecto lateral.

## Pruebas

```bash
node --test "duet/corpus-corrupto/*.test.ts"
# o con el corredor del resto del plan:
npx tsx --test "duet/corpus-corrupto/*.test.ts"
```

Salida completa de la corrida en casa de esta v2, 2026-12-20:

```
forma del corpus: 6 de 6
  38 libros, cada clase en base y 3 mutaciones, monto_roto con sus
  dos no finitos, 40 hallazgos, determinismo y material inventado
el acta cuadra con los libros: 4 de 4
  verificarActa sin diferencias, limpios en cero, cruzados en orden
la verificacion caza una plantacion movida: 2 de 2
tests 12 · pass 12 · fail 0
```

Sonda de la casa contra el auditor real, declarada como sonda y no como
dependencia del corpus: en este relevo se corrió el corpus contra
`auditarLibro` traído de la rama `grok/consistencia-v1`, fuera de esta
carpeta. Resultado de la v2: **38 de 38 libros exactos, 40 de 40
hallazgos, cero hallazgos extra**: el auditor caza el `NaN` y el
`Infinity` plantados como `monto_roto`, en su línea, como la sonda del
juez había medido. La certificación formal es del Juez del Círculo ❄️,
contra su propio banco y en su silla.

## Decisiones

- **8 clases, no 16.** Los informes del plan hablaban de un auditor de 16
  clases, pero el auditor entregado y verificable en su rama detecta 8.
  El corpus cubre las 8 reales, nombradas una por una arriba. Si el auditor
  crece, el corpus crece con él: cada clase nueva entra con su base y sus
  tres mutaciones antes de que su certificación se declare.
- **`hoy` fijo y único** (`2026-12-15`) para que `fecha_futura` sea
  reproducible sin reloj.
- **La detección propia vive en el corpus** (`verificar.ts`) aunque duplique
  las reglas del auditor: es lo que permite que el generador se verifique a
  sí mismo sin depender de que la carpeta del auditor esté en la misma rama.

## Huecos

- `monto_roto` se planta con monto negativo, con cero y, desde la v2, con
  `NaN` e `Infinity` plantados en código. La frontera que la v1 dejó
  abierta queda así ejecutada, no firmada como permanente: un libro que
  viaje por JSON perdería estos valores (llegarían como `null`), y esa
  pérdida es del transporte, no del corpus; el corpus certifica al
  auditor sobre los valores mismos.
- El caso del parámetro `hoy` inválido del auditor no se planta: no es una
  contradicción de una línea del libro, es un parámetro roto, y el acta de
  este corpus es por línea. Queda nombrado para el banco del juez.
- El corpus no mide al auditor contra libros con la forma del libro real de
  una persona: todo es sintético y de juguete, por contrato. La sombra
  contra el uso real es trabajo de la casa, no de este corpus.

## Archivos

- `duet/corpus-corrupto/tipos.ts` — formas del corpus y de su acta
- `duet/corpus-corrupto/generar.ts` — el generador determinista
- `duet/corpus-corrupto/verificar.ts` — detección propia y `verificarActa`
- `duet/corpus-corrupto/index.ts` — la boca pública
- `duet/corpus-corrupto/corpus.test.ts` — la suite (11 pruebas)
- `duet/corpus-corrupto/LEEME.md` — este archivo
