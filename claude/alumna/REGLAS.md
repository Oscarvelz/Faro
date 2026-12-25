# Reglas de la alumna reproducible
Escritas antes de entrenar. Versión medida: main 1.3.1060.

- **Por qué:** la alumna de `../mina-oido` (parte D) aprendió los votos de la grande. Sus pesos derivan del modelo privado, no se subieron, y nadie puede repetirla. Es lo único no reproducible de mis entregas.
- **Qué se hace:** otra alumna del mismo tipo (sin codificador, trozos de palabra, semilla fija) que **no mira a la grande para nada**. Aprende la familia de cada frase, que se sabe por la veta para la que la escribí, y las frases canónicas del banco público. Así sus pesos sí se pueden subir.
- **Material:** solo el de construcción de las vetas ya entregadas. Ninguna frase de un examen (ley 26); `entrena.ts` lo comprueba y se para si encuentra una.
- **Jueces:** exámenes ya sellados que la alumna no ve: `../mina-oido/examen/mapa.jsonl` (5 frases por familia, en 55 familias), lo de dentro de `../segundos` (sin no-pago, que no es una familia del banco) y lo de dentro de `../historia-2`. Los escribí yo, y ya sé cómo les fue a las piezas: es ciego para la alumna, no para mí.
- **Qué se cuenta:** cuántas veces la primera familia es la buena, y cuántas cuando está segura (≥ 0.9). La grande, igual, con sus votos ya guardados. Rojo vale como factibilidad o como hipotetico.
- **Puerta:** esto no es una pieza para servir. Cierra si dos entrenamientos dan los mismos pesos byte a byte desde un clon limpio, y la cuenta queda publicada.
