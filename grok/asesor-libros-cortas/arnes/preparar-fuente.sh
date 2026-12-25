#!/usr/bin/env bash
# Saca la fuente fijada a /tmp y deja una copia instrumentada para contar votos.
# No copia la fuente dentro de la rama.
set -euo pipefail
SRC_COMMIT=989659f77575bfb1539ad0e1ddd5e8579149696b
REPO="${1:-/agent/repos/Faro}"
DEST=/tmp/faro-arnes-1058
rm -rf "$DEST"
mkdir -p "$DEST"
git -C "$REPO" archive "$SRC_COMMIT" | tar -x -C "$DEST"
python3 - "$DEST" <<'PY'
import pathlib, sys
root = pathlib.Path(sys.argv[1]) / "src/lib/faro"
wraps = {
    "cabeza-oido.ts": [
        ("export function cabezaOidoCerca", "cabezaOidoCerca", "OIDO"),
        ("export function cabezaOidoProbabilidades", "cabezaOidoProbabilidades", "OIDO"),
        ("export function cabezaOidoVota", "cabezaOidoVota", "OIDO"),
    ],
    "cabeza-ciudadano.ts": [
        ("export function cabezaCiudadanoGuarda", "cabezaCiudadanoGuarda", "CIUDADANO"),
        ("export function cabezaCiudadanoResuelve", "cabezaCiudadanoResuelve", "CIUDADANO"),
    ],
    "cabeza-forma.ts": [
        ("export function cabezaFormaProbabilidades", "cabezaFormaProbabilidades", "FORMA"),
        ("export function cabezaFormaVota", "cabezaFormaVota", "FORMA"),
    ],
    "cabeza-familia-segunda.ts": [
        ("export function cabezaFamiliaSegundaProbabilidades", "cabezaFamiliaSegundaProbabilidades", "FAMILIA"),
        ("export function cabezaFamiliaSegundaVota", "cabezaFamiliaSegundaVota", "FAMILIA"),
    ],
}
for fname, items in wraps.items():
    p = root / fname
    txt = p.read_text()
    for export_sig, name, head in items:
        if export_sig not in txt:
            raise SystemExit(f"no hallé {export_sig} en {fname}")
        txt = txt.replace(export_sig, f"function __orig_{name}", 1)
    extra = ["", "const __V = ((globalThis as any).__VOTOS ??= {});"]
    for _, name, head in items:
        extra.append(
            f'export function {name}(...a: any[]): any {{ const k = "{head}"; const e = (__V[k] ??= {{ llamadas: {{}}, votos: {{}}, abstenciones: {{}} }}); const r = (__orig_{name} as any)(...a); if ((globalThis as any).__CONTAR) {{ e.llamadas["{name}"] = (e.llamadas["{name}"] ?? 0) + 1; if (r !== null && r !== undefined) e.votos["{name}"] = (e.votos["{name}"] ?? 0) + 1; else e.abstenciones["{name}"] = (e.abstenciones["{name}"] ?? 0) + 1; }} return r; }}'
        )
    p.write_text(txt + "\n".join(extra) + "\n")
print("instrumentado", root)
PY
echo "fuente lista en $DEST"
