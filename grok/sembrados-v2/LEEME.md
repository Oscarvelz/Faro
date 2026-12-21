# Errores sembrados v2 · `grok/sembrados-v2`

La sucesora de la prueba de errores sembrados (grok/sembrados, cerrada el 2026-12-20). Aquella medida cerró en **22 de 24**: dos fallos, RA-3 y MO-4, se escaparon de todo banco sin que ningún lector estuviera roto — rompían conductas verdaderas de sus contratos que ninguna suite fijaba. Por decisión del comandante, esta v2 siembra los dos casos que faltan y vuelve a correr el censo entero: la medida de la línea cierra en su número entero, **24 de 24**.

No está conectado al resto de Faro. Esta tajada no toca `src/`, `package.json`, lockfiles, config ni ninguna otra carpeta `grok/`. Como la v1, es un instrumento de banco: trabaja sobre copias de rasguño en una carpeta de trabajo que el llamador le pasa, y no toca ningún original; los casos se siembran en las copias, nunca en las suites cerradas.

Construido por el Relevo de Grok (Círculo ❄️) como mano en casa, bajo el contrato de siempre, el 2026-12-21.

## Qué cambia contra la v1

El censo es el mismo, fallo por fallo y ancla por ancla, y el corredor mide igual (base íntegra primero; cada mutante contra la suite de su lector y contra el banco de compuestas a través del componedor). La única diferencia: dos **casos sembrados**, archivos de pruebas adicionales que el corredor escribe en la copia de rasguño de rangos y de modalidad antes de correr sus suites, en la base y en los mutantes.

- **Caso RA-3** (`caso-cola.test.ts`, sobre rangos): «entre 100 y 200 dólares de gasolina» y «between 100 and 200 dollars for gas» leen `null`, con el intervalo limpio de control leyendo en los dos idiomas. Fija la cola tras el intervalo: el fragmento entero casa con la forma.
- **Caso MO-4** (`caso-ancla.test.ts`, sobre modalidad): «el regalo llegó ayer» y «la carta llegó ayer» leen `pasado` por el ancla al final, sin verbo del censo en la apertura («llegó» no es del censo), con el control de apertura en pasado. Fija el ancla pasada en cualquier posición.

Cada caso se verificó a mano contra el lector cerrado antes de sembrarse: pasa sobre el lector sin mutar y cae sobre el mutante de su fallo. Y la base íntegra de la v2 lo exige en la corrida misma: si un caso sembrado cayera sobre el lector cerrado, la base no sale íntegra y la corrida no cuenta, porque un caso que cae sobre el lector cerrado está mal sembrado, no es una caza.

## Boca pública

```ts
export interface CasoSembrado {
  id: string; lector: LectorId; archivo: string; contenido: string; fija: string;
}
export const CASOS_SEMBRADOS: CasoSembrado[];  // los dos casos, RA-3 y MO-4
export const CENSO_FALLOS: FalloSembrado[];    // el mismo censo de la v1: 24 fallos
export function aplicarFallo(contenido: string, fallo: FalloSembrado): string | null;
export function correrCenso(opciones: OpcionesCenso): Promise<ResultadoCenso>;
```

Las reglas de la v1 se sostienen: el ancla de cada fallo debe aparecer una sola vez en la fuente cerrada o el fallo se reporta no aplicado; las suites hijas corren sin la variable de contexto del corredor padre, que haría reportar verde una suite en rojo.

## La corrida de casa, medida

Corrida del 2026-12-21 contra los lectores cerrados (cifras en su artefacto final de la tabla, la v2.1) y el banco sellado de compuestas:

| Medida | v1 | v2 |
|---|---|---|
| Base íntegra | sí | sí, con los casos sembrados en verde sobre los lectores cerrados |
| Fallos aplicados | 24 de 24 | 24 de 24 |
| Cazados por la suite de su lector | 22 de 24 | **24 de 24** |
| Cazados por el banco de compuestas | 6 de 24 | 6 de 24, con las mismas medidas |
| Cazados por algún banco | 22 de 24 | **24 de 24** |
| Escapes | 2 (RA-3, MO-4) | **0** |

RA-3 y MO-4 caen por su suite sembrada; los otros 22 caen donde cayeron en la v1, sin un número movido. El pronóstico se firmó antes de correr y aguantó entero, incluida la exigencia nueva de la base.

## Archivos creados

| Archivo | Qué hace |
|---|---|
| `grok/sembrados-v2/index.ts` | Reexporta el censo, los casos, `aplicarFallo`, `correrCenso` y los tipos. |
| `grok/sembrados-v2/censo.ts` | El censo de la v1, fallo por fallo: 24 fallos declarados con su ancla. |
| `grok/sembrados-v2/casos.ts` | Los dos casos sembrados, con el contenido entero de cada archivo y la conducta que fija. |
| `grok/sembrados-v2/mutar.ts` | La aplicación del fallo: ancla exacta una sola vez, o no aplicado. |
| `grok/sembrados-v2/correr.ts` | El corredor de la v2: la base con los casos dentro, los mutantes y la medida del banco. |
| `grok/sembrados-v2/tipos.ts` | `FalloSembrado`, `CasoSembrado`, `LectorId`, `ResultadoFallo`, `ResultadoCenso`. |
| `grok/sembrados-v2/sembrados-v2.test.ts` | Pruebas del instrumento: la mutación, la integridad del censo y de los casos, y una corrida de juguete donde el fallo de la cola se escapa sin el caso y cae con él. |
| `grok/sembrados-v2/LEEME.md` | Este documento. |

## Cómo probar

```bash
npx tsx --test --test-reporter=spec "grok/sembrados-v2/*.test.ts"
```

Resultado de la corrida en casa al entregar: **4 pruebas, 4 en verde, 0 fallos**. Tipos en estricto sobre las fuentes: sin errores. La corrida del censo entero en casa: base íntegra, 24 aplicados, 24 cazados, 0 escapes, como va medido arriba. La misma corrida, contra los bancos sellados de su custodia, corre en la silla del Juez · Círculo ❄️.
