"""Mete en LEEME.md las tablas sacadas de corrida/<examen>-cuentas.json: donde pone {{TABLA}} o {{TABLA:segunda}}. tabla.py <veta>"""
import json,re,sys
v=sys.argv[1]; p=f'../{v}/LEEME.md'; s=open(p).read()
def t(e):
    K=json.load(open(f'../{v}/corrida/{e}-cuentas.json')); g=lambda d,k:d.get(k,0); A=K['las dos']; P=[x for x in A['delante']]; o=[f"Delante del motor, {A['dentro']} filas de dentro y {A['fuera']} de fuera:","","| | bien | falso | otra pregunta | sin respuesta | se mete |","|---|---|---|---|---|---|"]
    f=lambda n,d,m:f"| {n} | {g(d,'bien')} | {g(d,'falso')} | {g(d,'otra pregunta')} | {g(d,'mudo')} | {m} |"
    for i,n in(('las dos','las dos lenguas'),('español','español'),('inglés','inglés')):
        o.append(f(f"El motor solo, {n} ({K[i]['dentro']})",K[i]['terreno'],'—'))
        for x in P: o.append(f(f"**{x.capitalize()} delante, {n}**",K[i]['delante'][x]['dentro'],f"{g(K[i]['delante'][x]['fuera'],'se mete')} de {K[i]['fuera']}"))
    o+=["",f"Detrás, solo donde el motor calla ({A['dentro, callado']} de dentro y {A['fuera, callado']} de fuera):","","| | español, bien | inglés, bien | falso | otra | se mete | neto |","|---|---|---|---|---|---|---|"]
    for x in [*P,'grande','fija']:
        a=[K[i]['detras'][x] for i in('español','inglés')]; T=A['detras'][x]; o.append(f"| {({'grande':'La grande','fija':'La pregunta fija'}).get(x,x.capitalize())} | {g(a[0]['dentro'],'bien')} de {K['español']['dentro, callado']} | {g(a[1]['dentro'],'bien')} de {K['inglés']['dentro, callado']} | {g(T['dentro'],'falso')} | {g(T['dentro'],'otra pregunta')} | {g(T['fuera'],'se mete')} | {T['neto']} |")
    e=sum(A['delante'][x]['estropea lo que estaba bien'] for x in P); o+=["",f"Respuestas que ya estaban bien y la pieza estropea: **{e}**."]; return "\n".join(o)
s=re.sub(r'\{\{TABLA(?::(\w+))?\}\}',lambda m:t(m[1] or 'examen'),s); open(p,'w').write(s)
