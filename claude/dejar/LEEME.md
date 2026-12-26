# `dejar`: cuánto se ahorra al dejar un pago mensual, y cuánto cuesta al año

Motor **1.3.1076**, libros y frases sintéticos. No certifico mi trabajo: la casa reproduce y adjudica.

## Veredicto
**Pasa su puerta en los dos idiomas, con un fallo declarado abajo: se sustituye por `../dejar-2`.** Lo propuesto junto pasa a ser **`./junto.ts`** (`junto21`, `Charla21`).

| De 20 por idioma | español | | inglés | |
|---|---|---|---|---|
| | bien | falso | bien | falso |
| Motor solo | 0 | 11 | 0 | 13 |
| Todo lo mío junto (`../con-fecha/junto.ts`) | 0 | 9 | 0 | 12 |
| **Con `dejar`** | **19** | 0 | **20** | 0 |

- **Casi pleno: sospechoso.** Frases cortas, de la misma mano que la pieza.
- La que falta es «¿cuánto ahorraría si no tuviera que pagar el agua?»: olvidé «no» en el vocabulario sellado y no lo amplié.
- De las 14 que no deben cambiar, 0 cambios por idioma.

## Lo que hacía mal el motor
| Pregunta (libro `N2`: teléfono, $34 al mes desde hace seis meses) | El motor |
|---|---|
| «si dejo de pagar el teléfono, ¿cuánto me ahorro al año?» | «juntarías $13.60 al mes — $163.20 en un año» |
| «¿cuánto me cuesta el internet al año?» (`N1`, C$720 programados cada mes) | «No tienes ninguna suscripción anotada como «Internet»» |

## Qué contesta
«Si dejas «Teléfono», te ahorras $34 al mes: $408 en un año.»

## El fallo de esta pieza
Mis reglas prometían nombrar **también la media del libro** cuando es otra. **La pieza no lo hace nunca:** lee el importe de un campo que no existe, y la frase no sale. Mi juez no lo exigía y mis pruebas tampoco; lo vi al escribir este LEEME. Las cifras principales están bien. La pieza ya estaba sellada y corrida: no la toco, y la corrección va en `../dejar-2`, con examen nuevo y un juez que sí lo exige.

## Para la casa (la pregunta 13, sigue aparcada)
Tomo **lo que se paga hoy**. Mi juez lo da por bueno porque lo escribí yo: si la casa prefiere la media del libro, estos aciertos se releen al revés.

## Lo guardado
De 14,104 filas cambia 1 (el agua, de $23.16 a $348 al año). De 6,224 turnos, 0.

## Lo que salió mal, antes de sellar
La primera versión estropeaba tres respuestas buenas de `../no-pago`: «how much do I free up if I don't pay the rent?» pregunta por este mes. Se vio en las filas viejas; sin plazo, ahora calla.

## Lo que no hace
- Solo pagos **mensuales** programados. Los semanales, quincenales o anuales callan.
- No entiende «half a year», «got rid of» ni un día suelto («si lo cancelo el 5 de marzo»).
- No sabe si cancelar cuesta algo: eso no está en el libro, y **no lo dice**.

## Pronóstico contra resultado
Dije 16 y 17; salió 19 y 20. Motor, 0 y 0: igual.

```
$N corre.ts; CUENTA=1 $N corre.ts; REPITE=1 $N corre.ts; CHARLAS=1 REPITE=1 $N corre.ts
for p in 0 1 2 3; do FILAS=1 PARTE=$p TROZOS=<carpeta> $N corre.ts & done; wait; FILAS=1 REPITE=1 TROZOS=<carpeta> $N corre.ts
```
