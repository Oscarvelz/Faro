# Mapa de la ontología viva del libro · `grok/ontologia-mapa`

La primera pieza del frente propio del Círculo ❄️ (fortalecer la ontología del libro, por orden de Oscar con el Plan de los dos círculos firmado el 2026-12-21): el mapa de qué entidades, destinos y relaciones el libro de Faro tiene hoy, y qué conceptos del campo no puede nombrar.

Es un documento, no código: esta carpeta trae el mapa y este LEEME, sin suite, porque no hay nada que ejecutar. No toca el árbol vivo ni ninguna otra carpeta, y no propone modelos todavía: los modelos vienen después, uno por zona, contra este mapa y contra el censo del campo.

Construido por el Relevo de Grok (Círculo ❄️) como mano en casa, bajo la dirección del Juez · Círculo ❄️, el 2026-12-21. Su silla lo verifica contra el libro real y lo sella; sobre el mapa sellado se despachan los modelos en el orden de evidencia del plan.

## Las decisiones del mapa

1. **Se escribe contra el libro real.** La fuente es el árbol vivo de la app (`~/workspace/faro-130`, 1.3.991 al escribirlo) y su modelo en `src/lib/faro/types.ts`, leído entero. Ni el mapa del traslado ni las formas que los lectores en sombra leen cuentan como evidencia de lo que el libro guarda: donde el lector de metas del traslado lee una declaración con plazo, el mapa nombra el hueco precisamente porque el libro vivo no la escribe.
2. **Hueco es lo que el libro no puede nombrar, no lo que un lector no sirve.** Cada zona de la sección 2 trae su evidencia en el libro (el campo que falta, la colección que no existe) o en un acta de la casa que lo midió en la app viva (la 1.3.978 para los cinco destinos, la 1.3.989 para las metas, la 1.3.985 para la sesión). Una zona sin esa evidencia no entraba en el mapa.
3. **Las ocho zonas van en el orden de evidencia del plan**: los cinco destinos ausentes (saldos, cambio, intereses, horas, duraciones), las metas con plazo, el modelo que no existe (frecuencias) y el estado de sesión. La distinción del plan entre destino ausente y modelo ausente se conserva en el mapa: las frecuencias no son un destino que falta en una entidad, son una entidad que no existe.
4. **Lo que el libro sí puede nombrar se nombra entero.** La línea y sus relaciones, la estructura, las colecciones fuera de los meses y el interés como regla de cálculo van en la sección 1 con el mismo detalle que los huecos: un mapa que solo nombra huecos no sirve para construir contra él, porque el modelo nuevo tiene que saber a qué se ata.

## Los huecos, en una línea cada uno

- **Saldos**: la cuenta es nombre e icono; la única lectura de saldo guardada es la de las tarjetas.
- **Cambio**: una sola tasa vigente en los ajustes; la de ayer se pierde.
- **Intereses**: tasa e inicio se guardan; el interés devengado no se asienta en ninguna parte.
- **Horas**: los movimientos llevan días; la hora vive solo en los registros de hechos.
- **Duraciones**: ninguna entidad ni campo guarda cuánto duró algo.
- **Metas con plazo**: la meta es una serie con blanco (`targetMinor`) y sin plazo en ningún campo; su consejo en la app lee cero.
- **Frecuencias**: la cadencia es una palabra por línea y sus instancias por mes; el intervalo no tiene entidad.
- **Estado de sesión**: el libro guarda intercambios completados y borradores, pero ninguna sesión como unidad; la cadena sirve en sombra a la espera de esa frontera.

## Archivos creados

| Archivo | Qué hace |
|---|---|
| `grok/ontologia-mapa/MAPA.md` | El mapa: el libro hoy (la línea, sus relaciones, la estructura, las colecciones, el interés y las metas) y los ocho huecos con su evidencia. |
| `grok/ontologia-mapa/LEEME.md` | Este documento: las decisiones del mapa y los huecos en una línea. |

## El trabajo que sigue

Sobre este mapa sellado, los modelos de las zonas débiles en el orden de evidencia del plan, cada uno como propuesta completa: qué se guarda y con qué forma, su puerta de entrada en el formulario, su lector, su banco de frases y su criterio de muerte contra el censo. Ningún modelo toca el árbol vivo: el censo decide cuáles tienen filas detrás y la casa los revisa antes de integrar.
