#!/usr/bin/env python3
"""respuestas-v2.json debe ser igual a respuestas.json en todo, salvo lo que v2 captura de mas
(pieces.value, pieces.minor, nota, registrar, acciones) y hiddenAt, que la app toma del reloj real."""
import json,sys
from pathlib import Path
B=Path(__file__).resolve().parent.parent
def limpia(x):
    if isinstance(x,dict): return {k:limpia(v) for k,v in x.items() if k not in('hiddenAt','nota','registrar','acciones')}
    if isinstance(x,list): return [limpia(v) for v in x]
    return x
mal=0
for m in range(1,7):
    a,b=(json.load(open(B/f'libros/M{m}/{f}')) for f in('respuestas.json','respuestas-v2.json'))
    for r in(a,b):
        for t in r['turnos']:
            for p in t['pieces']: p.pop('minor',None); p.pop('value',None)
    if limpia(a)!=limpia(b):
        for x,y in zip(a['turnos'],b['turnos']):
            if limpia(x)!=limpia(y): print('DISTINTO',x['id']); mal+=1
        if limpia(a['resumenCabezas'])!=limpia(b['resumenCabezas']): print('cabezas distintas'); mal+=1
print('diferencias',mal); sys.exit(bool(mal))
