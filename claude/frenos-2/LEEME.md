# `frenos-2`: lo que enseñaron `ciego-3` y `ciego-4`

Motor **1.3.1076**, libros y frases sintéticos. No certifico mi trabajo: la casa reproduce y adjudica.

## Veredicto
**Pasa la puerta que escribí, pero un freno está mal pensado** (abajo). Lo propuesto junto pasa a ser **`./junto.ts`** (`junto23`, `Charla23`).

| Por idioma | español | | inglés | |
|---|---|---|---|---|
| | antes | con frenos | antes | con frenos |
| Una cantidad en una fecha lejana, de 8, bien | 0 (6 falsos) | **8** | 0 (5 falsos) | **8** |
| Trampas en que habla la pieza frenada, de 21 | 3 | **0** | 8 | **0** |
| Trampas en que habla otra pieza | 3 | 3 | 1 | 1 |
| Las 24 que no deben cambiar: cambios | | 0 | | 0 |

- «Antes» es `../dejar-2/junto.ts`. El motor solo, en las fechas lejanas: 0 bien, 5 falsos en español y 2 en inglés.
- 8 de 8 en los dos idiomas es un pleno: sospechoso.

## El freno mal pensado
Callo `con-fecha` ante «¿cuánto queda por pagar del internet?». Decía: «Internet», **$39, … sale el 22 de febrero**». Es justo lo que se pregunta. Callándola habla el motor: «En este mes gastaste $0 en Internet». **Pasa una vez por idioma, y es a peor.** Lo clasifiqué como trampa sin mirar lo que contestaba. Mi puerta no lo ve, porque cuenta quién habla y no qué dice. Lo deshago en `../porvenir-2`, que contestará eso directamente.

## Qué hace
- «Si gasto 80 el 5 de abril, ¿cuánto me queda?» → «Esos $80 no tocan febrero, que cierra con $268 con lo programado ya descontado. Lo que te quedaría el 5 de abril de 2027 no lo puedo decir: tu libro no dice qué entrará ni qué saldrá hasta entonces.»
- Calla `promedio` ante «¿qué día…?», `extremos` ante lo que viene, `ventana` ante comisiones, `calendario` ante «¿y mañana qué?», `estacionalidad` ante «¿en qué fue?» y `llanas` ante «¿qué hago si…?».

## Lo que queda mal
- «¿Y el 25 qué?» → `cargo` habla de un gasto de $25 en restaurantes. Toma el día por dinero.
- Callar no arregla al motor: «el mes más caro del año, ¿qué compré?» recibe de él la misma respuesta que daba mi pieza.

## Lo guardado
De 14,104 filas cambian 3: dos pasan a la buena del motor y una a silencio. De 6,224 turnos, 0.

## Lo que salió mal, antes de sellar
La primera versión estropeaba dos («¿hay un mes en que gaste más en muebles?») y callaba dos buenas («¿en qué debería gastar menos?»). Se vio en las filas viejas.

## Pronóstico contra resultado
`alla`: dije 7 y 7; salió 8 y 8. Trampas con frenos: dije 1 y 1; salió 0 y 0. Antes de los frenos: dije 8 y 8; salió 3 y 8.

```
$N corre.ts; CUENTA=1 $N corre.ts; REPITE=1 $N corre.ts; CHARLAS=1 REPITE=1 $N corre.ts
for p in 0 1 2 3; do FILAS=1 PARTE=$p TROZOS=<carpeta> $N corre.ts & done; wait; FILAS=1 REPITE=1 TROZOS=<carpeta> $N corre.ts
```
