# `pague`: ¿lo pagué ese mes?, ¿me salté alguno?

Motor **1.3.1074**, libros y frases sintéticos. No certifico mi trabajo: la casa reproduce y adjudica.

## Veredicto
**Pasa su primer examen: 56 de 56 en los dos idiomas. Es sospechoso y no la propongo hasta el segundo, `../pague-2`.**

> «¿Ya pagué el alquiler de enero?», con el alquiler de enero pagado.
> **Motor:** «Todavía no: "Alquiler" sigue por pagar — C$4,800, vence el 24 de febrero de 2027». **Con la pieza:** «Sí: en enero de 2027 pagaste C$4,800 de Alquiler, el día 24.»

| De 56 por idioma | español | | inglés | |
|---|---|---|---|---|
| | bien | falso | bien | falso |
| Motor solo | 13 | 18 | 4 | 27 |
| Todo lo mío junto | 19 | 18 | 9 | 30 |
| **Con `pague` delante** | **56** | 0 | **56** | 0 |

De fuera, 0 cambios en 64. En las 14,104 filas viejas no habla nunca.

En `../especimenes-3` lo di por defecto solo del inglés. **También pasa en español:** «¿pagué el alquiler en diciembre?» sale bien, pero «¿ya pagué el alquiler **de** enero?» y «¿está pagado el alquiler de diciembre?» dan «Todavía no».

## Qué contesta
- **Pagado:** sí, con monto y día; si hubo dos pagos, el total.
- **No está:** «En tu libro no hay ningún pago de Agua en octubre de 2026: el anterior es del 5 de septiembre y el siguiente, del 5 de noviembre». Dice lo que hay en el libro, no que no se pagara.
- **¿Me salté algún mes?** Los que faltan, desde el primer pago del libro hasta el mes pasado.
- **Antes del libro:** «Tu libro empieza en…».

Calla si el nombre no está en el libro, si es cuota de préstamo o ahorro, si pregunta por este mes y, en español, si no hay signo de pregunta («pagué el agua en octubre» puede ser un dictado).

## Sospechoso por pleno
- Las formas del examen y las de la pieza las escribí yo, con minutos de diferencia. Que no fallara ninguna dice que se parecen, no que la gente pregunte así.
- La clave y la pieza leen el mismo libro del mismo modo.
- Un pago hecho el día 2 por la cuota del mes anterior cuenta para el mes en que se hizo. No está probado.

## Pronóstico contra resultado
| | dicho | salió |
|---|---|---|
| Español: motor · todo · con pieza | 14 · 16 · 52 | 13 · 19 · 56 |
| Inglés: motor · todo · con pieza | 2 · 3 · 51 | 4 · 9 · 56 |
| Falsos en lo que toca · fuera | 0 · 0 | 0 · 0 |

```
$N corre.ts; CUENTA=1 $N corre.ts; REPITE=1 $N corre.ts; FILAS=1 $N corre.ts
```
