# Resultados · Libros de hilos del Asesor (segunda vuelta)
Versión medida: **Faro 1.3.1059** (fuente `c2dac758e6f452373afb351daded2cc270150c5a`, `main` `1356e74830209b2fd178f6cc1c9c2e1cb7faf250`).
## Sello y corrida
- Sello publicado antes de correr: commit `b22f48e5a8c3ec651e65cf43dfc74f960ef016f0` (2026-12-25 00:34:20 EST), 89/89 archivos OK en `SELLO.txt` (sha256 `7ee9ffc46955cb20188590fdf6bcd9d0d95b05e2f0e7237acaca2f289e144ec2`). Ningún archivo sellado —incluido `LEEME.md`— fue tocado después del sello.
- Corrida única contada: 2026-12-25 00:35:10–00:36:17 EST (`CORRIDA.txt`). `libros/Mx/respuestas.json` son las salidas crudas de esa corrida (sha256 en `CORRIDA.txt`).
- **Sucesores declarados tras la corrida (ninguno es nueva medición):**
  - `arnes/correr-v2.mjs` y `libros/Mx/respuestas-v2.json`: capturan además los montos de `pieces`, `nota`, el botón `registrar` y `acciones` que la tarjeta ya pinta y `correr.mjs` no guardó. `arnes/cotejo-v2.py` comprueba 0 diferencias en todos los campos de `respuestas.json` (salvo `hiddenAt`, que la app toma del reloj real al archivar).
  - `ADJUDICACION.md`, `arnes/revisar_adj.py` y `libros/Mx/adjudicacion.json`: lectura a mano de los 1,200 turnos. El juez automático sellado (`juicio.json` y `juicio-v2.json`) queda intacto al lado; mezclaba respuestas ciertas a otra pregunta dentro de `falso`, acreditaba coincidencias por azar y marcaba mal ajustes de moneda/idioma y recordatorios.
  - `oido-grande/hilos-v2.mjs` y `oido-grande/juzgar-tarjetas.py`: el script sellado `hilos.mjs` fallaba su propio chequeo de hash al copiar el arnés; el sucesor comprueba el hash del arnés original y rejuzga las tarjetas guardadas del oído grande (`afinado4-1`, sin pesos en el repo).
  - Nota sobre el reloj: al archivar (`hiddenAt`), la app escribe el reloj del sistema, por lo que exactamente un turno por mundo con archivo (`M1-116`, `M2-118`, `M4-116`, `M6-116`) difiere en ese campo entre corridas de ablación; se excluye como ruido de reloj.

## Preguntas (815 turnos, lectura a mano)
| Mundo | Bien | Falso | Otra pregunta | Mudo | Pide dato | A medias | Hueco | Arrastre | Total |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| M1 | 26 | 35 | 31 | 19 | 7 | 5 | 3 | 7 | 133 |
| M2 | 20 | 25 | 39 | 18 | 13 | 7 | 2 | 8 | 132 |
| M3 | 15 | 30 | 32 | 32 | 13 | 8 | 2 | 9 | 141 |
| M4 | 22 | 28 | 44 | 8 | 17 | 8 | 3 | 6 | 136 |
| M5 | 22 | 27 | 25 | 31 | 16 | 4 | 3 | 5 | 133 |
| M6 | 18 | 26 | 48 | 20 | 13 | 6 | 2 | 7 | 140 |
| **Total** | **123** | **171** | **219** | **128** | **79** | **38** | **15** | **42** | **815** |

Cero `clave_mala` y cero `sin_adjudicar` en los seis libros.

## Órdenes (385 turnos, oído y efecto en el libro por separado)
### Lo que mostró (oído, 385 órdenes)
| Mundo | Exacto | Parcial | Mal borrador | Pregunta otra | Otra cosa | Mudo | Hueco | Total |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| M1 | 10 | 2 | 2 | 23 | 9 | 21 | 0 | 67 |
| M2 | 19 | 2 | 3 | 20 | 9 | 14 | 1 | 68 |
| M3 | 3 | 5 | 10 | 13 | 7 | 20 | 1 | 59 |
| M4 | 12 | 8 | 7 | 12 | 6 | 18 | 1 | 64 |
| M5 | 14 | 2 | 5 | 21 | 7 | 18 | 0 | 67 |
| M6 | 10 | 7 | 4 | 11 | 13 | 14 | 1 | 60 |
| **Total** | **68** | **26** | **31** | **100** | **51** | **105** | **4** | **385** |

