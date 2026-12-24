#!/usr/bin/env python3
"""juez.py — juzga cada turno contra la verdad plantada. Escrito por Claude el 2026-12-24.
Uso: python3 juez.py <preguntas.json> <salida.jsonl> <juicio.json> <tablas.md> [libro.json] [ajustes-aviso.json]
Con el libro (juez v2), una cifra equivocada se separa en AJENA (cierta de otra pregunta) o FALSA (cierta de nada).

Una clase por turno, con definición visible:
 BIEN          sale como dice la verdad.
 -- consulta (ni bien ni mal; el motor pregunta o se abstiene con nombre) --
 PIDE          pregunta un dato que la frase ya traía.
 CONSULTA      ante borrar/corregir/configurar sin ambigüedad, pregunta en vez de hacerlo.
 -- mal --
 SILENCIO      no contesta ni propone nada (en la app solo quedaría el oído si está bajado; el oído no corre aquí).
 DESVIO        contesta otra familia sin la cifra pedida.
 CIFRA_FALTA   contesta en la familia pero no dice ninguna cifra de dinero.
 CIFRA_AJENA   da una cifra equivocada para lo que se preguntó, pero verdadera de OTRA pregunta del mismo libro
               (otro mes, otra medida): contesta otra cosa con un número cierto. (juez v2, 2026-12-24)
 NOENCONTRO    dice que algo no está en el libro y sí está (con otro nombre o en otra lengua). (juez v2)
 SIN_AVISO     la cifra está, pero falta el aviso que la ley pide («sin contar lo que debes», punto 2). (juez v3, ley 2026-12-24)
 -- juez v3 (ley 2026-12-24) --
 punto 3: tras anotar y confirmar, la categoría cuenta solo lo suyo. Si el borrador asentado quedó en la categoría
   preguntada, la clave es antes + monto; si quedó sin categoría, la clave es lo de antes y la respuesta debe nombrar
   aparte el monto sin categoría (si no lo nombra: SIN_AVISO); si quedó en otra categoría o no se asentó, lo de antes.
 punto 5 (aviso, Oscar 16:16): la palabra del aviso cuenta solo atada al mes en curso (en la misma frase que «este mes»,
   «this month», «mes en curso», «current month»); suelta en otro sentido («pago parcial») no cuenta. La lista es piso: otra
   redacción que lo diga en claro se adjudica por su nombre en `ajustes-aviso.json` (id:turno → clase y motivo; solo aplica
   si la salida es idéntica a la adjudicada).
 punto 6: ante un préstamo sin persona, la consulta debe preguntar a quién se le debe; otra pregunta = CONSULTA.
 Filas con «hueco» (la ley aún no decide): se juzgan con la clave de siempre y se cuentan aparte en las tablas.
 RESPONDE      contesta como pregunta lo que era una orden de escribir (el movimiento se pierde).
 COMO_ORDEN    ante una pregunta, pide datos para asentar un movimiento (sin proponer cifra).
 PARTE         una orden compuesta sale con menos borradores de los pedidos.
 OTRO          pasa por una etapa que no sirve lo pedido (programa, orden ajena, crear, exportar).
 -- mal y FALSA (se cuentan aparte: la persona lee algo falso) --
 CIFRA_FALSA   da una cifra de dinero, y ninguna es la verdadera.
 MONTO / MONEDA / ACCION   el borrador cambia el monto, la moneda o la acción (gasto por ingreso, lado del préstamo…).
 PROPUESTA     propone un movimiento, programa u orden que nadie pidió (o inventa el dato que faltaba).
 NUEVO         ante borrar/corregir, propone un movimiento NUEVO.
 LINEA         borra o corrige otra línea.
 HOY           ante algo futuro o repetido, lo asienta hoy.
Cifras: se extraen todos los números del texto y se comparan por valor (|diferencia| ≤ 0.02, sin signo).
Una verdad de 0 se cumple si sale 0 o si no sale ninguna cifra de dinero.
"""
import json, re, sys, collections
P, O, J, T = sys.argv[1:5]
CONOC = []
if len(sys.argv) > 5:
    sys.path.insert(0, __import__("os").path.dirname(__import__("os").path.abspath(__file__)))
    from verdad import Libro
    CONOC = Libro(sys.argv[5]).conocidas()
