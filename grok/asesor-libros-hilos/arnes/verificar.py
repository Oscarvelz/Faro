#!/usr/bin/env python3
"""
arnes/verificar.py — Validador de mundos según ESQUEMA.md y Acuerdos comunes.

Uso:
  python3 arnes/verificar.py <carpeta_mundo> [<carpeta_mundo2> ...]

Comprueba sin ejecutar el Asesor:
  1. libro.json pasa isLedgerDeep de Faro 1.3.1059.
  2. Todos los IDs citados existen en libro.json (o nacen antes en el mismo hilo).
  3. confirmar=true con conducta=borrador tiene efectos no vacíos; confirmar=false tiene efectos=[].
  4. Esquema completo de mundo.json, turnos.fuente.json y claves.json (incl. Acuerdos comunes).
  5. Claves en hilo después de un toque (confirmar=true) declaran si_fallo.
  6. Montos iguales al mes vecino marcados salvo no_distingue=true.
  7. Variedad de esqueletos: máx 2 por mundo, máx 4 global.
  8. Grupos de 5 palabras repetidos en más de 6 turnos.
"""

from __future__ import annotations

import json
import re
import subprocess
import sys
import unicodedata
from collections import Counter, defaultdict
from pathlib import Path
from typing import Any

FARO_SRC = "/workspace/faro-src-1059"

ESPERA_TIPOS = {"dinero", "porcentaje", "si_no", "conteo", "nombre", "fecha", "cierre"}
OPS_VALIDAS = {
    "gasto", "ingreso", "mover", "abono", "prestamo", "archivar", "restaurar",
    "corregir-monto", "corregir-fecha", "tope", "programar", "crear-categoria",
    "ajuste", "apartar",
}
CASILLAS_VALIDAS = {
    "monto", "origen", "destino", "tarjeta", "objetivo", "reparto", "exceso",
    "moneda", "categoria", "periodo", "alcance", "concepto", "accion", "fecha",
    "tipo", "confirmacion",
    # Sinónimos admitidos en Acuerdo 6
    "cuenta", "como", "suma", "cuando",
}
SECCIONES_VALIDAS = set("ABCDEFGH")

MESES_RE = re.compile(
    r"\b(enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|setiembre|"
    r"octubre|noviembre|diciembre|january|february|march|april|may|june|july|"
    r"august|september|october|november|december)\b",
    re.IGNORECASE,
)


def fold(s: str) -> str:
    s = unicodedata.normalize("NFD", s or "")
    s = "".join(ch for ch in s if unicodedata.category(ch) != "Mn")
    return re.sub(r"\s+", " ", s.lower()).strip()


def check_is_ledger_deep(libro_path: Path) -> tuple[bool, str]:
    script = f"""
import {{ registerHooks }} from "node:module";
registerHooks({{
  resolve(s, c, n) {{
    try {{ return n(s, c); }}
    catch (e) {{
      if ((s.startsWith("./") || s.startsWith("../")) && !s.endsWith(".ts")) return n(s + ".ts", c);
      throw e;
    }}
  }}
}});
import {{ readFileSync }} from "node:fs";
const {{ isLedgerDeep }} = await import("{FARO_SRC}/src/lib/faro/defaults.ts");
const libro = JSON.parse(readFileSync({json.dumps(str(libro_path))}, "utf8"));
const ok = isLedgerDeep(libro);
console.log(ok ? "OK" : "FAIL");
process.exit(ok ? 0 : 1);
"""
    p = subprocess.run(["node", "--input-type=module", "-e", script], capture_output=True, text=True)
    if p.returncode == 0 and "OK" in p.stdout:
        return True, "isLedgerDeep OK"
    return False, (p.stderr or p.stdout).strip()[:300]


