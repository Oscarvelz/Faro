#!/usr/bin/env python3
"""JUEZ DEL OÍDO. Uso: juez-oido.py piloto|libro|x12 [carpeta del ×12]. Reglas en DISENO.md. Usa el juez de cada libro, sin cambiarlo."""
import json, sys, glob, gzip, collections, os, importlib.util
A = os.path.dirname(os.path.abspath(__file__)) + "/"; que = sys.argv[1]
def mod(n, p): s = importlib.util.spec_from_file_location(n, p); m = importlib.util.module_from_spec(s); s.loader.exec_module(m); return m
def L(p): return [json.loads(l) for l in (gzip.open(p, "rt") if p.endswith(".gz") else open(p))]
F = {}
for f in sorted(glob.glob(A + f"{que}-[0-9].jsonl.gz")): F.update((r["id"], r) for r in L(f))
MANO = json.load(open(A + "a-mano.json")) if os.path.exists(A + "a-mano.json") else {}
if que == "x12":
    X = sys.argv[2] + "/"; J = mod("jx", X + "juez.py"); T = {t["id"]: t for t in L(X + "turnos.jsonl")}; K = json.load(open(X + "claves.json")); B = {o["id"]: o for o in L(X + "juicio.jsonl.gz")}; sec = lambda t: f"anillo {t['anillo']}"
    prev = {}
    def juz(t, r):
        k = K[t["perfil"]][t["clave"]]
        if r["via"] == "error": return "revisar", "error"
        if t["tipo"] == "orden": return J.j_orden(r, {**k, "cobro": t["nucleo"].endswith("o.cobro")}, prev.get((t["perfil"], t.get("cadena"))))
        return J.j_preg(r, {**J.ajusta(k, t["nucleo"]), "quien": t["nucleo"] in ("aquien", "quien"), "entrada": t["nucleo"].split(".")[0] in ("fuente", "saque", "ventas", "remesaDe", "ingreso", "ganancia")})
else:
    J = mod("juez", A + "../juez.py"); T, K, _ = J.carga(que); T = {t["id"]: t for t in T}
    if que == "libro": K.update(json.load(open(A + "../enmiendas.json"))); B = {o["id"]: o for o in L(A + "../juicio-libro.jsonl")}
    else: B = {i: dict(zip(("clase", "por"), J.juzga(T[i], K[i], r)[:2])) for i, r in J.carga(que)[2].items()}
    sec = lambda t: t["sec"]
    def juz(t, r):
        k = K[t["id"]]
        return J.juzga(t, k, r)[:2]
FALSA = {"calculadora": "cifra de un ejemplo que nadie dijo", "conversor": "cifra de un ejemplo que nadie dijo", "contrafactual": "cifra de un ejemplo que nadie dijo", "acciones": "un envío que nadie pidió"}
# Qué canónica pregunta lo mismo que la fila. Con otra, una cifra que coincide es casualidad y no sirve.
IGUAL = {"debo": {"deudas"}, "aquien": {"deudas"}, "ahorrado": {"ahorros"}, "saldo": {"total"}, "queda": {"free"}, "quien": {"ranking"}, "medeben": {"ranking"}, "prom.gasto.nada": {"promedio"},
         "gasto.mes": {"sintesis", "comparar"}, "gasto.mesp": {"relator"}, "ingreso.mesp": {"relator"}, "queda.mesp": {"relator"}, "remesaOut.nada": {"remesas"}, "remesaOut.mes": {"remesas"}, "remesaOut.mesp": {"remesas"},
         "fin de la deuda": {"futuro"}, "cuota que viene": {"agenda"}, "la próxima cuota": {"agenda"}, "fin de año": {"agenda"}}
O = {}
for f in sorted(glob.glob(X + "corridas/a*-*.jsonl.gz") if que == "x12" else glob.glob(A + f"../corridas/{que}-[0-9].jsonl.gz")): O.update((r["id"], r) for r in L(f))
for r in O.values(): r.pop("id")
def sirven(t, o):
    n = t["nucleo"] if que == "x12" else t["esp"].split(" · ")[0]
    return [x["fam"] for x in o["cands"] if x["fam"] in IGUAL.get(n, ()) and (n == "fin de año" and x["r"]["kind"] == "answer" or juz(t, x["r"])[0] == "bien")]
out = []
ORDEN = {i: n for n, i in enumerate(T)}
for i, f in sorted(F.items(), key=lambda x: ORDEN[x[0]]):
    t, r, o = T[i], f["r"], f.get("oido"); antes = B[i]["clase"]; sirve = None
    if not o:
        c, p = (B[i]["clase"], B[i]["por"]) if r == O.get(i) else juz(t, r)  # misma respuesta que sin oído: misma clase
        if c == "revisar" or r == {}: c, p = B[i]["clase"], B[i]["por"]
        modo = None
    else:
        modo = o["modo"]; c, p = antes, B[i]["por"]
        if modo in ("UNICA", "TARJETAS"): sirve = sirven(t, o)
        if antes == "hueco": pass
        elif modo == "UNICA":
            x = o["cands"][0]
            c, p = ("bien", "el oído acierta") if sirve else ("falso", FALSA[x["fam"]]) if x["fam"] in FALSA else ("otra pregunta", "contesta la canónica de " + x["fam"])
        elif modo == "TARJETAS": c, p = "pregunta de vuelta", "tarjetas: " + ", ".join(x["fam"] for x in o["cands"])
    if que == "x12" and t.get("cadena"): prev[(t["perfil"], t["cadena"])] = r
    if i in MANO: c, p = MANO[i]
    out.append({"id": i, "sec": sec(t), "antes": antes, "clase": c, "por": p, "modo": modo, "sirve": sirve})
gzip.open(A + f"juicio-{que}.jsonl.gz", "wt").write("\n".join(json.dumps(o, ensure_ascii=False) for o in out) + "\n")
oi = [o for o in out if o["modo"]]; n = len(oi)
print(que, "filas", len(out), "· callados que oye", n)
for s in sorted({o["sec"] for o in oi}) + ["TOTAL"]:
    x = [o for o in oi if s in (o["sec"], "TOTAL")]; m = collections.Counter(o["modo"] for o in x)
    print(s.ljust(9), len(x), dict(m), "| única bien", sum(o["modo"] == "UNICA" and bool(o["sirve"]) for o in x), "| tarjeta sirve", sum(o["modo"] == "TARJETAS" and bool(o["sirve"]) for o in x))
print("cambios de clase", collections.Counter((o["antes"], o["clase"], o["modo"] or "arrastre del hilo") for o in out if o["antes"] != o["clase"]).most_common())
tot = collections.Counter(o["clase"] for o in B.values()); d = collections.Counter(tot)
for o in out: d[o["antes"]] -= 1; d[o["clase"]] += 1
print("sin oído", dict(tot), sum(tot.values())); print("con oído", dict(d), sum(d.values()))