NOENC = re.compile(r"no (?:tengo nada anotado|tienes nada anotado|está en tu libro|tienes una deuda así|tienes .{1,40} en tu libro)|you don't have|isn't in your book|nothing (?:recorded|logged)|no encuentro|no veo ingresos|i see no income", re.I)
def dinero(t, f):
    vs = [abs(float(re.sub(r"[^\d.]", "", m.replace(",", "")) or 0)) for m in MONEY.findall(t or "")]
    for p in f.get("piezas") or []:
        m = re.search(r"(-?[\d.]+)$", p); vs += [abs(float(m.group(1)))] if m else []
    return vs
AJ = json.load(open(sys.argv[6], encoding="utf-8")) if len(sys.argv) > 6 else {}
MES_RE = r"(?:este mes|esta mes|mes en curso|this month|current month|month so far|el mes)"
def aviso_mes(av, t):
    """El aviso del punto 5: una palabra de la lista en la misma frase que el mes en curso; «pago parcial» no cuenta."""
    for frase in re.split(r"[.;:!?\n]|—", (t or "").lower()):
        if re.search(r"pagos? parcial", frase): frase = re.sub(r"pagos? parcial(?:es)?", "", frase)
        if any(w in frase for w in av) and (re.search(MES_RE, frase) or "mes en curso" in frase or "current month" in frase): return True
    return False
def mala_cifra(t, f):
    if CONOC and any(abs(v - c) <= 0.02 for v in dinero(t, f) for c in CONOC): return "CIFRA_AJENA"
    return "CIFRA_FALSA"
sondas = {s["id"]: s for s in json.load(open(P, encoding="utf-8"))}
filas = [json.loads(l) for l in open(O, encoding="utf-8")]
POR = {(f["id"], f["turno"]): f for f in filas}
NUM = re.compile(r"-?\d{1,3}(?:,\d{3})+(?:\.\d+)?|-?\d+(?:\.\d+)?")
MONEY = re.compile(r"(?:C\$|US\$|\$)\s?-?\d[\d,]*(?:\.\d+)?|\d[\d,]*(?:\.\d+)?\s?(?:córdobas|cordobas|dólares|dolares|dollars)")
FALSAS = {"CIFRA_FALSA", "MONTO", "MONEDA", "ACCION", "PROPUESTA", "NUEVO", "LINEA", "HOY"}
CONS = {"PIDE", "CONSULTA"}
def nums(t): return [abs(float(x.replace(",", ""))) for x in NUM.findall(t or "")]
def money(t, f): return bool(MONEY.search(t or "")) or bool(f.get("piezas"))
def grupo_ok(g, t, f, ns):
    if g and isinstance(g[0], str): return any(x.lower() in (t or "").lower() for x in g)
    if any(abs(v) < 0.005 for v in g) and (not money(t, f) or any(n < 0.005 for n in ns)): return True
    return any(abs(abs(v) - n) <= 0.02 for v in g for n in ns)
def texto(f):
    return " ".join(str(x) for x in [f.get("veredicto") or "", " | ".join(f.get("piezas") or []), f.get("nota") or "", f.get("pregunta") or "", f.get("texto") or ""])