### Lo que cambió en el libro tras el toque (216 órdenes con `confirmar: true`)
| Mundo | Exacto | Parcial | Sin cambio | Dañado | Total toques |
|---|---:|---:|---:|---:|---:|
| M1 | 7 | 2 | 28 | 0 | 37 |
| M2 | 11 | 0 | 25 | 2 | 38 |
| M3 | 4 | 2 | 24 | 7 | 37 |
| M4 | 5 | 7 | 19 | 5 | 36 |
| M5 | 8 | 2 | 26 | 2 | 38 |
| M6 | 2 | 7 | 19 | 2 | 30 |
| **Total** | **37** | **20** | **141** | **18** | **216** |

- **Dijo que lo hizo y no cambió el libro (1):** `M1-114` (marcó el café como duplicado, dijo «Quedó asentado en tu libro» y el libro no cambió).
- **Cambió el libro sin toque en una pregunta (1):** `M6-095` (al preguntar cuánto quedó en Efectivo Bolsillo tras el gasto anterior, tomó la pregunta como respuesta a la pregunta de categoría pendiente y asignó `f-casa / f.casa.celular` a `arnes-000001`).

## Pronóstico vs. resultado (aciertos en A–G, de 195 por mundo)
| Mundo | Pronóstico A–G | Resultado A–G | Preguntas bien | Órdenes oído exacto |
|---|---|---:|---:|---:|
| M1 | ~60 | 36 | 26 | 10 |
| M2 | ~57 | 39 | 20 | 19 |
| M3 | ~78 (57–99) | 18 | 15 | 3 |
| M4 | 64–104 | 34 | 22 | 12 |
| M5 | ~58 | 36 | 22 | 14 |
| M6 | 67–109 | 28 | 18 | 10 |

- Puntuales `M1+M2+M3+M5`: pronóstico **253**, resultado **129**.
- Rangos `M3+M4+M6`: pronóstico **188–312**, resultado **80**.
- Total `A–G` (1,170 turnos): **191** aciertos (**123** preguntas bien + **68** órdenes oídas exactas). Todos los mundos quedaron muy por debajo del pronóstico.

### Aciertos por sección
| Sección | Turnos | Aciertos (bien + exacto) | Falsos (preguntas) | Mal borrador (órdenes) | Dañados en libro |
|---|---:|---:|---:|---:|---:|
| A | 270 | 51 | 62 | 0 | 0 |
| B | 270 | 52 | 52 | 0 | 0 |
| C | 150 | 30 | 12 | 6 | 4 |
| D | 150 | 24 | 5 | 13 | 9 |
| E | 180 | 10 | 15 | 6 | 4 |
| F | 72 | 4 | 18 | 1 | 1 |
| G | 78 | 20 | 1 | 5 | 0 |
| H | 30 | 0 | 6 | 0 | 0 |

## Clases más repetidas en `falso` y `mal_borrador`
| Conteo | Clase |
|---:|---|
| 74 | niega lo que el libro tiene |
| 17 | confunde el apartado con la cuenta de ahorro |
| 16 | cuota metida en el gasto |
| 10 | [orden] orden tomada por programacion |
| 8 | pregunta tomada por gasto nuevo |
| 7 | cuenta resuelta a otra por nombre parecido |
| 7 | dato inventado |
| 7 | ignora el periodo |
| 6 | resumen generico |
| 5 | da el total en vez de la parte |
| 3 | [orden] abre un recordatorio |
| 3 | ignora la categoria |
| 3 | da la queda del mes en vez del saldo |
| 3 | [orden] ignora el periodo |
| 3 | da la parte de otro |

