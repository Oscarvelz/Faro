# Licencias de lo que llevan los pesos de los oídos

| Parte | De dónde | Licencia declarada |
|---|---|---|
| Vectores de palabras | Explosion, dentro de `es_core_news_md` y `en_core_web_md` 3.8.0 | CC0, según la lista de partes del meta de cada paquete. El paquete entero dice GPL 3.0 en español y MIT en inglés |
| Lista de 15.000 palabras y sus frecuencias | `lexeme_prob` de `spacy-lookups-data` 1.0.5 | MIT, con el aviso de abajo. El paquete no dice de qué textos salen |
| Frases con que aprende | sintéticas: unas escritas en la casa y 3.840 generadas con Grok (xAI) por encargo de la casa | de la casa. El soporte de xAI ni confirmó ni negó que se puedan usar para entrenar |

wordfreq no interviene: los entrenadores lo sustituyen por una función que falla si alguien la llama. **No soy abogado:** si el GPL del paquete español alcanza a una tabla que ese mismo paquete marca como CC0, lo tiene que decir uno.

## Aviso que hay que conservar con los pesos
```
MIT License

Copyright (c) 2019 ExplosionAI GmbH

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```
