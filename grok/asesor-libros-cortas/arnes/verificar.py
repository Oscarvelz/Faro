#!/usr/bin/env python3
"""Verifica mundos, unicidad, 1000/8000 y, si hay sello, los sha256."""
from __future__ import annotations

import hashlib
import json
import subprocess
import sys
from pathlib import Path

from calculador import controles
from generar import fold
from mundo import ROOT, construir_libro, mundos

def sha256(p: Path) -> str:
    return hashlib.sha256(p.read_bytes()).hexdigest()


def verificar_carga(libro_path: Path) -> bool:
    js = f"""
import {{ readFileSync }} from 'node:fs';
import {{ isLedgerDeep }} from '/tmp/faro-src-1058/src/lib/faro/defaults.ts';
const st = JSON.parse(readFileSync({json.dumps(str(libro_path))}, 'utf8'));
if (!isLedgerDeep(st)) {{ console.error('NO_VALIDO'); process.exit(1); }}
console.log('VALIDO');
"""
    r = subprocess.run(
        ["node", "--import", "./tools/ts-hook.mjs", "--experimental-strip-types", "-e", js],
        cwd="/tmp/faro-src-1058",
        capture_output=True,
        text=True,
    )
    return r.returncode == 0 and "VALIDO" in r.stdout


def main():
    errores = []
    total = 0
    for m in mundos():
        libro = construir_libro(m)
        ctrl = controles(m)
        print(m["id"], "control", ctrl)
        path = ROOT / ("ensayo/libro.json" if m["id"] == "ENSAYO" else f"libros/{m['id']}/libro.json")
        if not path.exists():
            errores.append(f"falta {path}")
            continue
        if not verificar_carga(path):
            errores.append(f"{m['id']} no carga como ledger válido")
        if m["id"] == "ENSAYO":
            continue
        preg = json.loads((ROOT / f"libros/{m['id']}/preguntas.json").read_text())
        clav = json.loads((ROOT / f"libros/{m['id']}/claves.json").read_text())
        if len(preg) != 1000:
            errores.append(f"{m['id']} tiene {len(preg)} preguntas")
        if len(clav) != 1000:
            errores.append(f"{m['id']} tiene {len(clav)} claves")
        folds = [fold(p["texto"]) for p in preg]
        if len(set(folds)) != 1000:
            errores.append(f"{m['id']} textos repetidos")
        if set(clav) != {p["id"] for p in preg}:
            errores.append(f"{m['id']} ids de clave no calzan")
        total += len(preg)
    if total != 8000:
        errores.append(f"total {total} != 8000")
    sello = ROOT / "SELLO.txt"
    if sello.exists() and "--sello" in sys.argv:
        txt = sello.read_text()
        for p in ROOT.rglob("*"):
            if p.is_file() and p.name != "SELLO.txt" and "respuestas" not in p.name and "juicio" not in p.name and "votos" not in p.name:
                pass
        for line in txt.splitlines():
            if "  " in line and not line.startswith("#"):
                hexd, rel = line.split("  ", 1)
                fp = ROOT / rel.strip()
                if fp.exists() and sha256(fp) != hexd:
                    errores.append(f"sello no coincide {rel}")
    if errores:
        print("ERRORES")
        for e in errores:
            print(" -", e)
        sys.exit(1)
    print("OK total", total)


if __name__ == "__main__":
    main()
