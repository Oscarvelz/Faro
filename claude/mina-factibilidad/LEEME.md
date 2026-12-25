# La veta de `factibilidad`: «¿me alcanza para esto?»

Medido contra main **1.3.1060** (fuente `60f16436`, punta `9a3ea07f`). Libros y frases sintéticos. No certifico mi trabajo: la casa reproduce y adjudica.

## 1. Veredicto
**Se proponen las «juntas»** (`juntas()` en `manos2.ts`): unas manos que reescriben la pregunta con su monto, su moneda y su día, y una cabeza pequeña que entra solo donde a las manos les falta una palabra.

| Examen ciego para ellas | bien | falso | otra pregunta | mudo | contesta fuera | neto |
|---|---|---|---|---|---|---|
| **Juntas** | **54 de 101** | 0 | 0 | 47 | 0 de 124 | **54** |
| La grande | 0 | 0 | 0 | 101 | 14 | −14 |
| La pregunta fija, «¿Me alcanza el mes?» | 0 | 0 | 101 | 0 | 124 | −225 |
| El silencio | 0 | 0 | 0 | 101 | 0 | 0 |

- **Costo entero:** 0.036 MB (0.013 de cabeza y 0.024 de código) y **0 MB de base**. Reusa además 0.006 MB de código de las tajadas.
- **Los 488 aciertos perdidos de la grande:** ahora se contestan 473. 452 bien, 21 falsos y 15 mudos. Es contraste: esas filas ya las conocía.
- **Antes de servirla, lea el punto 2.** Hay un «Sí» del motor que ignora lo que falta por pagar.

## 2. Lo que la casa tiene que decidir
**«¿Puedo gastar 9900?» no resta los pagos programados del mes.** En P01 del ×12, con C$915.61 por pagar:

| Pregunta | Qué contesta el motor |
|---|---|
| «¿Puedo gastar 9900?» y «¿Me alcanza para 9900?» | **Sí**, te quedan C$281 |
| «¿Puedo pagar 9900 el día 28?» | **No**, te faltan C$634.61 |
| «¿Puedo gastar 9,900.50?» | **No**: ese camino sí resta lo programado |

- Pasa en 3 de los 24 perfiles del ×12 (P01, P06 y P24). Allí la respuesta del día 31 y la de hoy no coinciden.
- Mis piezas usan la primera forma cuando no se dijo un día, así que heredan ese «Sí». **Mis libros no traen pagos programados y mi examen no lo mide.**
- Salidas posibles: que el motor reste lo programado en las dos formas, o que las manos pregunten siempre por el último día del mes. No probé ninguna.

## 3. Cómo se llegó
| Corrida | Pieza | bien | falso | contesta fuera | Cumple |
|---|---|---|---|---|---|
| Primera: 190 de dentro, 203 de fuera | manos, versión 1 | 109 | 0 | 0 | sí |
| | tajada (cabeza y manos) | 110 | 0 | 0 | sí |
| | compuerta (la grande abre) · estudio, 245 MB | 129 | 0 | 3 | — |
| | la grande | 0 | 0 | 2 | |
| Segunda: 101 y 124 | manos, versión 1 | 45 | 0 | **32** | **no** (26 %, tope 5 %) |
| | tajada | 45 | 0 | **19** | **no** (15 %) |
| | manos, versión 2 | 45 | 0 | 0 | sí |
| | **juntas** | **54** | 0 | 0 | **sí** |

- **La primera corrida salió demasiado limpia.** El contraste con los libros viejos enseñó lo que mi examen no traía: «ok, 140 dollars in cordobas» se contestaba como gasto, y «el viernes tengo que pagar 300 de gasolina», como pregunta.
- **Segundo examen, sellado antes de corregir,** cargado de avisos, órdenes y conversiones. Ahí cayeron la versión 1 y la tajada sola.
- **La versión 2** exige que la frase pregunte si se puede. Las palabras nuevas salieron de los mudos del primer examen, ninguna del segundo.
- **La elección** siguió la regla escrita antes: si dos cumplen, la de mayor neto cuando la diferencia pasa de 3 filas. Son 54 contra 45.
- Sobre el primer examen, ya visto, las juntas contestan 175 de 190 y 0 de 203 fuera. Ese número no es ciego.

**Partes del segundo examen, juntas:** español 15 de 47, inglés 39 de 54, con día 15 de 23. **El español quedó flojo.** Cada forma sale bien o calla entera: 18 formas de 34.

**Lo que callan:** «¿habrá para…?», «¿soy capaz de pagar…?», «¿llegaré a pagar… el 28?», «¿me va a dar para…?», «¿tengo de dónde pagar…?», «can I commit to paying…», «would… be manageable?». También «can you tell me if…» y «quick question…», 7 filas del ×12.

## 4. Qué hacen y qué callan
- **Leen** `C$1,250.50`, `2.5k`, `2 mil`, «mil quinientos», «fifteen hundred», «dollars», «bucks», «córdobas», y el 28, mañana, el viernes.
- **Escriben sin coma de miles**, porque el motor inglés la lee mal (punto 5).
- **Con día** preguntan «¿Puedo pagar X el día N?», y la respuesta nombra ese día.
- **Callan** ante lo que se repite, varias unidades, dos cifras, otro bolsillo, préstamos, ahorro, consejo, otra persona, el pasado, otro mes, «¿me quedo sin nada si…?», `1.250` y «pesos».

