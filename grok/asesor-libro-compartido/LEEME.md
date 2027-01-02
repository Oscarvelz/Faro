# Prueba del Asesor de Faro sobre libro compartido (10 usuarios × 100 turnos)

Estado al sellar: **antes de correr**. No se ha corrido ningún turno contado contra el Asesor ni contra sus cabezas.

## Versión medida (declarada antes de correr)
- **Faro:** `1.3.1188`
- **Rama `source`:** `22a7380c90d378e0645712812b8eae2635e6ce0f` (2027-01-02 11:09:23 -0500)
- **Rama `main`:** `8f8c09049022300d568982960c418e3825c70c6f`

## Libro compartido
Un solo libro inventado (`libro/libro.json`, detalle en `libro/mundo.json` y `libro/INVENTARIO.md`), sin nombres ni datos reales:
- **Persona ficticia:** Camila Duarte, diseñadora gráfica independiente en Managua con proyectos freelance en dólares.
- **Fecha `hoy`:** `2026-12-18` · **Vista:** `NIO` · **Tasa fija:** `36.6243` NIO/USD (BCN).
- **Cifras:** formato de Oscar (coma = miles, punto = decimal: `2,400` = 2400, `142.35` = 142.35).
- **Contenido:** 182 movimientos en 5 meses (`2026-08` a `2026-12`), 4 cuentas (Cuenta Córdobas C$ 28,450; Ahorro Córdobas C$ 42,000; Cuenta Dólares $ 1,850; Efectivo Cartera C$ 3,600), 3 tarjetas de crédito (Visa Clásica USD $ 840; Mastercard Oro USD $ 520; Visa Local NIO C$ 14,650; las 3 de fábrica apagadas), 1 préstamo (Préstamo Moto C$ 54,000, cuota C$ 3,000 día 15, 5 cuotas pagadas), 1 cobro (Diego Solís debe C$ 4,500 de C$ 6,500 tras abono de C$ 2,000), remesa mensual a Marta Duarte (C$ 4,500), 2 metas/apartados (Fondo Emergencia y Viaje Costa Rica con plazo), 3 topes/presupuestos (Alimentos C$ 9,500, Hormiga C$ 2,500, Entretenimiento C$ 3,000), 2 suscripciones USD próximas a vencer en diciembre (Spotify $ 6.99 día 20, Adobe $ 22.99 día 25), y 2 cafés idénticos de C$ 120 el `2026-12-14` para probar desambiguación.

## Diez usuarios (1,000 turnos totales)
Cada usuario corre en su propia sesión partiendo del mismo libro inicial limpio (`libro/libro.json`). Dentro de cada usuario, los turnos con `hilo: null` arrancan con libro y sesión limpios; los turnos que comparten `hilo` conservan conversación y mutaciones del libro entre turnos.

| Usuario | Perfil | Turnos |
|---|---|---:|
| U01 | El apurado en teléfono (dedazos, sin signos, cortas de 1–3 palabras) | 100 |
| U02 | La señora detallada (frases largas, contexto, `¿?` y un solo `?`) | 100 |
| U03 | El joven con jerga (informal, jerga nica/latina, un solo `?`) | 100 |
| U04 | La bilingüe (inglés puro, español y Spanglish) | 100 |
| U05 | El de órdenes secas (asentar, borrar, corregir, mover, programar, topes, ajustes, exportar, pagar tarjetas) | 100 |
| U06 | La conversadora en hilo (hilos de 4–6 turnos, anáforas, corrección en vivo, confirmación escrita y acuse) | 100 |
| U07 | El desconfiado y verificador (inexistentes, excesos, cancelaciones, fuente, verificación) | 100 |
| U08 | El que dicta por voz (sin puntuación, frases corridas, números en palabras) | 100 |
| U09 | La planificadora (factibilidad, metas, apartados vs ahorro, topes, intereses, promedios, proyecciones) | 100 |
| U10 | El de resúmenes, quitar/agregar, diálogos interrumpidos, bordes y huecos de ley | 100 |

Incluye **30 pares declarados** en `claves.json`: 15 pares **gemelos** (`P01..P15`) y 15 pares de **contraste** (`P16..P30`).

## Reglas y lo que no se prueba
- Claves selladas con `SELLO.txt` antes de correr; nunca se editan tras el sello.
- Una sola corrida contada por usuario sobre Faro `1.3.1188`, más corridas de ablación (`--sin-cabeza`) sobre las 6 cabezas internas embarcadas (`oido`, `forma`, `familia-segunda`, `ciudadano`, `oido-chico`, `oido-4`).
- **No se prueba:** el oído grande ONNX externo (245 MB) ni RunPod (no se pidió), ni render visual/UI táctil en navegador, ni OCR/importación de archivos bancarios, ni sincronización multi-dispositivo, ni modo simple/intermedio (el libro corre en modo `completo`).
