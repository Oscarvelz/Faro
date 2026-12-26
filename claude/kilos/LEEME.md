# `kilos`: «2 kilos» no son dos mil

Motor **1.3.1083**, libros sintéticos. El motor lee «¿puedo gastar 30 en 2 kilos de carne?» como un gasto de $2,030. Aquí hay un freno delante de todo que quita la cantidad, multiplica si el precio es por unidad, o dice que eso no es dinero.

## Veredicto
**La puerta no pasa en ningún idioma, por las trampas.** Exigía 0 cambios de 30, y cambian 1 y 2.

| De 24 | español | inglés |
|---|---|---|
| Bien: motor | 0 | 0 |
| Bien: `../lineas-3` | 5 | 3 |
| Bien: **`kilos`** | **23** | **23** |
| Falsos: motor · `../lineas-3` · **`kilos`** | 15 · 14 · **0** | 9 · 9 · **0** |
| Trampas que cambian, de 30 | **1** | **2** |

- **Lo guardado:** 11 de 14,104 filas, todas de fuera (correr, bajar de peso), y 0 de 6,224 turnos.
- **Las tres trampas:** «gastar 90 en un par de zapatos», «90 on a pair of shoes» y «buy beef at 35 a kilo». Toma «un par», «a pair» y «a kilo» por una cantidad y la quita. La cifra que contesta es la buena (90, 90 y 35), pero ahí no tenía que meterse. Sigue en `../kilos-2`.
- **Los dos que no salen:** «si nado 500 metros al día…» (calla) y «if I spend 700 on half a kilo of saffron, where does that leave me?», que contesta el motor sin restar lo programado.

## Lo que salió mal
- **La primera corrida se cayó al guardar:** faltaba la carpeta `corrida/`. No enseñó ningún resultado. La repetí con los mismos archivos sellados.
- **Un falso mío, cazado antes del sello:** «comprando dos cajas de C$1748» pasaba de bien a falso en lo guardado. Está arreglado y declarado en `PRONOSTICO.md`.
- **Pronóstico:** 21 y 20 bien (salieron 23 y 23); español pasaba (no pasa); inglés no pasaba (acerté, por otras frases). Daba 5 bien al motor, y son 0.

## Lo que no prueba
- Examen y vocabulario son de la misma mano: 23 de 24 habla de estas unidades y estas formas, no de cómo lo dirá la gente.
- Dos cantidades en la frase, o dos precios: calla y contesta lo de siempre, con sus fallos.
- No hay ninguna conversación en el examen.

## Rehacerlo
```
H="node --import ../lineas-2/hook.mjs --experimental-strip-types --no-warnings"
REPITE=1 $H corre.ts; CUENTA=1 $H corre.ts; VER=1 $H corre.ts; CHARLAS=1 $H corre.ts
for p in 0 1 2 3: FILAS=1 PARTE=$p TROZOS=<carpeta> $H corre.ts; FILAS=1 TROZOS=<carpeta> $H corre.ts
```
