# El componedor · `grok/componedor`

La pieza que compone: lee un fragmento entero de dictado, lo parte en sus piezas y devuelve cada pieza leída por el lector cerrado que le corresponde. Es la pieza contra la que se fundó el banco adverso de frases compuestas, y se mide contra él: **las 39 filas que cierran hoy son su piso, y las 10 que nombran brecha quedan cerradas las 10** en la corrida de casa contra el banco sellado, cada una por el mecanismo que este documento declara.

No está conectado al resto de Faro. Esta tajada no toca `src/`, `package.json`, lockfiles, config ni ninguna otra carpeta `grok/`. Sin reloj, sin estado mutable y sin escrituras: el `hoy` entra por opciones.

Construido por el Relevo de Grok (Círculo ❄️) como mano en casa, bajo el contrato de siempre, el 2026-12-20.

## Boca pública

```ts
export type Idioma = 'es' | 'en';
export type LectorId = 'cifras' | 'fechas' | 'rangos' | 'relativas' | 'correcciones';
export interface SegmentoComposicion { lector: LectorId; fragmento: string; lectura: unknown }
export interface OpcionesComponer { hoy: string }  // ISO, p. ej. '2026-12-19'

leerComposicion(frase: string, idioma: Idioma, opciones: OpcionesComponer): SegmentoComposicion[] | null
```

- Devuelve los segmentos en el orden en que la persona los dijo, cada uno con la lectura de su lector en su forma de retorno, y el `fragmento` en el pliegue de la casa.
- Devuelve `null` cuando el fragmento no compone: nada legible, una ambigüedad sin corte justo, o un acto neto nulo (la corrección que se desdice). En el banco, `null` es la lista de segmentos vacía.
- Los seis lectores cerrados viajan **copiados** dentro de `lectores/` (cifras con su toque de la tabla española, fechas, rangos v2, relativas, correcciones con su cura de la cortesía, y modalidad como clasificador de residuo). Son copias: el componedor no importa de otras carpetas `grok/`, y una cura futura de un lector se trae copiando de nuevo y volviendo a medir contra el banco.

## Cómo compone, en orden

1. **Patrones de fragmento** que cruzan cláusulas: la corrección inglesa con negación (`it was not 200, it was 300`) y la corrección con pausa (`i spent 200, no wait, 300`).
2. **El paso entero**, solo en fragmentos de una cláusula: si un único lector lee el fragmento entero y su lectura no esconde otra marca, esa es la composición. Aquí viven los falsos compuestos: `entre 100 y 200 dólares`, `ciento cincuenta`, `two hundred and fifty` no se parten.
3. **Las cláusulas**, partidas por la coma de pausa (la coma seguida de espacio; la coma de miles de `1,250` no parte). La cortesía que queda sola en una cláusula se pega a la siguiente, como manda la cura de correcciones. Cada cláusula compone por su cuenta:
   - el período de días de semana, que fechas no lee y el componedor lee con el calendario de la casa contra el `hoy`;
   - su lectura entera, si un único lector la lee;
   - la segmentación por marcas de corrección, cuando la cláusula trae marcas;
   - las relativas anidadas, por el producto de las fracciones;
   - la extracción de tramos: ventanas de la más larga a la más corta leídas por los lectores, con el residuo cercado (ver las cercas).
4. **Los ajustes entre cláusulas**: el colapso de asientos duplicados, la anulación por confirmación y el colapso de ranura entre cláusulas.

## Las cercas de la extracción

- **La ventana de cifras partida**: una ventana que se parte en dos números con escala (`mil y dos mil`) no es una cifra; se rechaza y se toman las dos cifras por separado. La escala puede venir pegada tras la ventana (`mil y dos | mil`).
- **La moneda que cierra la ventana es del asiento**: si la cifra lee entera sin la palabra de moneda y con el mismo valor (`200` en `200 dólares`), el segmento es la cifra y la moneda queda en el residuo.
- **Los períodos de fechas no cortan cláusulas de asiento**: `esta semana` dentro de un dictado es residuo, no segmento. El período compone entero (el de días de semana) o no compone.
- **El residuo limpio**: lo que no se lee no puede traer una apertura de rango (`entre`, `between`) ni una marca de corrección sin leer. Si el residuo trae peligro, la cláusula calla entera.
- **La cláusula que abre con rango** lee su rango al frente y exige el resto limpio y sin segmentos: `entre 100 y 200 y 300` calla, porque el tercer número no es otro asiento, es ambigüedad.
- **La pregunta sin dato se cae**: una cláusula que pregunta y no trae segmento no rompe la composición (`gasté 200 en gasolina, ¿cuánto llevo?` compone su dato). La clasifica el lector de modalidad sobre la cláusula.

