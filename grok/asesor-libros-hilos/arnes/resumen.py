#!/usr/bin/env python3
"""
arnes/resumen.py — Resumen por mundo, por sección y por cabeza (con ablación mejor/peor/igual).

Uso:
  python3 arnes/resumen.py <carpeta_mundo> <respuestas.json> <juicio.json> [ablacion.json] [--json <salida.json>]
"""

from __future__ import annotations

import json
import sys
from collections import Counter, defaultdict
from pathlib import Path
from typing import Any

sys.path.insert(0, str(Path(__file__).resolve().parent))
from juez import juzgar_turno  # noqa: E402

PREG_COLS = ["bien", "falso", "mudo", "hueco", "arrastre", "sin_adjudicar", "revisar"]
ORD_OIDO_COLS = ["exacto", "alternativa", "parcial", "falso", "mudo", "otra_cosa", "pregunta_otra", "hueco", "sin_adjudicar"]
ORD_LIBRO_COLS = ["exacto", "parcial", "falso", "sin_cambio_esperado", "sin_cambio_por_alternativa"]
HEADS = ["oido", "forma", "familia-segunda", "ciudadano"]

# Rango de calidad para comparar con-cabeza vs sin-cabeza en ablación
# (mayor = mejor)
PREG_RANK = {
    "bien": 4,
    "hueco": 3,
    "arrastre": 2,
    "sin_adjudicar": 2,
    "mudo": 1,
    "falso": 0,
}
ORD_OIDO_RANK = {
    "exacto": 5,
    "alternativa": 4,
    "hueco": 4,
    "parcial": 3,
    "sin_adjudicar": 2,
    "mudo": 1,
    "pregunta_otra": 1,
    "otra_cosa": 1,
    "falso": 0,
}
ORD_LIBRO_RANK = {
    "exacto": 4,
    "sin_cambio_esperado": 4,
    "sin_cambio_por_alternativa": 3,
    "parcial": 2,
    "falso": 0,
}


def score_juicio(j: dict[str, Any]) -> tuple[int, int]:
    if j["clase"] == "pregunta":
        base = PREG_RANK.get(j["veredicto"], 1)
        pen = -1 if j.get("cambio_sin_toque") else 0
        return (base + pen, 0)
    o = ORD_OIDO_RANK.get(j["oido"], 1)
    l = ORD_LIBRO_RANK.get(j["libro"], 1)
    pen = 0
    if j.get("cambio_sin_toque") or j.get("dijo_que_lo_hizo_y_no") or j.get("dijo_que_no_y_si"):
        pen -= 2
    return (o + l + pen, l)


def load_turnos(carpeta: Path) -> list[dict[str, Any]]:
    p = carpeta / "turnos.fuente.json"
    if not p.exists():
        p = carpeta / "turnos.json"
    return json.loads(p.read_text(encoding="utf-8"))


