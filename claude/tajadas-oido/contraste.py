#!/usr/bin/env python3
"""JUZGA EL CONTRASTE con el juez de cada libro, sin cambiarlo. contraste.py <carpeta del ×12> <salida.jsonl.gz> <libro-*.jsonl> -- <x12-*.jsonl>"""
import json, sys, gzip, collections, os, importlib.util
A = os.path.dirname(os.path.abspath(__file__)) + "/../asesor-libro-nuevo/"; X = sys.argv[1] + "/"; k = sys.argv.index("--"); FL, FX = sys.argv[3:k], sys.argv[k + 1:]
def mod(n, p): s = importlib.util.spec_from_file_location(n, p); m = importlib.util.module_from_spec(s); s.loader.exec_module(m); return m
def L(p): return [json.loads(l) for l in (gzip.open(p, "rt") if p.endswith(".gz") else open(p))]
J = mod("juez", A + "juez.py"); T, K, _ = J.carga("libro"); T = {t["id"]: t for t in T}; K.update(json.load(open(A + "enmiendas.json")))
JX = mod("jx", X + "juez.py"); TX = {t["id"]: t for t in L(X + "turnos.jsonl")}; KX = json.load(open(X + "claves.json"))
def juz(i, r, x12):
    if not x12: return J.juzga(T[i], K[i], r)[:2]
    t = TX[i]; c = KX[t["perfil"]][t["clave"]]
    if t["tipo"] == "orden": return JX.j_orden(r, {**c, "cobro": t["nucleo"].endswith("o.cobro")}, None)
    return JX.j_preg(r, {**JX.ajusta(c, t["nucleo"]), "quien": t["nucleo"] in ("aquien", "quien"), "entrada": t["nucleo"].split(".")[0] in ("fuente", "saque", "ventas", "remesaDe", "ingreso", "ganancia")})
grande = {o["id"]: (o["clase"], o["modo"], bool(o["sirve"])) for q in ("libro", "x12") for o in L(A + f"oido/juicio-{q}.jsonl.gz") if o["modo"]}
out = []
for fs, x12 in ((FL, False), (FX, True)):
    for f in fs:
        ult = {}
        for o in L(f):
            if o["r"] == "=": o["r"] = ult[(o["id"], o["t"])]
            if o["s"] == "tajada": ult[(o["id"], o["t"])] = o["r"]
            r = {k2: v for k2, v in o["r"].items()}
            for c in ("via", "kind", "fam", "v", "note", "piezas", "opts", "rdraft", "acts", "miss", "q2", "echo", "drafts"): r.setdefault(c, None) if c in ("via", "kind") else None
            c, p = juz(o["id"], r, x12); t = (TX if x12 else T)[o["id"]]
            out.append({"id": o["id"], "s": o["s"], "t": o["t"], "clase": c, "por": p, "nucleo": t.get("nucleo") or t.get("esp"), "q": o["q"], "pregunta": o["pregunta"], "v": str(o["r"].get("v"))[:200], "grande": grande.get(o["id"])})
gzip.GzipFile(sys.argv[2], "wb", mtime=0).write(("\n".join(json.dumps(o, ensure_ascii=False) for o in out) + "\n").encode())
for s in ("tajada", "manos"):
    print("==", s)
    for t in ("conversion", "deudas", "entradas", "gastos"):
        x = [o for o in out if o["s"] == s and o["t"] == t]; print(t, len(x), dict(collections.Counter(o["clase"] for o in x))); g = collections.Counter(("UNICA " if o["grande"][1] == "UNICA" else "") + (o["grande"][0] if not (o["grande"][1] == "TARJETAS" and o["grande"][2]) else "tarjeta util") for o in x if o["grande"]); print("   la grande en esas filas:", dict(g))
    y = collections.Counter(o["id"] for o in out if o["s"] == s); print("filas con alguna respuesta", len(y), "· con dos o más tajadas a la vez", sum(v > 1 for v in y.values()))
for t in ("conversion", "deudas", "entradas", "gastos"):
    c = collections.defaultdict(lambda: [0, None])
    for o in out:
        if o["s"] == "tajada" and o["t"] == t and o["clase"] not in ("bien",): a = c[(o["clase"], o["por"], o["nucleo"])]; a[0] += 1; a[1] = a[1] or (o["q"], o["v"][:110])
    print("--", t, "no bien:"); [print("  ", n, k3, ej) for k3, (n, ej) in sorted(c.items(), key=lambda z: -z[1][0])[:14]]