## Las 10 brechas del banco, y cómo cierra cada una

1. **La carga que traga la segunda marca** (T-01, CM-02): la segmentación por marcas corta la carga en la marca siguiente. Si las sustituciones seguidas traen carga de cifra, son la misma ranura y manda la última (`no fueron 200, fueron 300` → `300`); si la segunda carga no es cifra, son dos ranuras y quedan las dos (`mejor dicho 150, y era en efectivo`).
2. **La corrección que se desdice** (MC-07): una sustitución seguida de su confirmación (`200 está bien`) anula el acto: la composición es `null`.
3. **La corrección con negación inglesa** (T-02): patrón de fragmento, sin abrir la cerca de los hechos del lector de correcciones.
4. **La corrección con pausa** (T-05): patrón de fragmento (`no wait`, `no, espera`), cercado por exigir una cifra antes y una carga de cifra después.
5. **El segundo asiento manda** (T-06): el mismo verbo de asiento con una sola cifra, repetido entre cláusulas, es el mismo asiento dicho dos veces; queda el último.
6. **Relativas anidadas** (T-07): `la mitad de la mitad` compone por el producto reducido de las fracciones: un cuarto.
7. **La parte nombrada que traga la cola** (T-08): el corte por cláusulas corta el objetivo en la coma (`forget the 200, keep the 50`).
8. **Los períodos de días de semana** (FC-06, FC-07): el componedor los lee con el calendario de fechas contra el `hoy` declarado.

## Censo de ambigüedad (todo devuelve `null`)

1. **Nada legible**: `pan y vino para la cena`, `la gasolina está cara`. Residuo sin segmentos y sin pregunta: no hay composición.
2. **El rango con número colgando**: `entre 100 y 200 y 300`.
3. **La apertura de rango sin rango**: `entre semana`.
4. **Dos lectores sobre el mismo entero**: si dos lectores leen el fragmento entero con lecturas distintas, el componedor no elige: calla.
5. **La corrección anulada**: la sustitución confirmada (MC-07) no deja acto neto.
6. **Lengua cruzada, idioma inválido, vacío y falta de `hoy`**.

## Archivos creados

| Archivo | Qué hace |
|---|---|
| `grok/componedor/index.ts` | Reexporta `leerComposicion` y los tipos públicos. |
| `grok/componedor/componer.ts` | La composición: patrones, paso entero, cláusulas, cercas y ajustes. |
| `grok/componedor/tipos.ts` | `Idioma`, `LectorId`, `SegmentoComposicion`, `OpcionesComponer`. |
| `grok/componedor/normalizar.ts` | Pliegue de dictado con la coma de pausa conservada, cláusulas y tokens. |
| `grok/componedor/lectores/…` | Las copias de los seis lectores cerrados (37 archivos). |
| `grok/componedor/componedor.test.ts` | Pruebas `node:test` + `node:assert/strict`: los mecanismos, con las filas del banco que los siembran. |
| `grok/componedor/LEEME.md` | Este documento. |

## Cómo probar

```bash
npx tsx --test --test-reporter=spec "grok/componedor/*.test.ts"
```

Resultado de la corrida en casa al entregar: **9 pruebas, 9 en verde, 0 fallos**. Tipos en estricto sobre las fuentes del módulo y sus copias: sin errores. Y la medida que manda, corrida en casa contra el banco adverso sellado antes de entregar: **las 39 filas del piso dan su composición exacta, y las 10 filas de brecha dan su lectura justa: 49 de 49**.