def summarize_world(
    carpeta: Path,
    respuestas: dict[str, Any],
    juicio: dict[str, Any],
    ablacion: dict[str, Any] | None,
) -> dict[str, Any]:
    turnos = load_turnos(carpeta)
    claves_p = carpeta / "claves.json"
    claves = json.loads(claves_p.read_text(encoding="utf-8")) if claves_p.exists() else {}
    turno_by_id = {t["id"]: t for t in turnos}
    resp_by_id = {r["id"]: r for r in respuestas.get("turnos", [])}

    secciones = sorted({t.get("seccion", "?") for t in turnos})
    por_sec: dict[str, dict[str, Any]] = {}
    for s in secciones + ["TOTAL"]:
        por_sec[s] = {
            "preguntas": Counter({k: 0 for k in PREG_COLS}),
            "ordenes_oido": Counter({k: 0 for k in ORD_OIDO_COLS}),
            "ordenes_libro": Counter({k: 0 for k in ORD_LIBRO_COLS}),
            "banderas": Counter({"cambio_sin_toque": 0, "dijo_que_lo_hizo_y_no": 0, "dijo_que_no_y_si": 0, "revisar": 0, "oidoGrande": 0}),
            "tentaciones": Counter(),
        }

    for j in juicio.get("turnos", []):
        tid = j["id"]
        sec = turno_by_id.get(tid, {}).get("seccion", "?")
        r = resp_by_id.get(tid, {})
        for bucket_key in (sec, "TOTAL"):
            b = por_sec[bucket_key]
            if j["clase"] == "pregunta":
                b["preguntas"][j["veredicto"]] += 1
                if j.get("revisar"):
                    b["preguntas"]["revisar"] += 1
                if j.get("clase_fallo"):
                    b["tentaciones"][j["clase_fallo"]] += 1
            else:
                b["ordenes_oido"][j["oido"]] += 1
                b["ordenes_libro"][j["libro"]] += 1
            for fl in ("cambio_sin_toque", "dijo_que_lo_hizo_y_no", "dijo_que_no_y_si", "revisar"):
                if j.get(fl):
                    b["banderas"][fl] += 1
            if r.get("oidoGrande"):
                b["banderas"]["oidoGrande"] += 1

    # Cabezas + ablación mejor/peor/igual al apagarla
    resumen_cab = respuestas.get("resumenCabezas") or (ablacion.get("resumenCabezasBase") if ablacion else {}) or {}
    cabezas_out: dict[str, Any] = {}
    for h in HEADS:
        st = resumen_cab.get(h, {"llamadas": 0, "votos": 0, "abstenciones": 0})
        info: dict[str, Any] = {
            "llamadas": st.get("llamadas", 0),
            "votos": st.get("votos", 0),
            "abstenciones": st.get("abstenciones", 0),
            "cambian_al_apagarla": 0,
            "al_apagarla_mejor": 0,
            "al_apagarla_peor": 0,
            "al_apagarla_igual": 0,
            "detalle": [],
        }
        if ablacion and h in (ablacion.get("ablacion") or {}):
            cambios = ablacion["ablacion"][h].get("cambios") or []
            info["cambian_al_apagarla"] = len(cambios)
            for c in cambios:
                tid = c["id"]
                t = turno_by_id.get(tid, {"id": tid, "confirmar": False})
                cl = claves.get(tid)
                if cl and "respCon" in c and "respSin" in c:
                    j_con = juzgar_turno(t, cl, c["respCon"])
                    j_sin = juzgar_turno(t, cl, c["respSin"])
                    sc_con = score_juicio(j_con)
                    sc_sin = score_juicio(j_sin)
                    if sc_sin > sc_con:
                        ver = "mejor"
                        info["al_apagarla_mejor"] += 1
                    elif sc_sin < sc_con:
                        ver = "peor"
                        info["al_apagarla_peor"] += 1
                    else:
                        ver = "igual"
                        info["al_apagarla_igual"] += 1
                    info["detalle"].append({
                        "id": tid,
                        "al_apagarla": ver,
                        "con": j_con.get("veredicto") or f"{j_con.get('oido')}/{j_con.get('libro')}",
                        "sin": j_sin.get("veredicto") or f"{j_sin.get('oido')}/{j_sin.get('libro')}",
                    })
                else:
                    info["al_apagarla_igual"] += 1
        cabezas_out[h] = info

    return {
        "mundo": respuestas.get("mundo", carpeta.name),
        "versionApp": respuestas.get("versionApp", "1.3.1059"),
        "totalTurnos": len(turnos),
        "secciones": {k: {
            "preguntas": dict(v["preguntas"]),
            "ordenes_oido": dict(v["ordenes_oido"]),
            "ordenes_libro": dict(v["ordenes_libro"]),
            "banderas": dict(v["banderas"]),
            "tentaciones": dict(v["tentaciones"]),
        } for k, v in por_sec.items()},
        "cabezas": cabezas_out,
    }