def collect_ledger_ids(libro: dict[str, Any]) -> tuple[set[str], set[str]]:
    """Devuelve (all_ids, names_to_mask)."""
    ids: set[str] = set()
    names: set[str] = set()
    for mk, bucket in (libro.get("months") or {}).items():
        for ln in bucket.get("lines") or []:
            if ln.get("id"):
                ids.add(ln["id"])
            if ln.get("concept"):
                names.add(ln["concept"])
    for c in libro.get("cards") or []:
        if c.get("id"):
            ids.add(c["id"])
        if c.get("name"):
            names.add(c["name"])
    for l in libro.get("loans") or []:
        if l.get("id"):
            ids.add(l["id"])
        if l.get("lender"):
            names.add(l["lender"])
    for l in libro.get("lent") or []:
        if l.get("id"):
            ids.add(l["id"])
        if l.get("person"):
            names.add(l["person"])
    st = libro.get("structure") or {}
    for a in st.get("catalog") or []:
        if a.get("id"):
            ids.add(a["id"])
        if a.get("name") or a.get("customName"):
            names.add(a.get("name") or a.get("customName"))
    for cat in st.get("categories") or []:
        if cat.get("id"):
            ids.add(cat["id"])
        if cat.get("customName") or cat.get("name"):
            names.add(cat.get("customName") or cat.get("name"))
        for sub in cat.get("subs") or []:
            if sub.get("id"):
                ids.add(sub["id"])
            if sub.get("customName") or sub.get("name"):
                names.add(sub.get("customName") or sub.get("name"))
    for g in st.get("goals") or []:
        if g.get("id"):
            ids.add(g["id"])
        if g.get("name"):
            names.add(g["name"])
    for p in libro.get("people") or []:
        if p.get("id"):
            ids.add(p["id"])
        if p.get("name"):
            names.add(p["name"])
    return ids, names


def skeleton_of(text: str, world_names: list[str]) -> str:
    s = fold(text)
    s = re.sub(r"\b20\d\d-\d{2}-\d{2}\b", "<FECHA>", s)
    s = re.sub(r"\b\d{1,2}\s+de\s+[a-z]+\b", "<FECHA>", s)
    s = MESES_RE.sub("<MES>", s)
    for n in world_names:
        nf = fold(n)
        if len(nf) >= 4:
            s = re.sub(rf"\b{re.escape(nf)}\b", "<NOM>", s)
    s = re.sub(r"(?:c\$|us\$|\$|€)?\s*\d[\d.,]*", "<NUM>", s)
    s = re.sub(r'[¿?¡!.,;:()"«»]+', ' ', s)
    return re.sub(r"\s+", " ", s).strip()


def validate_espera(espera: Any, tid: str, errs: list[str], prefix: str = "espera") -> None:
    if not isinstance(espera, list):
        errs.append(f"{tid}: {prefix} debe ser lista")
        return
    for i, it in enumerate(espera):
        if not isinstance(it, dict):
            errs.append(f"{tid}: {prefix}[{i}] debe ser objeto")
            continue
        tipo = it.get("tipo")
        if tipo not in ESPERA_TIPOS:
            errs.append(f"{tid}: {prefix}[{i}].tipo inválido ({tipo!r})")
        if tipo == "dinero":
            if not isinstance(it.get("valor"), int) or not it.get("moneda"):
                errs.append(f"{tid}: {prefix}[{i}] dinero requiere valor int y moneda")
        elif tipo == "porcentaje":
            if not isinstance(it.get("valor"), (int, float)):
                errs.append(f"{tid}: {prefix}[{i}] porcentaje requiere valor numérico")
        elif tipo == "si_no":
            if not isinstance(it.get("valor"), bool):
                errs.append(f"{tid}: {prefix}[{i}] si_no requiere valor bool")
        elif tipo == "conteo":
            if not isinstance(it.get("valor"), int):
                errs.append(f"{tid}: {prefix}[{i}] conteo requiere valor int")
        elif tipo in ("nombre", "fecha"):
            if not isinstance(it.get("valor"), str) or not it["valor"].strip():
                errs.append(f"{tid}: {prefix}[{i}] {tipo} requiere valor texto")