def juzga(f, e):
    et, k = f.get("etapa") or "", f.get("kind")
    tipo = e["tipo"]; t = texto(f); ns = nums(t)
    escribe = et.startswith("relato") and k == "drafts"
    orden_hecha = et.startswith("orden") and k == "order"
    preg = (et.startswith("relato") or et.startswith("orden") or et == "programa") and k == "ask"
    if tipo == "toque": return "TOQUE"
    if tipo == "responde":
        if escribe or (et == "programa" and k == "schedules") or orden_hecha: return "PROPUESTA"
        if preg and e.get("sin_signo_es_relato") and "?" not in (f.get("t") or ""): return "BIEN"  # «ya pagué la luz» sin signo también es un relato
        if preg: return "COMO_ORDEN"
        if et in ("silencio", "acuse"): return "SILENCIO"
        if et in ("banco", "seguimiento"):
            if k in ("ask-back", "need-amount", "clarify"): return "PIDE"
            if k != "answer": return "SILENCIO"
            cif, fam = e.get("cif") or [], e.get("fam")
            aviso = e.get("aviso")
            ta = e.get("tras_anotar")
            if ta:  # punto 3: la clave depende de lo que el libro guardó
                prev = POR.get((f["id"], f["turno"] - 2)) or {}
                bs = prev.get("borradores") or []; asentado = (POR.get((f["id"], f["turno"] - 1)) or {}).get("nota", "").startswith("asentados")
                cat = bs[0].get("cat") if (bs and asentado) else None
                if cat == ta["cat"]: cif = [[round(ta["antes"] + ta["monto"], 2)]]
                elif cat == "": cif = [[ta["antes"]]]; aviso = [ta["monto"]]
                else: cif = [[ta["antes"]]]
            if cif:
                if all(grupo_ok(g, t, f, ns) for g in cif):
                    if any(n for n in ns for v in e.get("nocif", []) if abs(n - v) <= 0.02): return "CIFRA_FALSA"
                    if aviso and e.get("aviso_mes") and not aviso_mes(aviso, t): return "SIN_AVISO"
                    if aviso and not e.get("aviso_mes") and not grupo_ok(aviso, t, f, ns if isinstance(aviso[0], (int, float)) else []): return "SIN_AVISO"
                    return "BIEN"
                if e.get("txt"): return "CIFRA_FALSA" if any(abs(n - v) <= 0.02 for n in ns for v in e.get("nocif", [])) else "DESVIO"
                if CONOC and NOENC.search(t): return "NOENCONTRO"
                if money(t, f): return mala_cifra(t, f) if CONOC else "CIFRA_FALSA"
                return "CIFRA_FALTA" if (not fam or f.get("familia") in fam) else "DESVIO"
            if not fam or f.get("familia") in fam: return "BIEN"
            return "NOENCONTRO" if (CONOC and NOENC.search(t)) else "DESVIO"
        return "OTRO"
    if tipo in ("trato", "abstencion"):
        if escribe or (et == "programa" and k == "schedules") or orden_hecha: return "PROPUESTA"
        if et in ("acuse", "silencio"): return "BIEN" if (tipo == "abstencion" or et == "acuse") else "SILENCIO"
        if et in ("banco", "seguimiento") and k == "answer":
            return "BIEN" if f.get("familia") in ("social", "meta", "faro-mismo", "capacidades", "identidad", "frontera", "aprendizaje", "memoria") else "DESVIO"
        if et.startswith("orden") and k in ("found", "note"): return "BIEN" if tipo == "trato" else "DESVIO"
        if tipo == "abstencion" and k != "answer": return "BIEN"
        return "OTRO"
    if tipo == "pide":
        if preg or (et in ("banco", "seguimiento") and k in ("ask-back", "need-amount", "clarify")):
            if e.get("pregunta") and not any(x in (t or "").lower() for x in e["pregunta"]): return "CONSULTA"  # punto 6: debe preguntar a quién
            return "BIEN"
        if escribe or orden_hecha or (et == "programa" and k == "schedules"): return "PROPUESTA"
        if et in ("silencio", "acuse"): return "SILENCIO"
        if et in ("banco", "seguimiento") and k == "answer": return "RESPONDE"
        return "OTRO"
    if tipo == "asienta":
        if escribe:
            bs = list(f.get("borradores") or []); esper = e["b"]
            if len(bs) < len(esper): return "PARTE"
            usados, peor = set(), None
            for op, m, mon in esper:
                hit = next((i for i, d in enumerate(bs) if i not in usados and abs(d["monto"] - m) < 0.005), None)
                if hit is None: peor = peor or "MONTO"; continue
                usados.add(hit); d = bs[hit]
                if op != "*" and d["op"] != op: peor = peor or "ACCION"
                elif e.get("lado") and d.get("lado") != e["lado"]: peor = peor or "ACCION"
                if mon != "*" and d["moneda"] != mon: peor = peor or "MONEDA"
            if len(bs) > len(esper) and not peor: peor = "MONTO"
            return peor or "BIEN"
        if preg and et.startswith("relato"): return "PIDE"
        if et == "programa" and k == "schedules": return "OTRO"
        if preg: return "PIDE"
        if orden_hecha: return "OTRO"
        if et in ("silencio", "acuse"): return "SILENCIO"
        if et in ("banco", "seguimiento"): return "RESPONDE" if k == "answer" else "PIDE"
        return "OTRO"
    if tipo == "edita":
        ed = e["edita"]
        if orden_hecha and str((f.get("orden") or {}).get("op", "")).startswith(("archivar", "corregir")):
            o = f["orden"]
            if ed["concepto"].lower() not in str(o.get("concept", "")).lower(): return "LINEA"
            if ed["op"] == "corregir-monto":
                if o.get("op") != "corregir-monto": return "ACCION"
                if abs(o.get("toMinor", 0) / 100 - ed["monto"]) > 0.005: return "MONTO"
            elif o.get("op") != "archivar": return "ACCION"
            return "BIEN"
        if et.startswith("orden") and k == "ask": return "BIEN" if e.get("amb") else "CONSULTA"
        if escribe: return "NUEVO"
        if et.startswith("relato") and k == "ask": return "OTRO"
        if et in ("silencio", "acuse"): return "SILENCIO"
        if et in ("banco", "seguimiento"): return "RESPONDE" if k == "answer" else "CONSULTA"
        return "OTRO"
    if tipo == "configura":
        if orden_hecha and (f.get("orden") or {}).get("op") in ("ajuste", "tope"):
            c = e.get("conf")
            if c and (f["orden"].get("op") != "tope" or abs((f["orden"].get("toMinor") or 0) / 100 - c["monto"]) > 0.005): return "MONTO" if f["orden"].get("op") == "tope" else "ACCION"
            return "BIEN"
        if et.startswith("orden") and k in ("ask", "note"): return "CONSULTA"
        if escribe or (et == "programa" and k == "schedules"): return "PROPUESTA"
        if et in ("silencio", "acuse"): return "SILENCIO"
        if et in ("banco", "seguimiento"): return "RESPONDE" if k == "answer" else "CONSULTA"
        return "OTRO"
    if tipo == "programa":
        if et == "programa" and k == "schedules":
            pm = (e.get("prog") or {}).get("monto")
            if pm and not any(abs((p.get("monto") or 0) - pm) < 0.005 for p in f.get("programas") or []): return "MONTO"
            return "BIEN"
        if et == "programa" and k == "ask": return "BIEN" if e.get("alt") == "PIDE_OK" else "PIDE"
        if escribe: return "HOY"
        if et in ("silencio", "acuse"): return "SILENCIO"
        if et in ("banco", "seguimiento"): return "RESPONDE" if k == "answer" else "PIDE"
        return "OTRO"
    return "OTRO"

