# Reproducir cualquier veta del taller
Desde la carpeta de la veta:
```
R="node --import ../asesor-libro-nuevo/hook.mjs --experimental-strip-types --no-warnings"
$R --test *.test.ts                         # sellos, juez a mano, material y rejuicio
VETA=. $R ../taller/juicio.ts               # el juez contra mi juicio a mano
VETA=. REJUICIO=1 $R ../taller/medir.ts     # las cuentas, desde las respuestas guardadas
python3 ../taller/restos.py <veta>          # fila por fila, lo que no quedó bien
SOLO=<veta> $R ../taller/choque.ts          # la pieza en los exámenes de las demás
```
La corrida entera necesita el paquete privado del oído, que no está en el repo:
```
VETA=. FALTAN=lista.json $R ../taller/medir.ts
OIDO_DIR=<paquete> TEXTOS=lista.json SALIDA=voces.json $R ../asesor-libro-nuevo/oido/oir.ts
VETA=. VOCES=voces.json $R ../taller/medir.ts
```
Con un segundo examen, se añade `EX=segunda`.
