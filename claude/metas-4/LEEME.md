# `metas-4`: «necesito X en N meses, ¿cuánto al mes?». Pasa su puerta

**PROPUESTO.** Motor **1.3.1071**, la que vive; en la 1.3.1060, las mismas cuentas. No certifico mi trabajo.

Hoy Faro contesta «necesito 95000 en 15 meses, ¿cuánto al mes?» con «tendrías C$52,323,458». Con la mano, dice cuánto apartar.

Cuarto examen: 48 preguntas nuevas de dentro y 24 de fuera por idioma.

| | español: bien / falso | inglés: bien / falso |
|---|---|---|
| El motor solo | 2 / 32 | 10 / 24 |
| La fila entera | 2 / 32 | 10 / 24 |
| La v1 de `../metas`, delante | 44 / 2 | 42 / 4 |
| **La v4, delante de la fila** | **46 / 2** | **46 / 2** |
| Fuera: se mete la v1 / la v4 | 4 / **0** de 24 | 5 / **0** de 24 |

- **La puerta**, en los dos idiomas: 32 de 48 y salen 46; ningún falso suyo; ninguna de fuera; ninguna buena estropeada. Los falsos que quedan son del motor.
- **Exámenes viejos** (43): de las 291 filas de dentro que alguna de las dos toma, la fila sola acierta 48 y con la v4 delante 261. No estropea ninguna, ni se mete en las 17 de fuera donde caía la v1.

## Qué se propone servir
`delante4` de `pieza.ts`: **delante de la fila**, y remesas con su veto siempre antes (ley 23). No escribe cifras: le hace al motor «¿Cuánto tengo que ahorrar al mes para llegar a X en N meses?».

La mano son tres archivos que ya estaban sellados o lo están ahora: los plazos de `../metas/mano.ts`, la decisión de `../metas-3/mano.ts` y los dos frenos de `mano.ts`.

## La cuenta de los cuatro exámenes

| Examen | Mano | español | inglés | Fuera | Quedó |
|---|---|---|---|---|---|
| `metas` | v1 | 44 | 42 | 0 | pasó; retirada después |
| `metas-2` | v1 | 30 | 30 | 6 | no pasó |
| `metas-3` | v3 | 44 | 40 | 0 | no pasó: estropeó 2 viejas |
| **`metas-4`** | **v4** | **46** | **46** | **0** | **pasa** |

## Es un pleno, y por eso sospechoso
- 92 tomadas y 92 bien. **Frases, mano y juez son míos**, y las frases de este examen se parecen a las anteriores más de lo que debían: la v1 saca aquí 44 y 42, cuando en `../metas-2` sacó 30. **Este examen es más fácil que aquel.** La v4 no tiene cuenta limpia sobre las frases enredadas de `../metas-2`; sobre ellas, ya vistas, calla varias.
- Lo que más vale es que en dos exámenes seguidos no diga ninguna cifra mala suya ni se meta en ninguna de las 96 de fuera.

## Lo que calla
«quiero **un fondo de** M… ¿cuánto meto cada mes?» y «do the math: **have** M in 19 months». De los viejos, sobre todo el orden cambiado: «cada mes, ¿cuánto guardo para juntar M?». Ahí sigue hablando el motor, y a veces promete millones: **el defecto queda tapado, no curado.** La cura es del motor.

## No probado
- Metas con un monto ya guardado («tengo 300 y quiero 5000»), en semanas o con día: calla.
- Libros sin ahorros o con la meta ya cumplida.

## Pregunta aparcada, la misma de `../metas`
El motor resta **todo** lo guardado, retiro y emergencia incluidos. ¿Cuenta eso para una meta nueva, como un carro?

```
QUE=examen PARTE=0 PARTES=4 TROZOS=/tmp $N corre.ts   # y 1, 2, 3; QUE=ajenas para los viejos
QUE=examen REPITE=1 PARTES=4 TROZOS=/tmp $N corre.ts
V=1.3.1071 QUE=examen VER=1 $N corre.ts
```
