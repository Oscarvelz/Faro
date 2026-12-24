# Tablas del reporte de un libro ciego, leídas del CSV de la corrida (sin interpretar).
import csv, collections, sys, re
quien = sys.argv[1]
rows = list(csv.DictReader(open(f'resultados/{quien}.csv')))
CL = ['FALSO','OTRA','MARCA','ACIERTO','CONSULTA','SILENCIO','HUECO','DUDOSA','NO_PUNTUADA']
def tabla(key, nombre):
    g = collections.defaultdict(collections.Counter)
    for r in rows: g[r[key]][r['fallo']] += 1
    out = [f"| {nombre} | n | " + " | ".join(CL) + " |", "|" + "---|" * (len(CL) + 2)]
    for k in sorted(g): out.append(f"| {k} | {sum(g[k].values())} | " + " | ".join(str(g[k][c]) for c in CL) + " |")
    tot = collections.Counter(r['fallo'] for r in rows)
    out.append(f"| total | {len(rows)} | " + " | ".join(str(tot[c]) for c in CL) + " |")
    return "\n".join(out)
print("## Por clase de la ontología\n"); print(tabla('clase_ontologia', 'clase')); print()
print("## Por perfil\n"); print(tabla('perfil', 'perfil')); print()
# leyes
def ley(nombre, pred):
    sel = [r for r in rows if pred(r)]
    c = collections.Counter(r['fallo'] for r in sel)
    return f"| {nombre} | {len(sel)} | " + " | ".join(str(c[x]) for x in CL) + " |"
print("## Por ley\n")
print("| ley | n | " + " | ".join(CL) + " |"); print("|" + "---|" * (len(CL) + 2))
sac = lambda r: re.search(r'\bsaqu[eé]\b|take out|took out', r['pregunta'], re.I)
print(ley("L1/L7 «saqué» con fuente donde se gana (ingreso)", lambda r: sac(r) and r['clase_ontologia'] in ('C6','C5') and ('ingreso' in r['clave'] or 'monto' in r['clave']) and re.search(r'venta|rosquill|clase|pensi|sold|rosquillas', r['pregunta'], re.I)))
print(ley("L1 «saqué» del banco o cuenta (movimiento)", lambda r: sac(r) and re.search(r'banco|banpro|cuenta|bank|navidad|ahorro', r['pregunta'], re.I)))
print(ley("L1 «saqué» sin fuente (consulta)", lambda r: sac(r) and 'consulta' in r['clave']))
print(ley("L2 «lo que tengo en total» (marca + no restar deudas)", lambda r: 'SIN_DEUDAS' in r['clave']))
print(ley("L3 categoría con lo sin categoría aparte", lambda r: 'SIN_CATEGORIA' in r['clave']))
print(ley("L4 «últimos tres meses»", lambda r: re.search(r'[uú]ltimos (tres|3) meses|last (three|3) months|[uú]ltimo trimestre', r['pregunta'], re.I) is not None))
print(ley("L5/L8 promedios con el mes a medias", lambda r: 'A_MEDIAS' in r['clave']))
print(ley("L6 «got a loan» sin persona (consulta)", lambda r: 'L6' in r['clave'] and 'consulta' in r['clave']))
print(ley("L9 «gasté» sin cuotas, cuotas nombradas aparte", lambda r: "CUOTAS_APARTE" in r["clave"] or "L9" in r["nota"]))
print(ley("F10 lo que devuelve el compañero no es ingreso", lambda r: "fallo 10" in r["nota"] or "reembolso" in r["clave"]))
print(ley("F11 el mes en que nace el libro cuenta y se nombra", lambda r: "NACE_A_MEDIAS" in r["clave"]))
print(ley("Convención 1: $0 de este mes sin periodo (en OTRA)", lambda r: "convención 1" in r["nota"]))
print()
print("## Huecos de ley tocados (filas cuya clave los nombra)\n")
hc = collections.Counter()
for r in rows:
    for h in re.findall(r'(H\d+)[^;\]]*', r['clave'] + ' ' + r['nota']): hc[h] += 1
for h, n in sorted(hc.items(), key=lambda x: int(x[0][1:])): print(f"- {h}: {n} filas")
print()
print("## Marca de ley que faltó (filas MARCA)\n")
mc = collections.Counter(r['nota'] for r in rows if r['fallo'] == 'MARCA')
for k, n in mc.most_common(): print(f"- {k}: {n}")
print()
print("## Por vía de la caja\n")
vc = collections.Counter((r['via'], r['fallo']) for r in rows)
vias = sorted(set(v for v, _ in vc))
for v in vias: print(f"- {v}: " + ", ".join(f"{c} {vc[(v, c)]}" for c in CL if vc[(v, c)]))
