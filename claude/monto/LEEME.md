# `monto`: la cuenta antes de la pregunta

Motor **1.3.1074**, libros y frases sintéticos. No certifico mi trabajo: la casa reproduce y adjudica.

## Veredicto
**No pasa mi puerta y no la propongo, pero la veta es buena.** «¿Puedo gastar el doble de 300?», «¿me alcanza para tres camisas de 250?», «botas de 90 con 20 % de descuento». Hoy casi nada de eso sale bien, y una de cada tres respuestas es falsa. La pieza hace la cuenta, la dice, y vuelve a preguntar con el resultado:

> «La mitad de C$2,300 es C$1,150. Sí, puedes con ese gasto…»

| De 44 por idioma | español | | inglés | |
|---|---|---|---|---|
| | bien | falso | bien | falso |
| Motor | 1 | 18 | 0 | 16 |
| Todo lo propuesto junto | 2 | 19 | 2 | 18 |
| **Con `monto` delante** | **38** | 1 | **40** | 2 |

Los falsos de hoy son de los malos: «Sí. Después de ese gasto te quedan C$5,238», con la cifra sin multiplicar.

| Puerta | español | inglés |
|---|---|---|
| 80 % de aciertos | 86 % sí | 91 % sí |
| Ningún falso en lo que toca | 1 **no** | 1 **no** |
| Fuera, no toca ninguna de 24 | 1 **no** | 0 sí |
| Filas viejas: ninguna buena estropeada, ninguna de fuera cambiada | toca 36; **9 de fuera** | |

## Lo que salió mal
- **«¿Me alcanza para una cama doble de 280?»** → la dobla.
- **«¿Me quedo en rojo si compro dos llantas de 460?»** → «2 por 460 son $920. No: con lo programado cierras el mes en $1,162». El motor no resta el gasto en esa forma. Mi cuenta delante hace que parezca que sí. Un falso en español y uno en inglés; en la otra fila de cada idioma acierta el sí o el no sin contar el gasto.
- **«Ciento treinta y ocho dólares con cincuenta centavos»**, en una fila vieja: pierde los centavos.
- Si lo de después no contesta, la pieza se calla y vuelve el motor con su falso.
- **Las 9 de fuera** estaban en «callar» porque aquellas piezas no sabían hacer la cuenta. Ahora se contestan. Van contra mi regla escrita, así que cuentan en contra.
- Filas viejas que hoy estaban bien y toca: 16. No las volví a juzgar aquí; lo hago en la segunda.

## Pronóstico contra resultado
| | dicho | salió |
|---|---|---|
| Motor, bien (es · en) | 5 · 3 | 1 · 0 |
| Falsos del motor | 20 · 6 | 18 · 16 |
| Con `monto` | 34 · 33 | 38 · 40 |
| Falsos en lo que toca | 0 | 1 · 1 |
| Fuera | 1 | 1 |
| Viejas que toca | menos de 20 | 36 |

Creí que el inglés callaba. No: contesta con la cifra sin multiplicar.

## Lo que sigue: `../monto-2`
Hacer la pregunta en la forma que ya sé que resta lo programado, en vez de repetir la frase de la persona; no doblar camas; callar con centavos sueltos. Con otro examen.

```
$N corre.ts; CUENTA=1 $N corre.ts; VIEJAS=1 $N corre.ts; REPITE=1 $N corre.ts
```