def validate_row(row: Any, tid: str, valid_ids: set[str], errs: list[str], prefix: str, allow_new_line: bool = False) -> None:
    if not isinstance(row, dict):
        errs.append(f"{tid}: {prefix} debe ser objeto")
        return
    op = row.get("op")
    if op not in OPS_VALIDAS:
        errs.append(f"{tid}: {prefix}.op inválida ({op!r})")
    for fld in ("desde", "hacia", "linea"):
        val = row.get(fld)
        if val and isinstance(val, str):
            if fld == "linea" and allow_new_line and val.startswith("nueva"):
                continue
            if op == "crear-categoria" and fld == "hacia":
                continue
            if val not in valid_ids:
                errs.append(f"{tid}: {prefix}.{fld}={val!r} no existe en libro.json")
    if "llega" in row:
        lg = row["llega"]
        if not isinstance(lg, dict) or not isinstance(lg.get("monto"), int) or not lg.get("moneda"):
            errs.append(f"{tid}: {prefix}.llega requiere {{monto: int, moneda: str}}")


def verify_world(carpeta: Path) -> dict[str, Any]:
    errs: list[str] = []
    warns: list[str] = []

    mundo_p = carpeta / "mundo.json"
    libro_p = carpeta / "libro.json"
    turnos_p = carpeta / "turnos.fuente.json"
    claves_p = carpeta / "claves.json"

    for p in (mundo_p, libro_p, turnos_p, claves_p):
        if not p.exists():
            errs.append(f"Falta archivo obligatorio: {p.name}")
    if errs:
        return {"carpeta": str(carpeta), "errores": errs, "avisos": warns, "esqueletos": Counter(), "ngramas5": Counter()}

    mundo = json.loads(mundo_p.read_text(encoding="utf-8"))
    libro = json.loads(libro_p.read_text(encoding="utf-8"))
    turnos = json.loads(turnos_p.read_text(encoding="utf-8"))
    claves = json.loads(claves_p.read_text(encoding="utf-8"))

    # 1. isLedgerDeep
    ok_deep, msg_deep = check_is_ledger_deep(libro_p)
    if not ok_deep:
        errs.append(f"libro.json falló isLedgerDeep: {msg_deep}")

    valid_ids, names_set = collect_ledger_ids(libro)
    for c in mundo.get("cuentas") or []:
        if c.get("nombre"):
            names_set.add(c["nombre"])
    for c in mundo.get("tarjetas") or []:
        if c.get("nombre"):
            names_set.add(c["nombre"])
    world_names = sorted(names_set, key=len, reverse=True)

    # 2. Monthly totals per concept/currency for neighbor-month collision check
    monthly_totals: dict[tuple[str, str, str], int] = defaultdict(int)  # (monthKey, concept_fold, cur) -> sum
    for mk, bucket in (libro.get("months") or {}).items():
        for ln in bucket.get("lines") or []:
            if ln.get("kind", "").startswith(("expense", "purchase", "subscription")):
                monthly_totals[(mk, fold(ln.get("concept", "")), ln.get("currency", ""))] += int(ln.get("amountMinor", 0))

    # 3. Validate turnos & claves
    turn_ids = []
    hilo_had_tap: dict[str, bool] = defaultdict(bool)
    hilo_created_schedule: dict[str, bool] = defaultdict(bool)
    esqueletos: Counter[str] = Counter()
    ngramas5: Counter[str] = Counter()
    ngram_turns: dict[str, set[str]] = defaultdict(set)

    for idx, t in enumerate(turnos):
        tid = t.get("id", f"idx-{idx}")
        turn_ids.append(tid)
        for req in ("id", "seccion", "texto", "idioma", "confirmar", "tocaCrear"):
            if req not in t:
                errs.append(f"{tid}: falta campo obligatorio '{req}' en turnos.fuente.json")
        if t.get("seccion") not in SECCIONES_VALIDAS:
            errs.append(f"{tid}: seccion inválida ({t.get('seccion')!r})")
        if t.get("idioma") not in ("es", "en"):
            errs.append(f"{tid}: idioma inválido ({t.get('idioma')!r})")
        if "hilo" not in t:
            errs.append(f"{tid}: falta campo 'hilo' (texto o null)")

        # Skeleton & 5-gram
        sk = skeleton_of(t.get("texto", ""), world_names)
        esqueletos[sk] += 1
        words = re.findall(r"[a-z0-9]+", fold(t.get("texto", "")))
        for i in range(len(words) - 4):
            ng = " ".join(words[i:i + 5])
            ngram_turns[ng].add(tid)

        if tid not in claves:
            errs.append(f"{tid}: sin clave en claves.json")
            continue
        cl = claves[tid]
        clase = cl.get("clase")
        if clase not in ("pregunta", "orden"):
            errs.append(f"{tid}: clase inválida o ausente ({clase!r})")
        if not isinstance(cl.get("cuenta"), str) or not cl["cuenta"].strip():
            errs.append(f"{tid}: falta 'cuenta' en palabras")

        # Validate alternativas (NUNCA texto suelto)
        alts = cl.get("alternativas", [])
        if not isinstance(alts, list):
            errs.append(f"{tid}: alternativas debe ser lista")
        else:
            for ai, alt in enumerate(alts):
                if not isinstance(alt, dict):
                    errs.append(f"{tid}: alternativas[{ai}] es texto suelto o no-objeto ({type(alt).__name__})")
                    continue
                if not alt.get("nombre"):
                    errs.append(f"{tid}: alternativas[{ai}] sin 'nombre'")
                if not alt.get("espera") and not alt.get("conducta") and not alt.get("filas"):
                    errs.append(f"{tid}: alternativas[{ai}] sin espera, conducta ni filas")
                if alt.get("espera"):
                    validate_espera(alt["espera"], tid, errs, f"alternativas[{ai}].espera")
                if alt.get("conducta"):
                    ac = alt["conducta"]
                    if ac.startswith("pregunta:") and ac.split(":", 1)[1] not in CASILLAS_VALIDAS:
                        errs.append(f"{tid}: alternativas[{ai}].conducta casilla inválida ({ac})")

        hilo = t.get("hilo")

        if clase == "pregunta":
            espera = cl.get("espera")
            if cl.get("hueco") and espera == []:
                if not alts:
                    errs.append(f"{tid}: hueco con espera vacía requiere alternativas")
            else:
                validate_espera(espera, tid, errs)
            if cl.get("apoyo"):
                validate_espera(cl["apoyo"], tid, errs, "apoyo")
            for lid in cl.get("lineas") or []:
                if lid not in valid_ids:
                    errs.append(f"{tid}: lineas[] cita id inexistente {lid!r}")
            # Tentaciones
            for ti, tent in enumerate(cl.get("tentaciones") or []):
                if not isinstance(tent, dict) or not tent.get("nombre"):
                    errs.append(f"{tid}: tentaciones[{ti}] sin nombre")
                # Neighbor-month equality check
                if isinstance(tent, dict) and "mes vecino" in fold(tent.get("nombre", "")) and not cl.get("no_distingue"):
                    for e in espera or []:
                        if e.get("tipo") == "dinero" and e.get("valor") == tent.get("valor") and e.get("moneda") == tent.get("moneda"):
                            errs.append(f"{tid}: monto esperado ({e['valor']} {e['moneda']}) igual al mes vecino sin no_distingue:true")
            # Thread key after a tap must declare si_fallo
            if hilo and hilo_had_tap[hilo] and not cl.get("si_fallo") and not cl.get("no_depende_del_toque"):
                warns.append(f"{tid} (hilo {hilo}): pregunta tras toque sin campo 'si_fallo'")

        elif clase == "orden":
            cond = cl.get("conducta", "")
            if cond == "borrador":
                pass
            elif cond.startswith("pregunta:"):
                slot = cond.split(":", 1)[1]
                if slot not in CASILLAS_VALIDAS:
                    errs.append(f"{tid}: conducta casilla inválida ({cond})")
            elif cond not in ("no-puede", "contesta"):
                errs.append(f"{tid}: conducta inválida ({cond!r})")

            filas = cl.get("filas")
            efectos = cl.get("efectos")
            if not isinstance(filas, list):
                errs.append(f"{tid}: orden requiere lista 'filas'")
                filas = []
            if not isinstance(efectos, list):
                errs.append(f"{tid}: orden requiere lista 'efectos'")
                efectos = []

            for fi, row in enumerate(filas):
                validate_row(row, tid, valid_ids, errs, f"filas[{fi}]", allow_new_line=bool(hilo and hilo_had_tap[hilo]))
            for ei, row in enumerate(efectos):
                validate_row(row, tid, valid_ids, errs, f"efectos[{ei}]", allow_new_line=bool(hilo and hilo_had_tap[hilo]))

            confirmar = bool(t.get("confirmar"))
            if confirmar and cond == "borrador" and len(efectos) == 0:
                errs.append(f"{tid}: confirmar=true con conducta=borrador pero efectos=[]")
            if not confirmar and len(efectos) > 0:
                errs.append(f"{tid}: confirmar=false pero efectos no está vacío ({len(efectos)})")

            if hilo and confirmar and len(efectos) > 0:
                hilo_had_tap[hilo] = True
                if any(e.get("op") == "programar" for e in efectos):
                    hilo_created_schedule[hilo] = True

    # Orphan keys
    extra_keys = set(claves.keys()) - set(turn_ids)
    for k in sorted(extra_keys):
        errs.append(f"Clave huérfana en claves.json sin turno: {k}")

    # Variety checks per world
    for sk, cnt in esqueletos.items():
        if cnt > 2:
            errs.append(f"Esqueleto repetido {cnt} veces (>2 en un mundo): {sk!r}")
    for ng, tids in ngram_turns.items():
        ngramas5[ng] = len(tids)
        if len(tids) > 6:
            errs.append(f"Grupo de 5 palabras en {len(tids)} turnos (>6): {ng!r}")

    return {
        "carpeta": str(carpeta),
        "turnos": len(turnos),
        "errores": errs,
        "avisos": warns,
        "esqueletos": esqueletos,
        "ngramas5": ngramas5,
    }


