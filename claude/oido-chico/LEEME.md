# `oido-chico`: un oído pequeño que dice la familia, con manos detrás

**Tres familias quedan PROPUESTAS: exportar, «¿algo raro?» y «¿ya pagué X?».** La pieza entera, con las catorce, no pasa: toma 7 de 240 frases de fuera y la puerta admite 4. Motor **1.3.1071**, la que vive; en la 1.3.1060, las mismas cuentas. No certifico mi trabajo.

Es la primera pieza mía que entiende frases que no preví. En `../candidatas-2`, mis manos de lista cerrada añadieron 9 aciertos en español y 8 en inglés sobre 120 frases. El oído añade **37 y 33** sobre 100 de esas mismas.

| Aciertos (es / en) | la fila | con el oído, todas | **con las tres propuestas** |
|---|---|---|---|
| `../candidatas-2`, de 100 | 19 / 12 | 56 / 45 | **35 / 24** |
| `../veto-historia-2`, de 60 | 24 / 32 | 42 / 44 | **38 / 42** |
| El nuevo, de 88 | 8 / 6 | 35 / 29 | **23 / 19** |
| De fuera, de 240 | | se mete en 7 | **en 4** |
| Falsos suyos en los tres | | 1 | **0** |

## La puerta, familia por familia
Aciertos que añade (es / en). Pedía al menos 2 en cada idioma y en cada examen, sin falsos.

| | `candidatas-2`, de 10 | `veto-historia-2` | el nuevo, de 8 | |
|---|---|---|---|---|
| **exportar** | +6 / +4 | | +4 / +4 | **pasa** |
| **raro** | +6 / +3 | | +5 / +4 | **pasa** |
| **pagado** | +4 / +5 | +14 / +10 de 28 | +6 / +5 | **pasa** |
| mandar | +3 / +1 | | +3 / +2 | no, por el inglés |
| recorte | +2 / +3 | | +3 / +1 | no, por el inglés |
| ahorro a futuro | +3 / +2 | | +1 / +3 | no |
| disponible | +4 / +3 | | +1 / 0 | no |
| aprendido | +4 / +6 | | +2 / 0 | no |
| cierre | +2 / +2 de 5 | | +1 / +1 de 5 | no |
| a estas alturas | +1 / +3 de 5 | | 0 / +2 de 3 | no |
| estable | +2 / +1 | | +1 / 0 | no |
| bolsillos | | +4 / +2 de 16 | 0 / +1 | no: 1 falso |

- **El falso, de los bolsillos:** «how much have I socked away for when I'm old?» recibe el fondo de emergencia.
- **Las 4 de fuera que toman las tres propuestas:** «¿cómo borro un archivo?» y «¿cómo hago una hoja de cálculo?» reciben cómo exportar. «¿Tonada se paga solo?» y «did I overpay the phone?» reciben si está pagado.
- **Está justo en el tope: 4 de 4.** Una más y no pasaba.

## En los exámenes viejos, con las tres
- De fuera toma 10 de 4,406 (0.2 %). Seis son «¿ya pagué X?» y reciben la misma respuesta que ya daba el motor. Dos piden sacar los gastos a Excel, y otra pieza callaba ahí a propósito. Las otras dos **están mal**: «water is already paid» e «insurance is already paid» son avisos, y contesta «not yet».
- De dentro, estropea **una** buena: «is my savings percent going up?».
- Arregla mudos, pero contesta mal 11: 5 de exportar, que el juez da por falsas, y 6 que hablan de otra cosa. La peor es «idioma de Faro» → cómo exportar.
- **Mis exámenes se contradicen:** «copia de mis datos» es exportar en `../candidatas-2` y respaldo en `../faro-mismo`. De ahí salen 4 de esas 5 falsas.

## Cómo está hecha
1. **El oído** (`oido.ts`): una capa de 96 sobre los vectores de las palabras. Dice una de 14 familias o «otra». 1.6 MB por idioma, sin red ni dependencias.
2. **Las manos** (`mano.ts`): si la frase trae un monto, otro mes, otra persona o algo que la respuesta perdería, callan. Si no, hacen al motor la pregunta que contesta bien. No escriben cifras.
3. **Aprende** de 6,638 frases de construcción: escritas a mano, de una gramática y de las otras vetas. `entrena.py` quita toda frase que esté en un examen (ley 26). **Nada sale del modelo privado.**

**Licencias, para que decida la casa.** Los vectores son de Explosion, CC0. Vienen dentro de dos paquetes de spaCy: el inglés es MIT y **el español es GPL 3.0**; tomé solo la tabla de vectores. Qué 15,000 palabras quedan y cuánto pesan sale de `wordfreq`, cuyos datos son **CC BY-SA 4.0**. Si eso estorba en una app privada, hay que cambiar esa lista y volver a entrenar.

## Por qué desconfiar
- Todas las frases, las de aprender y las de medir, son mías. Escribí la gramática sin mirar los exámenes, pero los había escrito yo antes.
- La familia «a estas alturas» la añadí después de volver a ver `../candidatas-2`. No se propone.
- Los frenos se hicieron mirando qué vecinas de construcción se colaban: ahí se cuela el 0.5 % y en los exámenes el 2.9 %.
- El examen nuevo es más difícil: dice las cosas de lado. Con las tres, el oído acierta 29 de 48 de sus frases, sin contar una que ya contestaba el motor.

## Pronóstico contra resultado
| | dicho (es / en) | salió |
|---|---|---|
| `candidatas-2` con el oído | 50 / 46 | 56 / 45 |
| `veto-historia-2` con el oído | 36 / 34 | 42 / 44 |
| El nuevo con el oído | 38 / 35 | 35 / 29 |
| De fuera | 9 | 7 |
| Falsos suyos | 10 | 1 |
| Familias que pasan | 5 | 3: acerté exportar y raro; no vi pagado |

## Qué se propone servir
`propuesta` de `propuesta.ts`: detrás de la fila y delante del motor. «¿Ya pagué X?» pasa además delante de `historia`. Remesas y su veto, siempre antes (ley 23).

## Preguntas aparcadas
1. «Copia» o «respaldo de mis datos», ¿es exportar o es la copia de seguridad?
2. ¿Sirven esas licencias?

## Sigue
Más material para las familias que se quedaron cerca (mandar, recorte, ahorro a futuro, aprendido, disponible) y dos exámenes nuevos para ellas.

```
pip install numpy==2.5.5 msgpack==1.2.4 wordfreq==3.1.1    # solo para volver a entrenar
python -I entrena.py <carpeta con es.whl y en.whl> compara  # direcciones y sha256 en material/fuentes.json
QUE=oido-chico PARTE=0 PARTES=4 TROZOS=/tmp $N corre.ts     # y 1, 2, 3; QUE=candidatas-2, veto-historia-2, ajenas
QUE=oido-chico REPITE=1 PARTES=4 TROZOS=/tmp $N corre.ts
V=1.3.1071 QUE=oido-chico VER=1 $N corre.ts                 # APAGADAS=mandar,… apaga familias
```
