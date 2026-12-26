# `especimenes-9`: preguntas nuevas que el motor toma por continuación

Motores **1.3.1080** y **1.3.1081**, libros sintéticos. Es un defecto del motor: **aquí se mide, no se cura.**

## El fallo
Primero «¿cuánto me entró este mes?». Después, una pregunta entera y distinta:

| Se pregunta | El motor 1.3.1081 | La misma, al abrir la charla |
|---|---|---|
| «¿cuánto **gasté** en octubre?» | «en octubre de 2026 **entraron** C$17,640» | gastaste C$11,228 |
| «¿cuánto **mandé** en diciembre?» | «en diciembre de 2026 **entraron** C$14,606» | mandaste C$2,203 en remesas |

Y tras «¿cuánto gasté en enero?», a «¿cuándo me toca pagar el alquiler?» contesta «en enero de 2027, solo en Alquiler: $280».

Conserva lo que se pedía antes (lo que entró, lo gastado) y solo cambia el mes. La respuesta nombra lo que cuenta, pero **es respuesta a otra pregunta**, una de las tres malas de la ley 25. «Mandé» leído como «entraron» toca además la ley 23.

## Cuenta
Diez preguntas enteras, a secas y con «dime», detrás de dos primeras, en cuatro libros por idioma: 160 casos por idioma. Se compara con lo que el mismo motor contesta a solas.

| Dan **otra cifra** que a solas, de 160 | 1.3.1080 | **1.3.1081** | 1.3.1081 con lo mío delante |
|---|---|---|---|
| Español | 16 | **64** | **0** |
| Inglés | 8 | **12** | **0** |

- En español, a secas: «mandé» (con remesas o sin ellas) y «en qué gasté más», 8 de 8; «gasté», «entró» y «pagar el alquiler», 4 de 8.
- No le pasa con «cuánto debo», «mi gasto más grande», «ahorrado» ni «puedo gastar 100».
- **Lo que ya fallaba en la 1.3.1080** era solo «¿en qué gasté más en octubre?».
- **Con lo mío delante** (`../suelto-3/junto.ts`) las 320 salen como a solas. Es un pleno, y por tanto sospechoso: las diez preguntas son de las que mis piezas ya conocen. Con palabras que ninguna conoce, el motor contestará lo suyo.

## Lo que esto no dice
- «Igual que a solas» no es «bien»: a solas, «¿en qué gasté más en octubre?» contesta en español con este mes.
- No conté frases más sueltas ni terceras preguntas.
```
$N especimenes.ts; VER=1 $N especimenes.ts; JUNTO=1 $N especimenes.ts
```