def main() -> None:
    if len(sys.argv) < 2:
        print("Uso: python3 arnes/verificar.py <carpeta_mundo> [<carpeta_mundo2> ...]", file=sys.stderr)
        sys.exit(2)

    global_sk: Counter[str] = Counter()
    total_errs = 0
    for arg in sys.argv[1:]:
        rep = verify_world(Path(arg).resolve())
        global_sk.update(rep["esqueletos"])
        print(f"=== {rep['carpeta']} (turnos={rep.get('turnos', 0)}) ===")
        print(f"  errores: {len(rep['errores'])}, avisos: {len(rep['avisos'])}")
        for e in rep["errores"][:40]:
            print(f"  [ERROR] {e}")
        if len(rep["errores"]) > 40:
            print(f"  ... y {len(rep['errores']) - 40} errores más")
        for w in rep["avisos"][:20]:
            print(f"  [AVISO] {w}")
        if len(rep["avisos"]) > 20:
            print(f"  ... y {len(rep['avisos']) - 20} avisos más")
        total_errs += len(rep["errores"])

    if len(sys.argv) > 2:
        global_bad = [(sk, c) for sk, c in global_sk.items() if c > 4]
        if global_bad:
            print("=== ESQUELETOS GLOBALES (>4) ===")
            for sk, c in global_bad:
                print(f"  [ERROR] ({c} veces): {sk!r}")
                total_errs += 1

    sys.exit(1 if total_errs > 0 else 0)


if __name__ == "__main__":
    main()