def print_summary(rep: dict[str, Any]) -> None:
    print(f"=== MUNDO {rep['mundo']} (app {rep['versionApp']}, turnos={rep['totalTurnos']}) ===")
    print("\n-- Preguntas por sección --")
    print(f"{'Sec':<6} " + " ".join(f"{c:>13}" for c in PREG_COLS))
    for sec, d in rep["secciones"].items():
        p = d["preguntas"]
        if sum(p[c] for c in PREG_COLS if c != "revisar") == 0 and sec != "TOTAL":
            continue
        print(f"{sec:<6} " + " ".join(f"{p[c]:>13}" for c in PREG_COLS))

    print("\n-- Órdenes (oído) por sección --")
    print(f"{'Sec':<6} " + " ".join(f"{c:>13}" for c in ORD_OIDO_COLS))
    for sec, d in rep["secciones"].items():
        o = d["ordenes_oido"]
        if sum(o.values()) == 0 and sec != "TOTAL":
            continue
        print(f"{sec:<6} " + " ".join(f"{o[c]:>13}" for c in ORD_OIDO_COLS))

    print("\n-- Órdenes (libro) por sección --")
    print(f"{'Sec':<6} " + " ".join(f"{c:>26}" for c in ORD_LIBRO_COLS))
    for sec, d in rep["secciones"].items():
        l = d["ordenes_libro"]
        if sum(l.values()) == 0 and sec != "TOTAL":
            continue
        print(f"{sec:<6} " + " ".join(f"{l[c]:>26}" for c in ORD_LIBRO_COLS))

    tot_b = rep["secciones"]["TOTAL"]["banderas"]
    print("\n-- Banderas (TOTAL) --")
    print("  " + ", ".join(f"{k}={v}" for k, v in tot_b.items()))
    tot_t = rep["secciones"]["TOTAL"]["tentaciones"]
    if tot_t:
        print("-- Clases de fallo / tentaciones --")
        print("  " + ", ".join(f"{k}={v}" for k, v in sorted(tot_t.items())))

    print("\n-- Cabezas (llamadas / votos / abstenciones | ablación: cambian -> al apagarla mejor/peor/igual) --")
    for h in HEADS:
        c = rep["cabezas"][h]
        det = ", ".join(f"{x['id']}:{x['con']}->{x['sin']}({x['al_apagarla']})" for x in c["detalle"])
        print(
            f"  {h:<16} llam={c['llamadas']:<3} vot={c['votos']:<3} abst={c['abstenciones']:<3} | "
            f"cambian={c['cambian_al_apagarla']} (mejor={c['al_apagarla_mejor']}, peor={c['al_apagarla_peor']}, igual={c['al_apagarla_igual']})"
            + (f" [{det}]" if det else "")
        )


def main() -> None:
    args = sys.argv[1:]
    json_out = None
    pos = []
    i = 0
    while i < len(args):
        if args[i] == "--json" and i + 1 < len(args):
            json_out = Path(args[i + 1])
            i += 2
        else:
            pos.append(args[i])
            i += 1
    if len(pos) < 3:
        print("Uso: python3 arnes/resumen.py <carpeta> <respuestas.json> <juicio.json> [ablacion.json] [--json <salida.json>]", file=sys.stderr)
        sys.exit(2)
    carpeta = Path(pos[0]).resolve()
    respuestas = json.loads(Path(pos[1]).read_text(encoding="utf-8"))
    juicio = json.loads(Path(pos[2]).read_text(encoding="utf-8"))
    ablacion = json.loads(Path(pos[3]).read_text(encoding="utf-8")) if len(pos) >= 4 else None
    rep = summarize_world(carpeta, respuestas, juicio, ablacion)
    print_summary(rep)
    if json_out:
        json_out.write_text(json.dumps(rep, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


if __name__ == "__main__":
    main()
