# El oído nuevo, listo para la 1.3.1142
**Es la entrega que pide la casa: el oído de `../oido-5` con el vigía apagado.** El vigía no pasó en español en el pedido 2, y este es el caso (b) de la batuta.

Ya existía en `../integra-oidos-3`, pero con dos trabas: su batuta decía que se esperara a Oscar, y su instalador se niega en la 1.3.1142. La casa quitó «claude/» del comentario de dos archivos, y el instalador comprueba que nadie los haya tocado. Este acepta las dos formas. El código y los pesos son los mismos byte a byte, salvo ese comentario.

## Medido en la 1.3.1142
Con las 955 frases apartadas de Grok:

| | Español | Inglés |
|---|---|---|
| Preguntas que el motor no contesta bien | 201 | 228 |
| Bien hoy | 12 | 9 |
| **Bien con esto** | **109** | **112** |
| Pierde algo que hoy sale bien | 0 | 0 |
| Pierde algo que el motor solo hacía bien | 1 de 50 | 0 de 27 |
| Se mete en lo de fuera | 0 de 159 | 0 de 160 |

Con frases mías, en un examen gastado (`../dos-oidos-2`):

| | Español | Inglés |
|---|---|---|
| Preguntas que el motor no contesta bien | 77 | 86 |
| Bien hoy | 31 | 35 |
| **Bien con esto** | **31** | **45** |
| Se mete en lo de fuera | 1 de 160 | 0 de 161 |

| Comprobación | Resultado |
|---|---|
| Entiende lo mismo que el oído examinado | 955 de 955 y 628 de 628 |
| En un navegador decide lo mismo | 955 de 955 |
| Avisos de tipos | 35 con el cambio y 35 sin él, los mismos |
| Pruebas de Faro | 4.888, fallan 12, los mismos con el cambio y sin él |
| Peso de `public/oido-4/pesos.json` | 7,1 MB. Las cabezas quedan en 29,3 MB en total |

## Lo que hay que saber al publicarlo
- **Los 80 de 148 y 77 de 153 del pedido 2 son con el vigía encendido.** Con el vigía apagado, que es lo que se sirve, son **65 y 64**, menos de la mitad. Aun así son más del doble que antes (28 y 26).
- **Con otra mano ayuda menos.** Con mis frases, en español no gana nada.
- **`LICENCIAS.md` se sirve en público.** Dice que 3.840 frases se hicieron con Grok y que el soporte de xAI ni confirmó ni negó que se puedan usar para entrenar. Quité el nombre de Oscar.
