# Veta 5, la base: plan y pronóstico (2026-12-25T07:37:42Z, antes de correr)

**Pregunta:** ¿cuál es la base más pequeña que conserva las medidas de las tajadas que ya ganaron?
**Conserva** (REGLAS.md): no pierde más de 2 filas bien y no añade ningún falso, en sus filas originales.
Las filas originales ya estaban vistas: esto es un estudio, no un examen ciego.

- **A. Encoger la cabeza sin codificador.** Seis tajadas (las cuatro que ganaron, «me deben» y gastos rehecha), de 2^14 a 2^8 casillas, con 8 y 4 bits. Mismo material, entrenamiento y regla de umbral. Comprobado antes: con 2^14 y 8 bits salen los pesos originales byte a byte.
- **B. Cuantizar la grande.** 8 bits (122.9 MB) y 4 bits (61.7 MB), simulados: se redondean los pesos y se vuelve a la misma aritmética. Se cuenta en cuántos textos de los dos exámenes repite su primer voto.
- **C. ¿Aporta algo la base?** Cabeza lineal sobre la base entera y recortada a 0, 1, 2, 4, 6 y 8 capas, con 700 frases por tajada, al lado de los rasgos sin codificador con las mismas 700.
- **D. Destilar.** Una alumna sin codificador que imita los votos de la grande en las familias. Aprende de mi material y de las frases del banco; se mide contra los votos guardados en los libros y exámenes. Deriva del modelo privado, así que sus pesos no se suben.

| Parte | Pronóstico |
|---|---|
| A | Las seis conservan hasta 2^11 casillas con 8 bits; con 4 bits, hasta 2^12. A 2^9 ya pierde alguna |
| B | 8 bits repite el voto en más del 98 %; 4 bits, en menos del 85 % |
| C | Con las mismas 700, la base entera supera a los rasgos en 3 de 6 tajadas; pero ninguna supera a la cabeza original entrenada con todo su material |
| D | Coincide en 85 % de mis exámenes y en 55 % de los libros sellados; no sirve para reemplazar a la grande |

Respuesta que espero: **ninguna base, 0 MB**.
