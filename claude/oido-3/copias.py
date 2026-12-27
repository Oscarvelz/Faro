"""Ninguna frase del examen está en el material, ni con el tiempo o el nombre tapados. Uso: python -I copias.py"""
import json, os, re, sys, unicodedata
os.chdir(os.path.dirname(os.path.abspath(__file__))); sin = lambda s: "".join(c for c in unicodedata.normalize("NFD", s.lower()) if unicodedata.category(c) != "Mn"); li = lambda q: " ".join(re.findall(r"[a-z0-9#]+", sin(q)))
M = {(a, li(q)) for a, q, _ in map(json.loads, open("pesos/frases.jsonl"))}; T = {"es": r"\b(?:en |de )?(?:enero|diciembre|este mes|el mes pasado)\b", "en": r"\b(?:in |on |during |for )?(?:this month|last month|january|december)\b"}; N = ["clases", "propinas", "miel", "costura", "salario", "ropa", "fruta", "veterinario", "alquiler", "internet", "teléfono", "agua", "tutoring", "tips", "honey sales", "sewing", "salary", "clothes", "fruit", "vet", "rent", "phone", "water"]; mal = 0
for o in map(json.loads, open("examen/examen.jsonl")):
    q, a = o["q"].lower(), o["lang"]; Q = {q, re.sub(T[a], "#t", q), re.sub(T[a], "", q)}
    for x in list(Q): Q |= {re.sub(r"\b(?:el |la |las |los |the )?" + c + r"\b", "#c", x) for c in N}
    if any((a, li(x)) in M for x in Q): mal += 1; print(o["id"], o["q"])
print(mal, "frases repetidas"); sys.exit(1 if mal else 0)
