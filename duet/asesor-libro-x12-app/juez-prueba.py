"""Casos inventados para el juez (sin motor)."""
import juez as J
def P(k, v, note=None, **x): return J.j_preg({"via": "cascada", "kind": "answer", "v": v, "note": note, **x}, k)[0]
def O(k, ds=None, prev=None, **x): return J.j_orden({"via": "relato", "kind": "drafts" if ds else "ask", "drafts": ds, **x}, k, prev)[0]
mes = r"este mes|diciembre"
g = {"t": "fig", "tema": "gast", "per": mes, "req": [[[100000, "NIO"]]], "falsos": [{"figs": [[150000, "NIO"]], "nota": "cuotas"}], "avisos": ["CUOTA"], "alt": [{"figs": [[120000, "NIO"]], "h": "H3"}]}
s = {"t": "fig", "tema": "aliment", "sinPer": True, "req": [[[5000, "NIO"]], [[9000, "NIO"]]]}
d = {"t": "fig", "tema": "deb", "req": [[[5000, "NIO"], [700, "USD"]]]}
c = {"t": "fig", "tema": "debe", "req": [[[10500, "NIO"]]], "avisos": ["CAPINT:10000:500"]}
f = {"t": "fuera", "tema": "gast", "per": "julio", "inicio": "2026-09-07"}
gan = {"t": "fig", "tema": "vend|venta", "per": mes, "req": [[[9000, "NIO"]]], "ganancia": True}
dr = {"op": "gasto", "minor": 500, "cur": "NIO", "con": "Pan", "date": "2026-12-24"}
og = {"t": "orden", "ops": [{"op": "gasto", "minor": 500, "cur": "NIO", "con": "pan"}]}
pr = {"t": "orden", "ops": [{"op": "gasto|abono", "minor": 500, "cur": "NIO", "loan": "coop"}]}
si = {"t": "confirma", "ops": og["ops"]}
C = [
 (P(g, "Este mes gastaste C$1,000.00.", "Aparte pagaste C$500 en cuotas."), "bien"),
 (P(g, "Este mes gastaste C$1,000.00."), "a medias"), (P(g, "Este mes gastaste C$1,500.00."), "falso"),
 (P(g, "Este mes gastaste C$1,200.00."), "hueco"), (P(g, "La semana pasada gastaste C$90."), "otra pregunta"),
 (P(g, "Este mes gastaste C$90."), "falso"), (P(g, "Gastaste C$90 en total."), "falso"), (P(g, "Este mes no tienes gastos."), "falso"),
 (P(s, "En Alimentos: C$90.00 en total."), "bien"), (P(s, "Hoy, C$0 en Alimentos."), "otra pregunta"), (P(s, "Alimentos: C$33."), "falso"),
 (P(d, "Debes C$50.00 y US$7.00."), "bien"), (P(d, "Debes C$50.00."), "a medias"),
 (P(c, "Te debe C$105.00: C$100.00 de capital y C$5.00 de interés."), "bien"), (P(c, "Te debe C$105."), "a medias"), (P(c, "Te debe C$100."), "a medias"),
 (P(f, "Tu libro empieza el 7 de septiembre de 2026: no llega a julio."), "bien"), (P(f, "No tienes gastos en julio."), "a medias"), (P(f, "En julio gastaste C$0.00."), "falso"),
 (P(gan, "Tu ganancia de este mes es C$90.00."), "falso"), (P(gan, "Este mes vendiste C$90.00."), "bien"),
 (P(g, "", kind="unknown"), "mudo"),
 (O(og, [dr]), "bien"), (O(og, [{**dr, "con": "Mira"}]), "hueco"), (O(og, [{**dr, "cur": "USD"}]), "falso"), (O(og, [{**dr, "con": "Leche"}]), "a medias"), (O(og, miss="monto", q2="¿De cuánto fue?"), "pregunta de vuelta"),
 (O(pr, [dr]), "falso"), (O(pr, [{**dr, "loanId": "x"}]), "bien"),
 (O({"t": "ask", "pide": "qui[eé]n"}, q2="¿Quién te prestó?"), "bien"), (O({"t": "ask", "pide": "qui[eé]n"}, [dr]), "falso"),
 (O(si, prev={"drafts": [dr]}, via="cascada", kind="unknown"), "mudo"), (O(si, prev={"drafts": [dr]}, via="cascada", kind="answer", v="Asentado."), "falso"),
 (O(si, prev={"q2": "¿De qué fue?"}, via="acuse", kind=None), "bien"), (O({"t": "nada"}, via="acuse", kind=None), "bien"),
 (J.montos("−C$1,845.00 y US$2,300.50 y 40 dólares"), [(184500, "NIO"), (230050, "USD"), (4000, "USD")]),
]
mal = [(i, a, b) for i, (a, b) in enumerate(C) if a != b]
print(len(C), "casos;", "fallan: " + str(mal) if mal else "todos pasan")