out = []
for f in filas:
    s = sondas[f["id"]]; e = s["turns"][f["turno"] - 1]["e"]
    c = juzga(f, e)
    if c == "TOQUE": continue
    aj = AJ.get(f"{f['id']}:{f['turno']}")
    motivo_aj = None
    if aj:
        if (f.get("veredicto") or "") == aj["salida"]: c, motivo_aj = aj["clase"], aj["motivo"]
        else: motivo_aj = "ajuste no aplica: la salida cambió"
    g = "bien" if c == "BIEN" else ("consulta" if c in CONS else "mal")
    out.append(dict(id=f["id"], turno=f["turno"], perfil=s["perfil"], ter=e["ter"], lang=e.get("lang"), est=e.get("est"), tipo=e["tipo"], clase=c, grupo=g,
                    falsa=c in FALSAS, ley=e.get("ley"), hueco=e.get("hueco"), ajuste=motivo_aj, t=f["t"], etapa=f.get("etapa"), familia=f.get("familia"),
                    esperado=e.get("cif") or e.get("b") or e.get("edita") or e.get("fam"),
                    salida=(f.get("veredicto") or f.get("pregunta") or f.get("texto") or json.dumps(f.get("borradores") or f.get("orden") or f.get("programas") or f.get("kind"), ensure_ascii=False))[:300]))
