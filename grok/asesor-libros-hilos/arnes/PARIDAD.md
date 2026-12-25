# Paridad de arnes/correr.mjs con ask-box.tsx (Faro 1.3.1059)

Fuente revisada línea por línea: `/workspace/faro-src-1059/src/components/faro/ask-box.tsx`, líneas 440–1090.
Copia instrumentada usada por el arnés: `/workspace/faro-arnes-1059` (sin tocar `faro-src-1059`).
Instrumentación mínima en la copia:
- `src/lib/faro/money.ts`: `uid()` delega en `globalThis.__FARO_UID__` cuando existe (IDs deterministas).
- `src/lib/faro/reducer.ts`: `new Date().toISOString()` delega en `globalThis.__FARO_NOW__` cuando existe (reloj determinista +1 min/turno).
- `src/lib/faro/cabeza-{oido,forma,familia-segunda,ciudadano}.ts`: conteo de llamadas/votos/abstenciones y apagado real (`disabled`) para ablación.

## Correspondencia paso a paso

| Paso en `ask-box.tsx` | Líneas | En `arnes/correr.mjs` |
|---|---|---|
| Diálogo de crear pendiente (`crear.propuesta`, cancelación, `crearRespuesta`, `usar` con `locatePendingLine` o borrador abierto) | 470–498 | Implementado exacto |
| Continuación de relato (`relato.kind === "ask"`, casillas `concepto/monto/accion/origen/destino`) | 511–522 | Implementado exacto |
| Continuación de programa (`programa.kind === "ask"`, `parsePrograma` sobre texto acumulado) | 529–541 | Implementado exacto |
| Continuación y refinamiento de orden (`orden.kind === "ask"` o `esRefinamientoOrden`) | 555–566 | Implementado exacto |
| Turno del nombre del Asesor (`pendingNameAsk`, `cleanAdvisorName`, `renameQuestion`, `renameAskBack`) | 571–589 | Implementado exacto |
| Limpieza de borradores abiertos en turno nuevo | 590–603 | Implementado exacto |
| Ajuste de alcance de exportación viva (`ajustarPlan`) | 606–610 | Implementado exacto |
| Puerta de exportación (`analizarEntrega`, `planExpediente`, bloqueado, tarjeta, falta corte/territorio, preguntar) | 620–644 | Implementado exacto (muestra texto/resumen visible) |
| Puertas directas (`!cls.isQuestion`): `parseRelato` (`bareOnly`/`bareAsk` ceden turno), `parsePrograma`, `parseOrden`, `crearInicio` | 660–725 | Implementado exacto; borran `frame` y `convo` |
| Patrones (`askPatternsOf`), frontera de libreta (`alPreguntar`), `answerFollowUp`, `answerBankQuestion`, `aplicarTurno` | 744–766 | Implementado exacto |
| Caída a `relatoDesnudo` y `relatoAccion` cuando `r.kind === "unknown"` | 771–791 | Implementado exacto |
| Efectos de respuesta (`rename`, `personSave`, `greetSpent`) | 830–838 | Implementado exacto |
| Acuse sin acción (`acuseSolo`, `acuseLine`, incrementa `tratoCount`, no limpia hilo, no llama oído grande) | 849–860 | Implementado exacto |
| Puerta de reserva de orden (`parseOrden` tras `unknown`, no limpia hilo, no llama oído grande) | 861–869 | Implementado exacto |
| Señal de oído grande (`kind === "unknown"` sin acuse, sin pin, sin orden de reserva) y `convoTurnoMuerto` | 870–885 | Implementado exacto |
| Renovación de `frame` y `convo` (`convoAfterFollowUp` o `r.convo`) y `forgetAlias` / `touchAlias` | 886–909 | Implementado exacto |
| Oferta de crear (`crearOffer`, solo oferta salvo `turn.tocaCrear`) | 1054–1063 | Implementado exacto |
| Confirmaciones: `confirmCrear` (con `fixedId` y ubicación en borrador abierto), `confirmRelato`, `confirmPrograma` (solo `kind === "schedules"`), `confirmOrden` | 1003–1088 | Implementado exacto |

## Qué queda fuera del arnés (diferencias declaradas respecto a la app)

1. **Interfaz visual y toques secundarios**: botones de sugerencia (`acceptProposal`), botón `register` (bandeja de borradores desde `result.draft`), toque de desambiguación `askBack(o)` con `pin`, tarjeta de capacidades `showCaps`, y edición del texto enviado (`editAsked`).
2. **Identidad de la persona en pantalla**: `personName` va vacío (no se teje el nombre de la cuenta con `weaveGreetingName`/`weaveFarewellName`, `nameCall`, `whoami`). `greetPending` va en `false`.
3. **Registro de preguntas (`askRecord` / `localStorage`)**: no se persiste `askRecord` ni el eco histórico de sesiones pasadas, para que el `diffLibro` refleje solo mutaciones reales del libro financiero y el arnés no dependa de `localStorage`.
4. **Modo de la app**: arranca siempre en `"completo"` (cambia si una orden de ajuste de modo se confirma).
5. **Oído grande (ONNX/LLM local)**: el arnés no lo ejecuta; marca `oidoGrande: true` exactamente donde `ask-box.tsx:871` llamaría `oirPregunta(clean)`.

## Prueba de determinismo y ablación real en `ensayo/`

- Dos corridas consecutivas sobre `ensayo/` producen el mismo `sha256` byte a byte.
- La ablación (`arnes/ablacion.mjs`) corre 5 subprocesos independientes (base + 1 por cabeza sin cargar sus pesos y con sus funciones forzadas a `null`) y demuestra cambio visible en las 4 cabezas sobre `ensayo/`:
  - `oido`: `E-07` («¿me registras un gasto de 300 en farmacia?») — con cabeza `unknown` (vota `anotar`), sin cabeza `answer`.
  - `forma`: `E-08` («what about spending in October») — con cabeza `answer` (vota `F6`), sin cabeza `unknown`.
  - `familia-segunda`: `E-09` («deuda que tengo con mi hermano») — con cabeza `answer` (vota `deudas`, rescatada en `ask2.ts:37710`), sin cabeza `unknown`.
  - `ciudadano`: `E-10` («¿cuánto debo en la tarjeta?») — con cabeza responde el total de tarjetas (descarta el empate débil sobre «Tarjeta Credito» en `ask2.ts:23169`), sin cabeza responde erróneamente solo por «Tarjeta Credito».
