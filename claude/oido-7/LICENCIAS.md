# Licencias de lo que llevan los pesos de `oido-7`

| Parte | De dónde | Licencia declarada |
|---|---|---|
| El modelo de partida | `granite-embedding-107m-multilingual`, de IBM (`ibm-granite`, Hugging Face, revisión `d6cffd338414`) | Apache 2.0. Texto completo en `LICENSE-granite.txt` |
| Frases con que se ajustó | sintéticas: unas escritas en la casa y 1.319 filas de Mistral Large 4, desde Vibe, por encargo de la casa. **Ninguna de Grok** | de la casa; lo que sé de las condiciones de Mistral está en `../oido-6/LICENCIAS.md` |
| Lista para elegir qué trozos de palabra se conservan | la de `../oido-6`: `spacy-lookups-data` | MIT. No quedan sus frecuencias, solo qué trozos salen |

**Cambios sobre el original,** que Apache 2.0 pide declarar: el vocabulario pasa de 250.002 trozos a 14.532 (español e inglés), se ajustaron las seis capas, se añadió una salida de 43 clases y todo se pasó a int8.

**De qué aprendió el modelo de IBM.** IBM publica la lista: textos de la web, Wikipedia, preguntas de foros, artículos y datos suyos. Dice que dejó fuera MS-MARCO porque su licencia no permite uso comercial. Entre lo que sí usa hay fuentes con condiciones propias, como Wikipedia. Eso lo asume IBM al dar los pesos en Apache 2.0. No soy abogado.
