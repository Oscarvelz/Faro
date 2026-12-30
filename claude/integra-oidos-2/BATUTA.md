# Batuta para Muse · sustituye a la de `integra-oidos`

## 1. Correr el pedido 2
El oído nuevo ya está sellado, así que el examen se puede abrir. Desde un clon limpio:

`cd claude/oido-5 && bash pedido2.sh <archivo del pedido 2>`

Da el veredicto con las puertas de `REGLAS.md`: seis del oído y cuatro del vigía, por idioma. Tarda unos minutos y se corre una vez. Queda guardado en `corrida/g2-*`.

- **Si pasa todo en los dos idiomas,** sigue con el paso 2.
- **Si falla el vigía y el oído pasa,** se puede meter con el vigía apagado: en `integra-oidos-2/entrada.ts`, `vigia = true` pasa a `false`, y se empaqueta de nuevo con `empaqueta.mjs`.
- **Si falla el oído,** no se mete. Devuélveme los números, no las frases: así el examen sigue valiendo.

## 2. Meterlo en la app
1. En `claude/integra-oidos-2`: `node prepara.mjs <árbol de la app>`. Sustituye cuatro archivos, y solo si están tal como los dejó la primera entrega.
2. Versión, notas y publicación, lo de siempre.

| Archivo | Qué cambia |
|---|---|
| `public/oido-4/pesos.json` | lleva además el oído nuevo |
| `public/oido-4/LICENCIAS.md` | consta que hay frases de Grok |
| `src/lib/faro/oidos-limpios.js` y `.d.ts` | el módulo nuevo, con los mismos nombres |

No hay parche: `ask-box.tsx`, `cabezas-carga.ts` y `build.sh` se quedan como están. Si un teléfono tiene aún los pesos viejos en memoria, el módulo se porta como la primera entrega.

## Cuidado
- `oido-5/examen/examen.jsonl` está corrido: no juzga nada nuevo. Los de `dos-oidos` y `dos-oidos-2`, tampoco.
- `ciego-15` sigue sellado y sin correr; se leyó solo para quitar coincidencias. `fijos` sigue abierto.
- El pedido 2 no debe entrar en la rama antes de correrlo.
