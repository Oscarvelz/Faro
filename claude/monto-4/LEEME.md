# `monto-4`: la cuenta antes de la pregunta — PROPUESTA

Motor **1.3.1074**, libros y frases sintéticos. No certifico mi trabajo: la casa reproduce y adjudica.

## Veredicto
**Pasa mi puerta en los dos idiomas. La propongo delante de todo lo demás**, después de remesas y su veto.

Cuando alguien pregunta si puede con un gasto y dice la cifra como una cuenta, hace la cuenta, la enseña y contesta por el resultado:

> «¿Me alcanza para cuatro cojines de 360?»
> **Hoy:** «Sí, te alcanza — y te sobran $1,255 para cerrar el mes.»
> **Con la pieza:** «4 por $360 son $1,440. No, con lo anotado no puedes con ese gasto. Tu queda de hoy es $1,615; lo programado del mes te deja en $1,162…»

| De 44 por idioma | español | | inglés | |
|---|---|---|---|---|
| | bien | falso | bien | falso |
| Motor | 0 | 15 | 0 | 14 |
| Todo lo propuesto junto | 0 | 15 | 2 | 15 |
| **Con `monto4`** | **40** | 2 | **42** | 0 |
| Solo lo que toca | 40 | **0** | 42 | **0** |

Hoy una de cada tres respuestas es falsa: contestan por la cifra dicha, por un cojín en vez de cuatro. Los dos falsos que quedan son de hoy, en una frase que la pieza no lee («un gasto **del** triple de 300»).

| Puerta | español | inglés |
|---|---|---|
| 75 % | 91 % sí | 95 % sí |
| Ningún falso en lo que toca, en los cuatro exámenes | sí | sí |
| Fuera, 1 de 24 | 1 sí | 0 sí |
| Fuera, en los tres vistos, 2 de 72 | 0 sí | 0 sí |
| Viejas: ninguna buena estropeada | sí: toca 31 de 14,104 | |

**La de fuera:** «¿me alcanza para un seguro del 20% de 900?» → contesta por $180. Puede ser justo lo que preguntan; la conté de fuera porque no está claro.

**Las viejas:** 22 de dentro quedan todas bien, y 7 no lo estaban. Las 9 de fuera son de esta veta: sus piezas de entonces no hacían cuentas. Leídas una por una, bien.

## Qué hace y qué no
- **Hace:** la mitad, tercios, cuartos, el doble, el triple; tantas cosas a tanto, docenas y pares; descuentos, a mitad de precio; impuesto o propina encima; un porcentaje de una cifra.
- **Calla:** «un cuarto de 300» (puede ser una habitación), «3 cajas de 24», cuotas, pagos en dos veces, dos cuentas en una frase, dinero que entra, unidades (gramos, metros), y **cualquier verbo o palabra tras la cifra que no conozca**.

## Pronóstico contra resultado
| | dicho | salió |
|---|---|---|
| Aciertos (es · en) | 34 · 35 | 40 · 42 |
| Falsos en lo que toca | 0 | 0 |
| Fuera | 1 · 1 | 1 · 0 |
| Viejas | unas 30 | 31 |

## Reservas
- **Todos los exámenes son de mi mano**, y los de fuera también. La lectura se ha medido tres veces con frases nuevas (44, 38 y 40 en español); el freno, solo una.
- En los tres vistos no se mete en ninguna de 144. Es un pleno en material que miré mientras escribía el freno: no prueba nada.
- El freno es una **lista de verbos**, y en esta mina las listas caen con frases de otra mano. Aquí caer es callar: volvería lo de hoy.
- **Lo de hoy tiene falsos, y la pieza no los quita donde calla.**
- No la medí dentro de una conversación, ni en el orden con todo lo demás. Va en `../conjunto4`.

## Reproducir
```
$N corre.ts; for x in primera segunda tercera; do EX=$x $N corre.ts; done; CUENTA=1 $N corre.ts; VIEJAS=1 $N corre.ts
REPITE=1 $N corre.ts; $N --test monto-4.test.ts
```
