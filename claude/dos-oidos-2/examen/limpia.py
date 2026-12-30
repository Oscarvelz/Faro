"""Dice qué frases del examen están ya en un material o en un examen anterior, comparando como lo hace el entrenador, con el pago tapado y sin tapar. Escribe quitadas.txt. Antes de sellar y sin ningún oído. python -I limpia.py"""
import glob, json, os, re, sys, types, importlib.util
sys.dont_write_bytecode = True; A = os.path.dirname(os.path.abspath(__file__)); C = A + "/../.."; sys.modules["wordfreq"] = types.SimpleNamespace(top_n_list=None, zipf_frequency=None)
sp = importlib.util.spec_from_file_location("e2", C + "/oido-chico-2/entrena.py"); e2 = importlib.util.module_from_spec(sp); sp.loader.exec_module(e2); L = e2.limpia; tapa = lambda q: {L(q), *(L(re.sub(p, "#c", q, flags=re.I)) for p in e2.PAG.values())}; M = {}
for f in ("lista-limpia-2/pesos/limpia/material.jsonl", "lista-limpia/pesos/limpia/frases.jsonl", "oido-chico-2/pesos/frases.jsonl", "oido-chico/pesos/frases.jsonl", "oido-3/pesos/frases.jsonl"):
    for x in open(f"{C}/{f}"): M.setdefault(L(json.loads(x)[1]), "material")
for f in glob.glob(C + "/*/examen/*.jsonl"):
    if "/dos-oidos-2/" in os.path.abspath(f): continue
    for x in open(f):
        o = json.loads(x)
        for q in [o.get("q"), *[t if isinstance(t, str) else t.get("q") for t in o.get("turnos") or []]]:
            if q:
                for k in tapa(q): M.setdefault(k, f.split("/")[-3])
T = re.compile(r"\b(?:en |in |de |el |for |during )*(?:enero|diciembre|january|december|mes pasado|este mes|last month|this month)\b"); m = lambda q: L(T.sub("#t", re.sub(r"[^a-z0-9# ]", "", e2.sin(q)))) # como lo guarda ../oido-3: con el tiempo tapado
with open(A + "/quitadas.txt", "w") as s:
    for l in [x + "-" + a for a in ("es", "en") for x in "abcd"]:
        for x in open(f"{A}/{l}.txt"):
            x = x.split("|")[0].strip()
            if not x or x[0] in "=#": continue
            k = next((k for k in (L(x.replace("{C}", "#c")), m(x)) if k in M), None)
            if k: s.write(f"{M[k]}\t{x}\n")
