# Tabula una corrida: clases, por perfil y por tema. Uso: python3 informe.py corrida.csv
import csv, sys, collections
rows = list(csv.DictReader(open(sys.argv[1])))
col = sys.argv[2] if len(sys.argv) > 2 else 'perfil'
C = ['falso','acierto','aviso-faltante','desvio','abstencion','pregunta-de-vuelta','otra-pregunta','abierta']
tot = collections.Counter(r['clase'] for r in rows)
print('| total | ' + ' | '.join(C) + ' |'); print('|' + '---|' * (len(C)+1))
print(f"| {len(rows)} | " + ' | '.join(str(tot[c]) for c in C) + ' |')
for key in [col, 'tema']:
    by = collections.defaultdict(collections.Counter)
    for r in rows: by[r[key]][r['clase']] += 1
    print(f"\n| {key} | n | " + ' | '.join(C) + ' |'); print('|' + '---|' * (len(C)+2))
    for k in sorted(by): print(f"| {k} | {sum(by[k].values())} | " + ' | '.join(str(by[k][c]) for c in C) + ' |')