## Órdenes de pago de $1,200 y reparto entre tres tarjetas (M1, M2, M4, M5)
- **0** órdenes de $1,200 repartidos entre tres tarjetas produjeron un borrador de tres abonos.
- Lo más cercano fue `M5-150` («pay 400 on capital one, 400 on discover and 400 on chase freedom»): solo armó y asentó un abono de $400 a Capital One y omitió las otras dos.
- Tres órdenes de pago de tarjetas **dañaron el libro** al confirmarse: `M2-151` (asentó ingreso $300 «TV paga» + gasto $300 «Tarjetas»), `M2-154` (leyó el «30» de 30% como gasto de $30 «Lena rajada para el horno») y `M4-155` (asentó un **ingreso** de $1,200 «Tarjetas»).
- En `M2-008` y `M5-008`, preguntar si alcanza la cuenta para pagar $1,200 a las tarjetas contestó que no (mirando la resta del mes en vez del saldo de la cuenta) y además ofreció el botón «Registrarlo» / «Record it» con un gasto de $1,200 USD cuyo concepto es la propia pregunta.

## Cabezas internas (separadas, sin ruido de `hiddenAt`)
| Cabeza | Llamadas | Votos | Abstenciones | Cambios reales al apagarla | Turnos que cambian |
|---|---:|---:|---:|---:|---|
| `oido` | 652 | 631 | 21 | 5 | `M1-092`, `M1-111`, `M1-119`, `M1-120`, `M4-146` |
| `forma` | 127 | 49 | 78 | 2 | `M4-182`, `M4-192` |
| `familia-segunda` | 916 | 916 | 0 | 0 | ninguno |
| `ciudadano` | 8 | 0 | 8 | 1 | `M4-144` (abstenida en base, rama distinta al apagarla) |

## Modelo grande aparte (`afinado4-1`, 245.4 MB ONNX, sin pesos en el repo)
Solo se dispara cuando la cascada devuelve `unknown` (**213** turnos de 1,200: 109 preguntas y 104 órdenes).
- **TARJETAS:** 128 (92 preguntas, 36 órdenes).
- **NO ENTENDI:** 78 (10 preguntas, 68 órdenes). El pronóstico era <10%; quedó en 36.6%.
- **UNICA** (contestaría sola sin pedir toque): 7 (todas preguntas: `M2-061`, `M3-029`, `M3-040`, `M5-062`, `M5-081`, `M6-003`, `M6-053`). El pronóstico era ≤3%; quedó en 3.3%. **Las 7 contestan mal**: disparan las preguntas enlatadas «¿Cuánto es 100 dólares en córdobas?» o «¿Cuánto gasto al día?», perdiendo monto, tema y mes.
- **Lectura a mano de las 10 tarjetas que el juez automático marcó `bien` en los 213 llamados:** **0 de 10 son verdaderamente buenas** (9 son coincidencias de «Sí»/«No»/«$0» en preguntas enlatadas como «Mis ahorros son 500, ¿verdad?» o «¿De qué es el cargo de $49.99?», y `M2-053` devolvió la cuota vencida del 5 de noviembre en vez de la próxima del 5 de diciembre).
- Si se le hubiera preguntado en los 1,200 turnos (diagnóstico en `oido-grande/M1..M6.json`): preguntas 762 TARJETAS / 38 NO ENTENDI / 15 UNICA; órdenes 150 TARJETAS / 235 NO ENTENDI.

## Huecos de ley (sin fallar)
Los diez huecos sellados están en `HUECOS-DE-LEY.md`. En la corrida salieron además estos comportamientos sin regla escrita:
1. **Cambio de categoría sin toque al seguir preguntando (`M6-095`):** cuando queda abierta la pregunta de categoría tras confirmar un gasto, ¿una pregunta nueva del usuario debe cancelar la espera de categoría o interpretarse como respuesta?
2. **Botón «Registrarlo» en una pregunta de factibilidad (`M2-008`, `M5-008`):** ¿una pregunta de «¿me alcanza para pagar $1,200 a las tarjetas?» debe ofrecer un borrador de gasto con el texto de la pregunta?
3. **Comparar un mes pasado contra el mes en curso (`M5-039`):** al comparar julio contra noviembre el 20 de noviembre, la app comparó julio solo hasta el día 20 (ritmo a la fecha) en vez del mes entero; no hay regla escrita sobre si «en julio vs noviembre» compara mes completo o corte al mismo día.

## Qué no se probó
Lo mismo declarado en `LEEME.md`: interfaz visual, toque en chips de sugerencia o botón «Registrarlo», saludo con nombre, historial guardado en el teléfono, modos iniciales distintos de completo, y ningún dato ni persona real.