## 5. Visto de paso en el motor
Son preguntas que contesta sin ayuda. No conté frecuencias: el armado prueba varias veces cada forma.

| Pregunta | Qué contesta |
|---|---|
| «Can I spend 1,250.50?», quedan 1,869 | te sobran 1,618.50: restó 250.50 |
| «unas llantas valen 16.5k, ¿las puedo pagar?», quedan 13,791 | **Sí**: leyó C$16.50 |
| «can I lend 4k to my cousin?» | Sí, contando $4 |
| «¿tengo con qué pagar 5.5k y también 90 de luz?» | Sí, contando C$95.50 |
| «¿quedo en rojo si pago 20000?», quedan 13,791 | **No**: no contó el pago |
| «¿me da para dos entradas de 9000 cada una?» | Sí, contando una |
| «¿puedo pagar 9200 con la tarjeta?» | lo resta de la queda |
| «¿puedo invitar a 40 personas?» | Sí, con un gasto de C$40 |

**El hueco es más estrecho de lo que parecía.** De las formas de dentro que probé, el motor ya contesta muchas sin ayuda. El examen trae solo las que calla.

## 6. Contraste (no decide y no es ciego)
Los 10,066 turnos que el motor calló en el ×12 y el libro nuevo, con el juez de cada libro.

| Pieza | responde | bien | falso | por revisar |
|---|---|---|---|---|
| Manos, versión 1 | 505 | 475 | 28 | 2 |
| **Juntas** | 496 | 475 | 21 | 0 |

- **Los 21 falsos** salen de tres perfiles (P04, P17 y P19). El monto se lee bien; el motor y la clave del ×12 calculan distinta la queda (en P04, 5,495 contra 1,445). P04 trae un cobro y P17 un apartado; en P19 no averigüé la causa.
- Ninguna de las piezas anteriores contesta en estos dos exámenes, y las juntas no contestan en los suyos.
- De las 275 frases del mapa anterior contestan 3. Una es de `gustos`: «can I treat myself to something for 25?».

## 7. Pronóstico contra resultado
| Qué | dicho | salió |
|---|---|---|
| Primera: manos, bien / contesta fuera | 95 / 4 | 109 / 0 |
| Primera: tajada | 80 / 3 | 110 / 0 |
| Primera: compuerta | 115 / 5 | 129 / 3 |
| La grande vota `factibilidad`, de 190 | 125 | 168 |
| Qué propondría | manos solas | **juntas** |
| Segunda: versión 1 | 40 / 8 | 45 / **32** |
| Segunda: versión 2 | 55 / 3 | **45** / 0 |
| Segunda: juntas | 65 / 4 | **54** / 0 |

## 8. Examen, juez y sellos
| Hora (UTC, 2026-12-25) | Qué | Commit |
|---|---|---|
| 08:03 | **A:** libros, examen y reglas | `fbbafbb9` |
| antes de la primera corrida | **B:** piezas, material, juez y pronóstico | `677a77b7` |
| | primera corrida | `339343f1` |
| antes de corregir | **A2:** segundo examen | `24bcc850` |
| antes de la segunda corrida | **B2:** versión 2 y pronóstico | `a1a006b7` |

La hora exacta de cada uno está en su archivo `SELLO-*.txt`.

- **La verdad** sale de sumar el libro sin motor. «Bien» pide el sí o el no correcto, el resto correcto (margen de 5 centavos) y el día si se dijo.
- **El juez** repite mi juicio a mano 105 de 105. El piloto le encontró dos fallos (la tilde de «Sí» y la palabra «expense»), corregidos antes del sello B. Después no se movió.
- **Material:** 5,949 frases de gramáticas mías. Ninguna frase de examen está en él, salvo un monto suelto; una prueba lo vigila.

## 9. Lo no ciego y lo no probado
- **Un solo autor** para examen, piezas y juez. El segundo examen lo escribí sabiendo qué había fallado y usa los mismos seis libros.
- **Filas no independientes:** el primero tiene 64 formas de dentro y el segundo 34, cada una hasta tres veces.
- **Sin medir:** libros con pagos programados, presupuestos, apartados o dos monedas dentro del libro. Los montos sí se dijeron en las dos.
- **Sin probar:** la app viva, el teléfono, tiempos, voz real con sus errores y frases de personas reales.
- `origin/main` ya va más adelante. No lo abrí ni lo medí.

## Reproducir
Desde esta carpeta, con `R="node --import ../asesor-libro-nuevo/hook.mjs --experimental-strip-types --no-warnings"`. Todo va por entorno.
```
$R --test factibilidad.test.ts                  # 12 pruebas
PRUEBA=1 $R juez.ts                             # 105 de 105
SALE=/tmp/p.json $R entrenar.ts                 # los mismos pesos
REJUICIO=1 $R medir2.ts                         # cuentas de la segunda corrida
FALTAN=lista.json $R medir2.ts                  # lo que ha de oír la grande
OIDO_DIR=<paquete> TEXTOS=lista.json SALIDA=voces.json $R ../asesor-libro-nuevo/oido/oir.ts
VOCES=voces.json $R medir2.ts                   # la segunda corrida entera
QUE=examen VOCES=voces.json SALIDA=x.jsonl $R medir.ts ; QUE=examen CORRIDA=x.jsonl $R medir.ts
```
