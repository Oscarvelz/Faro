#!/usr/bin/env python3
"""Mundo M1: enfermera de turno de noche, libro ya armado.
Conserva libro.json si pasa isLedgerDeep y los saldos cuadran con mundo.json.
Junta las claves escritas a mano de claves_m1.py en claves.json.
No arma textos de turnos. Escribe solo en esta carpeta."""
from __future__ import annotations

import json
import subprocess
from pathlib import Path

HERE = Path(__file__).resolve().parent
LIBRO = HERE / "libro.json"
MUNDO = HERE / "mundo.json"


def is_ledger_deep(path: Path) -> bool:
    script = r'''
import { registerHooks } from "node:module";
registerHooks({
  resolve(s, c, n) {
    try { return n(s, c); }
    catch (e) {
      if ((s.startsWith("./") || s.startsWith("../")) && !s.endsWith(".ts")) return n(s + ".ts", c);
      throw e;
    }
  }
});
import { readFileSync } from "node:fs";
const { isLedgerDeep } = await import("/workspace/faro-src-1059/src/lib/faro/defaults.ts");
const libro = JSON.parse(readFileSync(process.argv[1], "utf8"));
console.log(isLedgerDeep(libro) ? "OK" : "FAIL");
'''
    p = subprocess.run(["node", "--input-type=module", "-e", script, str(path)], capture_output=True, text=True)
    return p.returncode == 0 and "OK" in p.stdout


def saldos_cuadran(libro: dict, mundo: dict) -> bool:
    snaps = libro.get("accountSnaps") or {}
    for cta in mundo.get("cuentas") or []:
        got = (snaps.get(cta["id"]) or [{}])[-1].get("balanceMinor")
        if got != cta["saldo"]:
            return False
    cards = {c["id"]: c for c in libro.get("cards") or []}
    for t in mundo.get("tarjetas") or []:
        snap = (cards.get(t["id"], {}).get("snaps") or [{}])[-1]
        if snap.get("balanceMinor") != t["saldo"]:
            return False
    return True


def main() -> None:
    libro = json.loads(LIBRO.read_text(encoding="utf-8"))
    mundo = json.loads(MUNDO.read_text(encoding="utf-8"))
    if not is_ledger_deep(LIBRO):
        raise SystemExit("libro.json no pasa isLedgerDeep")
    if not saldos_cuadran(libro, mundo):
        raise SystemExit("los saldos no cuadran con mundo.json")
    n = sum(len(m.get("lines") or []) for m in libro["months"].values())
    import sys
    sys.path.insert(0, str(HERE))
    from claves_m1 import K
    (HERE / "claves.json").write_text(json.dumps(K, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    print(f"libro conservado: {n} movimientos, isLedgerDeep OK, saldos OK, claves {len(K)}")


if __name__ == "__main__":
    main()
