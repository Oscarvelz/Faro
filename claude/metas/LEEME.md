# `metas`: «necesito X en N meses, ¿cuánto al mes?»

**PROPUESTO.** Motor 1.3.1071, la que vive; al lado, 1.3.1060 y 1.3.1070, con cuentas idénticas. Ocho libros sintéticos. No certifico mi trabajo.

**Qué arregla:** hoy Faro toma la meta por lo que se aparta cada mes y promete millones: «necesito 95000 en 15 meses» → «tendrías C$52,323,458». La mano saca la meta y el plazo, y le hace al motor la pregunta que sí contesta bien: «¿Cuánto tengo que ahorrar al mes para llegar a X en N meses?».

## La cuenta: 48 preguntas de dentro y 24 de fuera por idioma

| | español: bien / falso | inglés: bien / falso |
|---|---|---|
| El motor solo | 12 / 18 | 11 / 21 |
| La fila entera | 12 / 18 | 11 / 22 |
| La mano, detrás de la fila | 43 / 1 | 41 / 5 |
| **La mano, delante de la fila** | **44 / 0** | **42 / 4** |
| Se mete en las de fuera | 0 de 24 | 0 de 24 |

- **Los 4 falsos del inglés son del motor**, en frases que la mano calla. Suyos no hay ninguno: 86 tomadas, 86 bien.
- **Exámenes viejos** (los 39 de `../conjunto2` y el de `../candidatas-2`): toma 31 filas, las 31 quedan bien; antes lo estaban 9. No toma ninguna de fuera ni estropea ninguna.
- **Pasa su puerta** en los dos idiomas: pedía 34 de 48.

**Dónde va: delante de la fila**, con remesas y su veto siempre antes que ella (ley 23). Detrás pierde una por idioma.

## Un pleno, y por eso sospechoso
- 86 de 86 y 31 de 31 son plenos. **Las frases y la mano salen de la misma cabeza**, y conocía el examen cuando escribí la mano. La mano no se probó contra él antes del sello B, pero la cuenta sale alta por eso.
- De las 31 viejas, 23 son de las dos `candidatas` y 8 de `nada`: también frases mías.
- Hace falta un segundo examen con otras maneras de decirlo, como el que tumbó a las doce de `../candidatas`.

## Lo que salió mal
- **Calla 10 de 96**, cinco frases: «¿cuánto **debo** guardar…?» (lee «debo» como deuda), «me propuse juntar… ¿de a cuánto sale?», «how much a month **completes**…», «**down payment**» (lo lee como pago) y «how much **would I have** to set apart». Las tres de «debo», «down payment» y «would I have» son vetos míos demasiado anchos. No los toqué después de ver el examen.
- **Mi pieza `contrafactual` tiene el mismo defecto que el motor:** «ahorrar C$260000 en 22 meses, ¿cuánto es al mes?» → «Si ahorro 260000 al mes…», y además pierde la moneda. Con la mano delante no llega a verla; sola, falla.
- El pronóstico decía 36 y 36 con un falso; salió 44 y 42 sin ninguno. El motor solo sabía más de lo que creí: 12 y 11, no 1 y 1.

## No probado
- Metas con dos montos («tengo 300 y quiero 5000»): calla. Plazos en semanas o con día («para el 15 de marzo»): calla en los tres. Probado con una o dos frases, no con examen.
- Libros sin ahorros apuntados o con la meta ya cumplida.
- «Lo que falta» cuenta **todo** lo guardado: retiro y emergencia también. Lo hace así el motor y así lo dio por bueno mi clave.

## Pregunta aparcada
Si quien pregunta ya tiene dinero de retiro o de emergencia, ¿eso cuenta para una meta nueva, como un carro? Hoy Faro lo resta sin decir que es de otra cosa.

## Sigue
El segundo examen de esta mano, con sus tres vetos afinados.

```
QUE=examen PARTE=0 PARTES=4 TROZOS=/tmp $N corre.ts   # y 1, 2, 3; QUE=ajenas para los viejos
QUE=examen REPITE=1 PARTES=4 TROZOS=/tmp $N corre.ts
V=1.3.1071 QUE=examen CUENTA=1 $N corre.ts            # VER=1 enseña lo que falla
```
