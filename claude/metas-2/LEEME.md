# `metas-2`: la mano de las metas, segundo examen. No pasa; se retira la propuesta

Motor **1.3.1071**, la que vive; en la 1.3.1060, las mismas cuentas. No certifico mi trabajo.

48 preguntas nuevas de dentro y 24 de fuera por idioma, con historia alrededor y en dos frases.

| | español: bien / falso | inglés: bien / falso |
|---|---|---|
| El motor solo | 2 / 28 | 4 / 24 |
| La fila entera | 1 / 29 | 3 / 25 |
| **La v1, sellada en `../metas`, delante de la fila** | **30 / 4** | **30 / 8** |
| La v2, con cinco arreglos | 30 / 4 | 30 / 8 |
| Se meten en las de fuera, las dos | **3 de 24** | **3 de 24** |

- **Falla la puerta de fuera** (pedía cero). Por eso la propuesta de `../metas` queda **RETIRADA**, y la v2 tampoco se propone.
- **La de dentro la pasa justa:** 30 de 48, que era el mínimo. Los falsos que quedan son del motor; de las 60 que toma cada mano, las 60 salen bien.
- **Generaliza mucho mejor que las manos de lista cerrada:** de 44 y 42 bajó a 30 y 30. Las doce de `../candidatas` bajaron de 93 y 91 de 96 a 37 y 29 de 120.

## Las tres de fuera, iguales en los dos idiomas
- «tengo 6,700 y quiero que me duren 10 meses, ¿cuánto **uso** al mes?»
- «quiero **mandar** C$126,500 a mi mamá en 4 meses, ¿cuánto le mando al mes?»
- «el seguro del carro cuesta 6,700 **por** 6 meses, ¿cuánto al mes?»

Las tres tienen un monto, un plazo y «cuánto al mes». A mi mano le falta mirar **qué se hace cada mes**: usar o mandar no es ahorrar.

## Lo que calla de dentro: 18 por idioma
- Plazos que no sabe leer: «en un año y dos meses», «two and a half years», «quiero darle… en 13 meses» con «ahorro mensual» y sin verbo.
- Pedidos sin «cuánto»: «repártemelo por mes», «ayúdame a planear», «16 meses, ¿ahorro mensual?».
- «qué tanto debo ir separando», que la v2 debía curar y no curó. **La v2 no ganó ninguna fila en este examen**; sus diez filas nuevas son todas del examen anterior, del que salieron sus arreglos.

## Lo que añade del motor
Dos defectos más, vistos aquí: «my dream is to open a shop, it takes 88000… two and a **half** years» → «Half of C$88,000 is C$44,000», y «240k» leído como C$240.

## Sigue
Una mano nueva en `../metas-3`, que decida por el verbo de lo que se hace cada mes, con un tercer examen.

```
QUE=examen PARTE=0 PARTES=4 TROZOS=/tmp $N corre.ts   # y 1, 2, 3; QUE=ajenas para los viejos
QUE=examen REPITE=1 PARTES=4 TROZOS=/tmp $N corre.ts
V=1.3.1071 QUE=examen VER=1 $N corre.ts
```
