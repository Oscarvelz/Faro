# ❄️ CONTRATO · LA INTERFAZ COMÚN DE LOS LECTORES DEL PLAN

Fijado por el piloto de cifras y fechas (Círculo ❄️,
2026-12-19), como manda el LIBRO-INTEGRACION: cada
asiento posterior se conforma a esta interfaz o declara
su adaptador en el libro.

## Quién es un lector

Un módulo puro que lee un fragmento de texto dictado y
lo lee exacto o no lo lee. Los lectores son UTILIDADES
que los asientos llaman: no compiten por la frase, no
deciden la respuesta y no tocan el libro. Quien llama
corta el fragmento; el lector lee el fragmento entero o
se abstiene.

## La interfaz

- ENTRADA: el fragmento y sus opciones declaradas. El
  idioma entra siempre (`'es' | 'en'`; otro valor, la
  lectura es null). Los lectores de tiempo reciben
  además el hoy como fecha ISO obligatoria. Nada entra
  por el ambiente: sin reloj, sin estado, sin
  escrituras, sin dependencias nuevas.
- SALIDA: un objeto de resultado o `null`. El `null` es
  LA abstención y es final para ese fragmento: sin
  resultados parciales, sin puntajes de confianza, sin
  segunda lectura. La confianza vale más que la
  cobertura.
- CIFRAS: el resultado es `{ valor, moneda? }` con el
  valor exacto, jamás redondeado. La moneda sale
  normalizada cuando el fragmento la nombra (USD para
  dólar y dollar; el nombre en minúsculas para las
  demás); sin moneda nombrada, el campo no existe,
  nunca se inventa.
- FECHAS: el resultado es `{ fecha }` para un día o
  `{ desde, hasta }` para un periodo cerrado e
  inclusivo, siempre ISO (AAAA-MM-DD). «Este mes» y
  «este año» corren hasta el hoy dado, y eso se declara
  en la lectura, no se esconde.

## El asiento

- Carpeta por lector dentro de `lectores/`, con sus
  archivos byte a byte como su rama los entregó y su
  `index.ts` como única puerta. Ningún archivo del
  lector se edita al asentar.
- Un adaptador por lector en esta carpeta
  (`adaptador-<nombre>.ts`): la casa habla con el
  adaptador, nunca con los internos del módulo. Si el
  módulo cambia de versión, el toque vive en el
  adaptador o vuelve a la mano con la nota.
- Un lector no toca el libro hasta que su piloto lo
  alza: entra en sombra, se mide contra lo vivo sin
  responder, y su alza a servir es decisión con esa
  medida en la mano.

## Los lectores asentados por este piloto

- `cifras/` — leerCifra (Grok, grok/cifras-v1): cifras
  en dígitos y en palabras, la forma de dinero con
  «con», la moneda nombrada, el negativo al frente.
  Adaptador: adaptador-cifras.ts.
- `fechas/` — leerFecha (Grok, grok/fechas-v1): fechas
  con nombre y numéricas por idioma, relativas de día,
  días de semana con su regla, periodos. Adaptador:
  adaptador-fechas.ts.