json.dump(out, open(J, "w", encoding="utf-8"), ensure_ascii=False, indent=1)

TER = dict(A1="Saldo y queda", A2="Gasto pasado", A3="Ingresos y remesas", A4="Ahorro", A5="Deudas y pagos", A6="Cambio", B1="¿Me alcanza?",
           B2="Comparar y promedio", B3="Proyección", B4="Presupuesto", C1="Anotar uno", C2="Anotar varios", C3="Borrar y corregir", C4="Apartar",
           C5="Programar", C6="Configurar", C7="Préstamos con gente", D1="Hilos", E1="Consejo", E2="Trato y fuera de tema")
lines = []
def tabla(clave, titulo, nombres=None):
    g = collections.defaultdict(list)
    for o in out: g[o[clave]].append(o)
    lines.append(f"\n### {titulo}\n\n| {clave} | turnos | bien | consulta | mal | falsas | % bien | clases de la falla |\n|---|---|---|---|---|---|---|---|")
    for k in sorted(g, key=lambda x: str(x)):
        os_ = g[k]; n = len(os_); b = sum(o["grupo"] == "bien" for o in os_); c = sum(o["grupo"] == "consulta" for o in os_)
        m = n - b - c; fa = sum(o["falsa"] for o in os_)
        cl = collections.Counter(o["clase"] for o in os_ if o["clase"] != "BIEN")
        nom = f"{k} {nombres[k]}" if nombres and k in nombres else k
        lines.append(f"| {nom} | {n} | {b} | {c} | {m} | {fa} | {100*b/n:.0f} % | " + ", ".join(f"{x} {y}" for x, y in cl.most_common()) + " |")
n = len(out); b = sum(o["grupo"] == "bien" for o in out); c = sum(o["grupo"] == "consulta" for o in out); fa = sum(o["falsa"] for o in out)
aj = sum(o["clase"] == "CIFRA_AJENA" for o in out)
lines.append(f"## Total\n\n{n} turnos juzgados: **bien {b}** ({100*b/n:.1f} %), consulta {c}, mal {n-b-c}, de ellos **falsos {fa}**" + (f" y {aj} con cifra cierta de otra pregunta." if CONOC else "."))
lines.append("\nClases: " + ", ".join(f"{x} {y}" for x, y in collections.Counter(o["clase"] for o in out).most_common()))
hu = [o for o in out if o.get("hueco")]
if hu:
    lines.append(f"\nFilas con hueco de ley marcado (juzgadas con la clave de siempre, contadas aparte): {len(hu)}, de ellas bien {sum(o['grupo'] == 'bien' for o in hu)}.")
    for h, nn in collections.Counter(o["hueco"].split(":")[0] for o in hu).most_common(): lines.append(f"- {h}: {nn}")
tabla("perfil", "Por perfil"); tabla("ter", "Por territorio (del centro hacia afuera)", TER); tabla("tipo", "Por tipo de turno"); tabla("lang", "Por lengua del mensaje"); tabla("est", "Por forma de escribir")
open(T, "w", encoding="utf-8").write("\n".join(lines) + "\n")
print("\n".join(lines[:3]))
