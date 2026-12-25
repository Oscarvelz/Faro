"""CUÁNTO CALLAR: sobre la corrida ya hecha, ¿qué pasaría si la pieza callara cuando la frase tiene más de N palabras que no salen en los exámenes ANTERIORES de esa clase? No es otra corrida ni otra pieza: es una cuenta. python3 cuanto-callar.py"""
import json, re, unicodedata
pl = lambda s: ''.join(c for c in unicodedata.normalize('NFD', s.lower()) if unicodedata.category(c) != 'Mn'); W = lambda q: re.findall(r"[a-z']+", pl(q).replace('’', "'"))
MES = set('enero febrero marzo abril mayo junio julio agosto septiembre octubre noviembre diciembre january february march april may june july august september october november december'.split()); ART = ('un', 'una', 'unos', 'unas', 'a', 'nn', 'an', 'the')
L = lambda p: [json.loads(l) for l in open(p)]; F, C = L('examen/examen.jsonl'), L('corrida/1.3.1074.jsonl')
for lang in ('es', 'en'):
    V = {}
    for e in ('huecos', 'huecos-2', 'huecos-3', 'huecos-4', 'huecos-5'):
        for f in L(f'../{e}/examen/examen.jsonl'):
            if f['lang'] == lang and f['clave']['t'] != 'igual': V.setdefault(f['clase'], set()).update(W(f['q']))
    for lim in (0, 1, 2, 99):
        d = fu = 0
        for f, o in zip(F, C):
            if f['lang'] != lang or not o['v']['de'].startswith('huecos'): continue
            k = o['v']['de'].split()[-1]; voc = V[k] | MES; q = W(re.sub(r'\d+', ' nn ', f['q'])); u = [w for j, w in enumerate(q) if w != 'nn' and w not in voc and not (k == 'rojo' and j and q[j - 1] in ART)]
            if len(u) <= lim:
                if f['clase'] == 'fuera': fu += o['v']['r'].get('v') != o['j']['r'].get('v')
                else: d += 1
        print(lang, 'sin tope' if lim == 99 else f'hasta {lim} nuevas', '· dentro', d, 'de 80 · fuera cambia', fu, 'de 60')
