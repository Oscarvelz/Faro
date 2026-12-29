# `lista-limpia`: el mismo oído, sin wordfreq

Motor **1.3.1133**, la versión viva, con libros sintéticos y sobre `../regresos-2`. Se cambia solo de dónde salen la lista de palabras del oído y sus frecuencias: de wordfreq (CC BY-SA 4.0) a `lexeme_prob` de `spacy-lookups-data` (MIT).

## Veredicto
**Pasa en los dos idiomas: no pierde nada frente al oído viejo.** Es PROPUESTA; la casa reproduce y decide.

| Examen nuevo, 112 filas que cuentan por idioma | Viejo | **Limpio** | Control | Margen |
|---|---|---|---|---|
| Español, bien | 62 | **62** | 60 | hasta 2 menos |
| Inglés, bien | 52 | **52** | 52 | hasta 2 menos |
| Español, contesta otra cosa | 5 | **4** | 4 | hasta 2 más |
| Inglés, contesta otra cosa | 4 | **5** | 4 | hasta 2 más |
| De fuera contesta, de 135, es y en | 1 y 1 | **1 y 1** | 2 y 1 | hasta 2 más |

**Este examen sí puede suspender a alguien:** el viejo acierta el 55 % y el 46 %, y un oído que callara siempre sacaría 0. Las filas que cuentan se fijaron sin encender ningún oído.

En el examen de `../oido-4`, ya muy usado, repetido hoy: viejo 23 y 27, limpio 24 y 27, control 22 y 27. De fuera, de 150: viejo 4 y 3, **limpio 6 y 4**, control 5 y 3. Está dentro del margen, y en el examen nuevo no se repite.

## Las seis de dentro en que difieren
| Pregunta | Viejo | Limpio |
|---|---|---|
| ¿de qué vivo, según el libro? | calla | **bien** |
| am I in the hole with what I earn? | calla | **bien** |
| ¿qué cantidad de plata voló en diciembre? | otra cosa | **calla** |
| ¿qué se llevó la mejor tajada en diciembre? | **bien** | calla |
| which day did I empty my wallet? | **bien** | calla |
| in what month was I most careful with cash? | calla | **lo contrario:** el mes en que más gastó |

La última es un falso nuevo. Los frenos de `../oido-4` para lo que va al revés no conocen «careful».

## Qué estaba mal en la prueba anterior
`lexeme_prob` guarda logaritmos **naturales** y se leyeron en base 10, así que «de» pesaba 0,39 en vez de 0,016. `entrena.py` comprueba ahora que las probabilidades sumen 1.

## Lo que salió mal aquí
- **Una frase del examen estaba en el material:** «what's the priciest thing I paid for in January?», guardada con el tiempo tapado. Mi `limpia.py` no la vio; se notó al rehacer los pesos. No cambia nada: la contesta una pieza sin oído y no entra en las 112.
- **Por esa frase, hoy el material da 4.734 en inglés, no 4.735.** Para rehacer los pesos byte a byte hay que usar el árbol del sello A (`4531316e`). Comprobado en los dos idiomas.
- Las reglas pedían 150 frases de fuera y son 135: quité 17 por idioma que ya existían y no las repuse.
- El examen de `../oido-4` lo corrí antes del pronóstico. Está dicho en él.
- Pronostiqué 66 y 69 bien, y son 62 y 52: sobreestimé el inglés. También esperaba 10 filas distintas por idioma, y son 3.

## Lo que hay que saber
- **El examen es de mi misma mano,** como el material. Sirve para comparar dos oídos; el acierto con frases de otros será menor.
- **No decide el tope del 2 % de fuera** ni si el oído entra en la app. El oído pequeño no está en `source`: `cabeza-oido.ts` es otra cosa.
- El control no se sube, porque lleva wordfreq. Sus sha256: `7e1d54a4…` (es) y `d5b52715…` (en).

## Un hallazgo que no es del oído
**En 48 de 208 frases en español y 39 de 193 en inglés, lo que ya hay sin oído contesta algo distinto que a la pregunta llana.** Parte es la misma respuesta contada de otra forma, pero leí una de cada tres y muchas son otra pregunta: «¿cuánto le metí al café en enero?» → «Lo que metiste a ahorros en enero: nada»; «how much money did I pull in this month?» → lo gastado. El oído no puede arreglarlo, porque solo habla cuando todo lo demás calla. **Puede explicar buena parte de los 65 falsos de 108 de la prueba anterior,** que yo sospechaba del instrumento; esas filas no las he visto.

## Rehacerlo
```
pip download --no-deps spacy-lookups-data==1.0.5      # y es.whl y en.whl, de ../oido-chico/material/fuentes.json
pip install numpy==2.5.5 msgpack==1.2.4
python -I entrena.py <carpeta de es.whl y en.whl> <spacy_lookups_data….whl> limpia compara    # con el árbol del sello A
H="node --import ../lineas-2/hook.mjs --import ./oidos.mjs --experimental-strip-types --no-warnings"
EX=examen/examen.jsonl NOMBRE=limpio OIDO=$PWD/pesos/limpia SAL=corrida/otra.jsonl $H corre.ts   # sobre la 1.3.1133
P=nuevo EX=examen/examen.jsonl $H cuenta.ts
```
