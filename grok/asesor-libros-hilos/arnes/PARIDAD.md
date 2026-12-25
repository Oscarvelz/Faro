# Paridad con ask-box.tsx, líneas 470 a 950

| Paso de `ask` | Línea de la caja | Arnés |
|---|---|---|
| Diálogo de crear pendiente | 470-496 | `turno`, bloque `ses.crear` |
| Respuesta «usar» ubica el movimiento | 482-492 | `locatePendingLine` o el borrador abierto |
| Respuesta de relato | 511-521 | `parseRelatoRespuesta` |
| Respuesta de programa | 529-540 | `parsePrograma` sobre el texto guardado |
| Respuesta de orden | 554-565 | `parseOrdenRespuesta` |
| Exportación borra marco y convo | 619-642 | `via: exportacion` |
| Relato, programa, orden y crear borran marco y convo | 674-725 | igual |
| Patrones del libro | 744 | `askPatternsOf(st)` |
| Seguimiento y cascada | 757-761 | mismos argumentos, con patrones |
| Turno muerto | 878-883 | `convoTurnoMuerto` |
| Convo de cascada y de seguimiento | 891-892 | `r.convo` y `convoAfterFollowUp` |
| Olvidar y tocar alias | 893-909 | `forgetAlias` y `touchAlias` |
| Orden de reserva no borra marco | 860-868 | igual |
| Oferta de crear desde un relato sin categoría | 1055-1060 | `abrirCrear` |
| Confirmar relato, programa, orden, crear | 1003-1088 | mismas costuras; limpia solo ese estado |

Queda fuera: la pantalla, el saludo con nombre, `greetPending` (va en falso), el registro de preguntas, los botones, el modo distinto de completo y el oído grande. El oído grande lo corre Oscar; el arnés solo marca `oidoGrande` cuando la cascada queda muda y no es acuse.

Prueba de hilo del ensayo, con las frases de `banco.test.ts`: «¿Cuánto gasté este mes?», «¿Y el mes pasado?», «¿Por qué?». Las tres respuestas del arnés salieron iguales a las del motor con la misma costura.

La oferta de crear ya no abre sola: hace falta `tocaCrear`. El acuse guarda su línea. El diff lista cada cambio. El oído grande lo corre la revisión, aparte.
