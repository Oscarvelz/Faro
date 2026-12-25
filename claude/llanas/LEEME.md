# `llanas`: diez preguntas corrientes que nadie contestaba

Motor **1.3.1074**, libros y frases sintéticos. No certifico mi trabajo: la casa reproduce y adjudica.

## Veredicto
**Pasa la puerta en los dos idiomas: 63 y 65 de 80, nada roto fuera.** No la propongo todavía: la misma pieza va antes a un segundo examen, `../llanas-2`.

| De 80 por idioma | español | | inglés | |
|---|---|---|---|---|
| | bien | falso | bien | falso |
| Motor solo | 6 | 0 | 8 | 1 |
| Todo lo mío junto | 26 | 0 | 24 | 0 |
| **Con `llanas`** | **63** | 0 | **65** | 0 |

Lo que toca, bien: **86 de 86**. De fuera, 0 cambios en 120.

## Qué hace
Reconoce la pregunta y la vuelve a hacer de la mejor manera, que ya contestan el motor o una pieza propuesta. No calcula. Solo habla donde hoy no habla ninguna pieza, y calla ante números o palabras que no conoce.
- «¿Cuánto gasto al mes?» da el promedio, como pide la ley 5. El motor daba lo de este mes.
- «¿Dónde recorto?» dice en qué categoría se fue más este mes. **No aconseja.** Si la mayor son las remesas a la familia, dice «Remesas»: es la pregunta 3 que tengo aparcada.

## Qué cambia en lo guardado
14,104 filas: habla en 255 y cambia 80, ninguna a peor. En la primera versión cambiaba 88: una estaba al revés («¿qué suma me están debiendo?»), otra creía que «Faro» era un gasto. 6,224 turnos de charla: no cambia nada.

## Lo que falla
- **Faltan palabras muy corrientes: «se», «le», «hago», «per».** Estaban selladas y no las añadí: «¿cómo **le** mando dinero a mi papá?», «how much am I spending **per** month?».
- Un fallo mío: busco «extraño» con ñ en un texto al que ya le quité la ñ. Nunca la encuentra.
- **Mi pieza `promedio` contesta por día cuando se pregunta por mes** (6 frases): «¿en un mes normal cuánto recibo?» recibe «Ganas unos C$620.91 por día». Es de las propuestas; el dato del mes va detrás, entre paréntesis. Se arregla en su carpeta.
- «I have to transfer money to my son» lo coge antes `historia`, que da lo gastado en «Transfer».

## Límites
La clave es lo que se contesta hoy a la mejor manera de preguntarlo. Si esa respuesta estuviera mal, el examen no lo ve. A «quiero mandarle dinero a mi mamá» el motor contesta «Claro se hace desde Remesas», que es una frase rota.

## Pronóstico contra resultado
| | dicho | salió |
|---|---|---|
| Español: motor · todo · con pieza | 25 · 34 · 54 | 6 · 26 · 63 |
| Inglés: motor · todo · con pieza | 25 · 34 · 60 | 8 · 24 · 65 |
| Falsos en lo que toca · fuera, por idioma | 1 · 1 | 0 · 0 |

```
$N corre.ts; CUENTA=1 $N corre.ts; REPITE=1 $N corre.ts; FILAS=1 REPITE=1 $N corre.ts; CHARLAS=1 REPITE=1 $N corre.ts
```
