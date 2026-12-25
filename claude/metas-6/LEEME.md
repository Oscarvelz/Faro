# `metas-6`: «necesito X en N meses, ¿cuánto al mes?». Pasa sus dos exámenes

**PROPUESTO.** Motor **1.3.1071**, la que vive; en la 1.3.1060, las mismas cuentas. No certifico mi trabajo.

Dos exámenes sellados juntos, antes de la mano. El **A** lo escribí yo; en el **B** escribí las piezas y un dado de semilla fija armó las frases. Cada uno: 48 preguntas de dentro y 24 de fuera por idioma.

| Bien, de 48 | A español | A inglés | B español | B inglés |
|---|---|---|---|---|
| El motor solo | 8 | 7 | 2 | 5 |
| La fila entera | 8 | 7 | 2 | 5 |
| La cuarta mano, delante | 36 | 41 | 40 | 29 |
| **La quinta, delante de la fila** | **46** | **41** | **48** | **42** |
| Fuera, de 24: se mete la cuarta | 4 | 4 | 2 | 5 |
| **Fuera, de 24: se mete la quinta** | **0** | **0** | **0** | **0** |

- **La puerta**, en los dos exámenes y los dos idiomas: 32 de 48; ningún falso suyo (toma 174 y las 174 bien); de fuera, 0 de 96, y se admitía 1. Los falsos que quedan delante (2 y 4 en A, 0 y 2 en B) son del motor, donde ella calla.
- **Exámenes viejos:** no estropea ninguna fila buena ni toma ninguna de las 4,406 de fuera. Sus aciertos ahí no cuentan como prueba: la mano se hizo mirando los de las cinco `metas`.
- **Mi pronóstico falló por pesimista:** dije que se metería en 4 de fuera y no pasaría.

## Qué cambió en la mano
La cuarta tenía una lista de montos prohibidos. La quinta **exige una razón para aceptar el monto**: que sea lo que yo quiero tener, el precio de algo que quiero, o que vaya solo. Y mira **de quién es**: si el sujeto es «mi sueldo» o «mi hermano», calla.

## Qué se propone servir
`delante6` de `pieza.ts`: delante de la fila, y remesas con su veto siempre antes (ley 23). No escribe cifras: le hace al motor «¿Cuánto tengo que ahorrar al mes para llegar a X en N meses?».

## Por qué desconfiar
- **Cero de fuera en 96 y 48 de 48 en B español son plenos, y por eso sospechosos.** Las frases de A, las piezas de B, la mano y el juez son míos, y escribí la mano conociendo los exámenes.
- El azar de B solo mezcla el orden: son 12 deseos, 5 plazos y 8 preguntas por idioma, todas mías.
- En A inglés no le gana a la cuarta por dentro (41 y 41). Lo que gana es no meterse fuera.

## Lo que calla
«X en 28 meses. Ahorro mensual, ¿de cuánto?», «**can you** work out…?», «I'm getting married… and want to save X», «buy **my son** a X phone», y «the down payment is X… how much a month?» sin decir ahorro. Ahí sigue hablando el motor, y a veces promete millones: **el defecto queda tapado, no curado.**

## No probado
Metas con algo ya guardado («tengo 300 y quiero 5000»), en semanas o con día, y libros sin ahorros.

## Corrección de una entrega sellada
`../metas-5/LEEME.md` dice «0 de **4,358**» filas de fuera. Ese denominador era de otra carpeta y lo escribí sin contarlo. El de la cuarta mano es **4,310**; el cero es cierto y la conclusión no cambia.

## Preguntas aparcadas
1. El motor resta **todo** lo guardado, retiro y emergencia incluidos. ¿Cuenta eso para una meta nueva, como un carro?
2. El 2 % de fuera de territorio, **¿de qué se cuenta?** ¿De frases vecinas puestas para confundir, o de todo lo de fuera? Aquí pasa con las dos.

```
QUE=examen PARTE=0 PARTES=4 TROZOS=/tmp $N corre.ts   # y 1, 2, 3; QUE=ajenas para los viejos
QUE=examen REPITE=1 PARTES=4 TROZOS=/tmp $N corre.ts
V=1.3.1071 QUE=examen VER=1 $N corre.ts
```
