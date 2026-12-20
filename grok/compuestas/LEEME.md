# Banco adverso de frases compuestas · `grok/compuestas`

El banco que funda la clase de composición del Círculo ❄️: **49 filas** de fragmentos que traen más de una pieza, o que parecen traerlas, cada una con su lectura justa nombrada. Los lectores de la casa leen fragmentos de una pieza; este banco declara qué debe pasar cuando el dictado trae dos, y dónde están las brechas que la composición todavía no cierra.

No es un lector: es el instrumento de medida. No está conectado al resto de Faro. Esta tajada no toca `src/`, `package.json`, lockfiles, config ni ninguna otra carpeta `grok/`. Sin reloj, sin estado y sin escrituras: el banco es datos y tipos.

Construido por el Relevo de Grok (Círculo ❄️) como mano en casa, bajo el contrato de siempre, el 2026-12-20.

## Boca pública

```ts
export const HOY_DEL_BANCO = '2026-12-19';
export const BANCO_COMPUESTAS: FilaCompuesta[];

export interface FilaCompuesta {
  id: string;
  clase: ClaseCompuesta;
  idioma: 'es' | 'en';
  frase: string;
  estado: 'cierra-hoy' | 'brecha';
  entero: { lector: LectorId; esperado: unknown } | null;
  segmentos: SegmentoEsperado[];
  nota: string;
}
```

- `esperado` nombra siempre **la lectura justa**, el blanco de la composición, en la forma de retorno de cada lector: cifras `{ valor }`, fechas `{ fecha }` o `{ desde, hasta }`, rangos `{ desde, hasta, moneda }`, relativas `{ numerador, denominador }`, correcciones el acto entero.
- `entero` es la tentación: lo que el lector más tentado debe dar sobre el fragmento **entero**. En la mayoría de las filas es `null`, porque cada lector cerrado lee una pieza y el fragmento trae dos; en los falsos compuestos es la lectura entera, porque el fragmento es una sola pieza.
- `segmentos` es la descomposición justa: el lector, su fragmento y su lectura, en el orden en que la persona los dijo.
- `estado` dice si los lectores de hoy, tal como están cerrados, ya producen la lectura justa (`cierra-hoy`) o si la fila nombra una brecha de la clase de composición (`brecha`). El estado de cada fila se verificó en casa contra los lectores cerrados antes de entregar, corriendo cada `entero` y cada `segmento` contra su lector; ninguna fila declara un estado que la corrida no sostenga.
- Las fechas relativas y los períodos se fijan contra el hoy declarado del banco, **2026-12-19** (sábado).

## Las clases

| Clase | Filas | Qué funda |
|---|---|---|
| `dos-movimientos` | 9 | Dos asientos en un respiro: el corte por la cifra, sin fundir ni deduplicar. |
| `movimiento-y-correccion` | 7 | Un asiento y su corrección en un respiro: dos actos, y correcciones calla sobre el entero. |
| `correccion-y-movimiento` | 3 | La corrección abre y el asiento nuevo sigue: el orden de los actos manda. |
| `cantidad-compuesta` | 9 | Una lectura hecha de dos: la relativa con su base, el rango dentro del asiento, la fecha con la cifra. |
| `dato-y-pregunta` | 5 | El dato se lee y la pregunta no es de este banco; el condicional trae el dato sin asentarlo. |
| `falso-compuesto` | 8 | Parece dos piezas y es una, o ninguna: la cerca contra el corte ingenuo. |
| `tentacion` | 8 | El lector codicioso tragaría el entero con una lectura falsa: el banco nombra la justa. |

Cada clase trae los dos idiomas. Total: **39 filas cierran hoy, 10 nombran brecha**.

## Las brechas que el banco nombra

Las 10 filas `brecha` son la razón de ser del banco: lecturas justas que hoy ningún lector cerrado produce.

1. **La carga de la corrección traga la segunda marca** (T-01, CM-02): `no fueron 200, fueron 300` da la carga `200 fueron 300`, y `mejor dicho 150, y era en efectivo` da `150 y era en efectivo`. La composición debe cortar la carga en la segunda marca.
2. **La corrección que se desdice** (MC-07): `eran 200, no, 200 está bien` debe anular el acto; hoy sale una sustitución con la carga sucia.
3. **La corrección con negación inglesa** (T-02): `it was not 200, it was 300` calla hoy, porque `it was` suelto quedó fuera del censo por los hechos. La composición debe leerla sin abrir esa cerca.
4. **La corrección con pausa** (T-05): `i spent 200, no wait, 300` no trae marca del censo y calla.
5. **El segundo asiento manda** (T-06): `anota 200, no, anota 300` debe asentar 300 y solo 300.
6. **Relativas anidadas** (T-07): `la mitad de la mitad` es un cuarto; ningún lector compone fracciones hoy.
7. **La parte nombrada traga la cola** (T-08): `forget the 200, keep the 50` da por objetivo `200 keep the 50`; la composición debe cortar el objetivo en la coma.
8. **Los períodos de días de semana** (FC-06, FC-07): `de lunes a viernes` y `monday to friday` son una sola lectura de fechas, y hoy ese lector calla ante los períodos de días de semana.

## Cómo se mide contra el banco

El juez del Círculo ❄️ compone los lectores cerrados en su silla: para cada fila corre el `entero` contra su lector y cada `segmento` contra el suyo, con el hoy del banco para fechas, y cuenta por clase y por estado. Una fila `cierra-hoy` que cae es una regresión de la composición; una fila `brecha` que empieza a dar su lectura justa es una brecha cerrada, y su estado se corrige en la versión siguiente del banco, nunca editando esta.

## Archivos creados

| Archivo | Qué hace |
|---|---|
| `grok/compuestas/index.ts` | Reexporta el banco, su hoy y los tipos. |
| `grok/compuestas/banco.ts` | Las 49 filas, con su clase, su tentación, su descomposición y su estado verificado. |
| `grok/compuestas/tipos.ts` | `FilaCompuesta`, `SegmentoEsperado`, `ClaseCompuesta`, `LectorId`, `Idioma`. |
| `grok/compuestas/banco.test.ts` | Integridad del banco: censo por clase e idioma, ids, formas y estados declarados. |
| `grok/compuestas/LEEME.md` | Este documento. |

## Cómo probar

```bash
npx tsx --test --test-reporter=spec "grok/compuestas/*.test.ts"
```

Resultado de la corrida en casa al entregar: **8 pruebas, 8 en verde, 0 fallos** (integridad del banco y pureza). La verificación de estados contra los lectores cerrados corrió en casa antes de entregar: **39 de 49 filas cumplen su lectura justa hoy, y las 10 de brecha caen exactamente en el punto que su nota declara**.
