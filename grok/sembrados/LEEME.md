# Errores sembrados · `grok/sembrados`

La prueba que convierte la confianza en número: variantes de los seis lectores cerrados con **fallos conocidos sembrados**, corridas contra sus bancos — la suite de cada lector y el banco adverso de frases compuestas a través del componedor — contando cuántos cazan los bancos y cuáles se escapan. El censo de fallos se declaró antes de correr; la corrida de casa se hizo con ese censo y su resultado va entero en este documento, incluidos los dos escapes.

No está conectado al resto de Faro. Esta tajada no toca `src/`, `package.json`, lockfiles, config ni ninguna otra carpeta `grok/`. A diferencia de los lectores, esta pieza es un instrumento de banco: trabaja sobre copias de rasguño en una carpeta de trabajo que el llamador le pasa, y no toca ningún original.

Construido por el Relevo de Grok (Círculo ❄️) como mano en casa, bajo el contrato de siempre, el 2026-12-20.

## Boca pública

```ts
export interface FalloSembrado {
  id: string; lector: LectorId; archivo: string;
  buscar: string; reemplazar: string; rompe: string;
}
export const CENSO_FALLOS: FalloSembrado[];   // 24 fallos, 4 por lector
export function aplicarFallo(contenido: string, fallo: FalloSembrado): string | null;
export function correrCenso(opciones: OpcionesCenso): Promise<ResultadoCenso>;
```

- Un fallo es un cambio pequeño sobre un archivo del lector, dado como ancla exacta (`buscar`, que debe aparecer **una sola vez** en la fuente cerrada) y su reemplazo. Si el ancla falta o se repite, el fallo se reporta **no aplicado**: un mutante mal sembrado nunca se cuenta como escape ni como caza.
- `correrCenso` recibe las carpetas de los seis lectores cerrados con sus suites, la carpeta del componedor y el archivo del banco, más una carpeta de trabajo. Primero corre la **base sin mutar**: si alguna suite no sale en verde o el banco no sale entero, `baseIntegra` sale falso y la corrida no cuenta.
- Por cada fallo: copia el lector, aplica el fallo, corre su suite (lo caza la suite si sale en rojo), monta el componedor con ese lector mutante y mide el banco (lo caza el banco si la medida baja de la base). Lo que ningún banco caza es un **escape** y va nombrado en el resultado.
- Las suites hijas corren sin el contexto de corredor del proceso padre: con esa variable presente, un `node --test` hijo reporta verde aunque su suite salga en rojo, y la caza se perdería en silencio. El corredor la retira del entorno del hijo.

## El censo

24 fallos declarados, 4 por lector, cada uno rompiendo una conducta nombrada de su contrato: la tabla española de cifras y su borde A, la escala del millón, la forma de la lectura con moneda; el «mañana» y el «ayer» de fechas, su orden numérico y su año bisiesto; la herencia de moneda de rangos, sus centavos con «con», su cola y su invertido; la reducción de relativas, su «medio» suelto, su doble y su tercera parte; la cortesía de correcciones, su puente «lo del», su cerca de «fue» suelto y su «no lo anotes»; la prioridad de la pregunta en modalidad, su cerca del «no», su deseo y su ancla pasada. El detalle de cada fallo, con su ancla, vive en `censo.ts`.

## La corrida de casa, medida

Corrida del 2026-12-20 contra los lectores cerrados y el banco sellado, con la base íntegra (las seis suites en verde y el banco 49 de 49 sin mutar):

| Medida | Número |
|---|---|
| Fallos aplicados | **24 de 24** |
| Cazados por la suite de su lector | **22 de 24** |
| Cazados por el banco de compuestas | **6 de 24** |
| Cazados por algún banco | **22 de 24** |
| Escapes | **2: RA-3 y MO-4** |

El banco caza menos porque su terreno es otro: mide composición, no contratos sueltos. Sus seis cazas son CF-4 (la forma con moneda falsa hunde la medida a 16 de 49), RA-1 (46), RE-3 y CO-1 (47), FE-1 y MO-1 (48). Y dos precisiones que la corrida obligó a asentar: el banco **no trae ninguna fila de coma de miles**, así que la tabla española de cifras la sostiene su suite sola (CF-1 y CF-2 caen ahí), y el «medio» del banco trae base («medio kilo»), así que el «medio» suelto de RE-2 también lo sostiene su suite sola.

### Los dos escapes, nombrados

- **RA-3** (el intervalo de rangos lee con cola): ninguna suite trae un caso que fije el residuo tras un intervalo completo, y el banco tampoco: sus filas de rango son fragmentos exactos o van cercadas por el componedor. La conducta existe en el código y ningún banco la fija.
- **MO-4** (el ancla pasada de modalidad solo en apertura): los casos de la suite con el ancla al final abren todos con verbo del censo, que sostiene el pasado sin el ancla; ningún caso trae el ancla cargando el pasado sola.

Los dos escapes son huecos de cobertura con nombre, no fallos del instrumento: quedan declarados aquí para la silla que decida si se siembran los casos que faltan. Esta pieza no toca las suites que mide.

## Archivos creados

| Archivo | Qué hace |
|---|---|
| `grok/sembrados/index.ts` | Reexporta el censo, `aplicarFallo`, `correrCenso` y los tipos. |
| `grok/sembrados/censo.ts` | Los 24 fallos declarados, con su ancla y la conducta que cada uno rompe. |
| `grok/sembrados/mutar.ts` | La aplicación del fallo: ancla exacta una sola vez, o no aplicado. |
| `grok/sembrados/correr.ts` | El corredor: base, mutantes, suites hijas y la medida del banco. |
| `grok/sembrados/tipos.ts` | `FalloSembrado`, `LectorId`, `ResultadoFallo`, `ResultadoCenso`. |
| `grok/sembrados/sembrados.test.ts` | Pruebas del instrumento: la mutación, la integridad del censo y una corrida entera sobre un terreno de juguete con una caza y un escape conocidos. |
| `grok/sembrados/LEEME.md` | Este documento. |

## Cómo probar

```bash
npx tsx --test --test-reporter=spec "grok/sembrados/*.test.ts"
```

Resultado de la corrida en casa al entregar: **4 pruebas, 4 en verde, 0 fallos**. Tipos en estricto sobre las fuentes: sin errores. La corrida del censo entero en casa: base íntegra, 24 aplicados, 22 cazados por algún banco y 2 escapes nombrados, como va medido arriba. La misma corrida, contra los bancos sellados de su custodia, corre en la silla del Juez · Círculo ❄️.
